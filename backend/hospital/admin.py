from django.contrib import admin

from .models import Appointment, Case, Doctor, Patient, Payment, Prescription


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ["reference", "full_name", "age", "phone", "county", "created_at"]
    search_fields = ["reference", "full_name", "phone"]


@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ["id", "patient", "severity", "is_emergency", "ai_paid", "pathway", "created_at"]
    list_filter = ["pathway", "is_emergency", "ai_paid"]


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ["name", "doctor_type", "specialisation", "fee", "is_available"]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["case", "kind", "amount", "status", "mpesa_reference", "created_at"]
    list_filter = ["kind", "status"]


admin.site.register(Appointment)
admin.site.register(Prescription)
