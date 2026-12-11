from rest_framework import serializers

from .models import Appointment, Case, Doctor, Patient, Payment, Prescription


class DoctorSerializer(serializers.ModelSerializer):
    doctor_type_display = serializers.CharField(source="get_doctor_type_display", read_only=True)

    class Meta:
        model = Doctor
        fields = "__all__"


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = [
            "id", "reference", "full_name", "age", "gender", "phone", "email", "county",
            "consent", "conditions", "allergies", "medications", "surgeries",
            "family_history", "is_pregnant", "created_at",
        ]
        read_only_fields = ["id", "reference", "created_at"]

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Consent is required to continue.")
        return value

    def validate_age(self, value):
        if value > 120:
            raise serializers.ValidationError("Please enter a valid age.")
        return value


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ["id", "kind", "amount", "phone", "mpesa_reference", "status", "created_at"]


class PrescriptionSerializer(serializers.ModelSerializer):
    reviewed_by_name = serializers.CharField(source="reviewed_by.name", read_only=True, default=None)

    class Meta:
        model = Prescription
        fields = [
            "id", "medication", "dosage", "frequency", "duration", "instructions",
            "status", "reviewed_by_name", "reviewed_at",
        ]


class AppointmentSerializer(serializers.ModelSerializer):
    doctor = DoctorSerializer(read_only=True)

    class Meta:
        model = Appointment
        fields = ["id", "doctor", "scheduled_for", "meeting_link", "status", "doctor_notes"]


class CaseCreateSerializer(serializers.ModelSerializer):
    patient_reference = serializers.CharField(write_only=True)

    class Meta:
        model = Case
        fields = [
            "patient_reference", "symptoms", "started", "duration_days", "severity",
            "trend", "had_before", "medication_taken",
        ]

    def validate_severity(self, value):
        if value not in {"mild", "moderate", "severe"}:
            raise serializers.ValidationError("Choose mild, moderate or severe.")
        return value

    def validate_trend(self, value):
        if value not in {"better", "same", "worse"}:
            raise serializers.ValidationError("Choose better, same or worse.")
        return value


class CaseSerializer(serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    prescription = PrescriptionSerializer(read_only=True)
    appointment = AppointmentSerializer(read_only=True)

    class Meta:
        model = Case
        fields = "__all__"

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # The AI result stays locked until the fixed AI fee is paid.
        if not instance.ai_paid:
            for field in ["possible_conditions", "risk_level", "reasoning", "recommendation"]:
                data[field] = None
        return data
