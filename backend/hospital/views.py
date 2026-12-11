import random
import string
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import ai_engine
from .models import Appointment, Case, Doctor, Patient, Payment, Prescription
from .serializers import (
    CaseCreateSerializer,
    CaseSerializer,
    DoctorSerializer,
    PatientSerializer,
)


def simulate_mpesa_stk_push(phone):
    """
    Stand-in for M-Pesa Daraja STK push. For the demo, any phone number ending
    in "0000" fails so the retry flow can be shown.
    """
    if phone.endswith("0000"):
        return False, ""
    reference = "".join(random.choices(string.ascii_uppercase + string.digits, k=10))
    return True, reference


def valid_phone(phone):
    digits = phone.replace("+", "").replace(" ", "")
    return digits.isdigit() and 9 <= len(digits) <= 13


@api_view(["GET"])
def config(request):
    return Response({"ai_fee": settings.AI_ASSESSMENT_FEE})


@api_view(["POST"])
def create_patient(request):
    serializer = PatientSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    patient = serializer.save()
    return Response(PatientSerializer(patient).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def patient_records(request, reference):
    patient = get_object_or_404(Patient, reference=reference.upper())
    cases = patient.cases.order_by("-created_at")
    return Response({
        "patient": PatientSerializer(patient).data,
        "cases": CaseSerializer(cases, many=True).data,
    })


@api_view(["POST"])
def create_case(request):
    serializer = CaseCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    patient = get_object_or_404(Patient, reference=data.pop("patient_reference"))

    # Step 6: emergency screening happens BEFORE any payment.
    is_emergency, reason = ai_engine.screen_for_emergency(data["symptoms"])
    case = Case.objects.create(
        patient=patient,
        is_emergency=is_emergency,
        emergency_reason=reason,
        pathway=Case.PATH_EMERGENCY if is_emergency else "",
        **data,
    )
    return Response(CaseSerializer(case).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def case_detail(request, pk):
    case = get_object_or_404(Case, pk=pk)
    return Response(CaseSerializer(case).data)


@api_view(["POST"])
def pay_ai_fee(request, pk):
    case = get_object_or_404(Case, pk=pk)
    phone = str(request.data.get("phone", "")).strip()

    if case.is_emergency:
        return Response({"detail": "Emergency cases do not require payment."}, status=400)
    if case.ai_paid:
        return Response({"detail": "AI assessment fee already paid."}, status=400)
    if not valid_phone(phone):
        return Response({"detail": "Enter a valid M-Pesa phone number."}, status=400)

    success, reference = simulate_mpesa_stk_push(phone)
    Payment.objects.create(
        case=case,
        kind=Payment.AI_FEE,
        amount=settings.AI_ASSESSMENT_FEE,
        phone=phone,
        mpesa_reference=reference,
        status="PAID" if success else "FAILED",
    )
    if not success:
        return Response(
            {"detail": "M-Pesa payment failed. Your information is saved - please try again."},
            status=402,
        )

    # Payment confirmed -> unlock and run the AI assessment.
    result = ai_engine.assess(case)
    with transaction.atomic():
        case.ai_paid = True
        case.possible_conditions = result["possible_conditions"]
        case.risk_level = result["risk_level"]
        case.reasoning = result["reasoning"]
        case.recommendation = result["recommendation"]
        case.pathway = Case.PATH_DOCTOR if result["needs_doctor"] else Case.PATH_AI
        case.save()
        if result["medication"]:
            Prescription.objects.create(case=case, **result["medication"])

    return Response(CaseSerializer(case).data)


@api_view(["GET"])
def doctor_list(request):
    doctors = Doctor.objects.filter(is_available=True).order_by("doctor_type", "fee")
    return Response(DoctorSerializer(doctors, many=True).data)


@api_view(["POST"])
def book_doctor(request, pk):
    case = get_object_or_404(Case, pk=pk)
    doctor = get_object_or_404(Doctor, pk=request.data.get("doctor_id"), is_available=True)
    phone = str(request.data.get("phone", "")).strip()

    if not case.ai_paid or case.pathway != Case.PATH_DOCTOR:
        return Response({"detail": "This case has not been referred to a doctor."}, status=400)
    if hasattr(case, "appointment"):
        return Response({"detail": "A consultation is already booked for this case."}, status=400)
    if not valid_phone(phone):
        return Response({"detail": "Enter a valid M-Pesa phone number."}, status=400)

    success, reference = simulate_mpesa_stk_push(phone)
    Payment.objects.create(
        case=case,
        kind=Payment.DOCTOR_FEE,
        amount=doctor.fee,
        phone=phone,
        mpesa_reference=reference,
        status="PAID" if success else "FAILED",
    )
    if not success:
        return Response({"detail": "M-Pesa payment failed. The appointment was not confirmed."}, status=402)

    Appointment.objects.create(
        case=case,
        doctor=doctor,
        scheduled_for=timezone.now() + timedelta(hours=2),
        meeting_link=f"https://meet.digitalhospital.co.ke/room-{case.pk}-{reference.lower()}",
    )
    case.refresh_from_db()
    return Response(CaseSerializer(case).data)


# ---------- Doctor dashboard ----------

@api_view(["GET"])
def dashboard(request):
    pending = Case.objects.filter(prescription__status=Prescription.PENDING).order_by("-created_at")
    appointments = Case.objects.filter(appointment__isnull=False).order_by("-created_at")
    return Response({
        "pending_prescriptions": CaseSerializer(pending, many=True).data,
        "appointments": CaseSerializer(appointments, many=True).data,
        "doctors": DoctorSerializer(Doctor.objects.all(), many=True).data,
    })


@api_view(["POST"])
def review_prescription(request, pk):
    prescription = get_object_or_404(Prescription, pk=pk, status=Prescription.PENDING)
    doctor = get_object_or_404(Doctor, pk=request.data.get("doctor_id"))
    action = request.data.get("action")

    if action not in {"approve", "decline"}:
        return Response({"detail": "Action must be approve or decline."}, status=400)

    prescription.status = Prescription.APPROVED if action == "approve" else Prescription.DECLINED
    prescription.reviewed_by = doctor
    prescription.reviewed_at = timezone.now()
    prescription.save()
    return Response(CaseSerializer(prescription.case).data)


@api_view(["POST"])
def complete_consultation(request, pk):
    appointment = get_object_or_404(Appointment, pk=pk)
    notes = str(request.data.get("notes", "")).strip()
    if not notes:
        return Response({"detail": "Add consultation notes before completing."}, status=400)
    appointment.doctor_notes = notes[:2000]
    appointment.status = "COMPLETED"
    appointment.save()
    return Response(CaseSerializer(appointment.case).data)
