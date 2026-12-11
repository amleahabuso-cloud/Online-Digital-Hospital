from django.db import models
from django.utils import timezone


class Doctor(models.Model):
    GENERAL = "GP"
    SPECIALIST = "SPECIALIST"
    TYPE_CHOICES = [(GENERAL, "General Practitioner"), (SPECIALIST, "Medical Specialist")]

    name = models.CharField(max_length=120)
    qualification = models.CharField(max_length=120)
    doctor_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default=GENERAL)
    specialisation = models.CharField(max_length=120)
    license_number = models.CharField(max_length=40)
    consultation_method = models.CharField(max_length=60, default="Video call")
    fee = models.PositiveIntegerField(help_text="Consultation fee in KSh")
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.specialisation})"


class Patient(models.Model):
    reference = models.CharField(max_length=30, unique=True, editable=False)

    # Personal details
    full_name = models.CharField(max_length=120)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=20, blank=True)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    county = models.CharField(max_length=60)
    consent = models.BooleanField(default=False)

    # Medical history
    conditions = models.TextField(blank=True)
    allergies = models.TextField(blank=True)
    medications = models.TextField(blank=True)
    surgeries = models.TextField(blank=True)
    family_history = models.TextField(blank=True)
    is_pregnant = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.reference:
            year = timezone.now().year
            count = Patient.objects.filter(reference__startswith=f"GUEST-{year}-").count() + 1
            self.reference = f"GUEST-{year}-{count:04d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.full_name}"


class Case(models.Model):
    """One assessment journey: symptoms -> screening -> payment -> AI result -> pathway."""

    PATH_AI = "A"
    PATH_DOCTOR = "B"
    PATH_EMERGENCY = "C"
    PATHWAY_CHOICES = [
        (PATH_AI, "AI assessment"),
        (PATH_DOCTOR, "Doctor required"),
        (PATH_EMERGENCY, "Emergency"),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="cases")

    # Symptom questionnaire
    symptoms = models.TextField()
    started = models.CharField(max_length=60)
    duration_days = models.PositiveIntegerField(default=1)
    severity = models.CharField(max_length=20)  # mild / moderate / severe
    trend = models.CharField(max_length=20)  # better / same / worse
    had_before = models.BooleanField(default=False)
    medication_taken = models.CharField(max_length=200, blank=True)

    # Emergency screening
    is_emergency = models.BooleanField(default=False)
    emergency_reason = models.CharField(max_length=200, blank=True)

    # AI assessment (locked until paid)
    ai_paid = models.BooleanField(default=False)
    possible_conditions = models.JSONField(default=list, blank=True)
    risk_level = models.CharField(max_length=20, blank=True)
    reasoning = models.TextField(blank=True)
    recommendation = models.TextField(blank=True)
    pathway = models.CharField(max_length=1, choices=PATHWAY_CHOICES, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Case #{self.pk} - {self.patient.reference}"


class Payment(models.Model):
    AI_FEE = "AI"
    DOCTOR_FEE = "DOCTOR"
    KIND_CHOICES = [(AI_FEE, "AI assessment"), (DOCTOR_FEE, "Doctor consultation")]

    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name="payments")
    kind = models.CharField(max_length=10, choices=KIND_CHOICES)
    amount = models.PositiveIntegerField()
    phone = models.CharField(max_length=20)
    mpesa_reference = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=10, default="PENDING")  # PENDING / PAID / FAILED
    created_at = models.DateTimeField(auto_now_add=True)


class Appointment(models.Model):
    case = models.OneToOneField(Case, on_delete=models.CASCADE, related_name="appointment")
    doctor = models.ForeignKey(Doctor, on_delete=models.PROTECT, related_name="appointments")
    scheduled_for = models.DateTimeField()
    meeting_link = models.CharField(max_length=200)
    status = models.CharField(max_length=20, default="CONFIRMED")
    doctor_notes = models.TextField(blank=True)


class Prescription(models.Model):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    DECLINED = "DECLINED"

    case = models.OneToOneField(Case, on_delete=models.CASCADE, related_name="prescription")
    medication = models.CharField(max_length=120)
    dosage = models.CharField(max_length=60)
    frequency = models.CharField(max_length=60)
    duration = models.CharField(max_length=60)
    instructions = models.TextField(blank=True)
    status = models.CharField(max_length=10, default=PENDING)
    reviewed_by = models.ForeignKey(Doctor, null=True, blank=True, on_delete=models.SET_NULL)
    reviewed_at = models.DateTimeField(null=True, blank=True)
