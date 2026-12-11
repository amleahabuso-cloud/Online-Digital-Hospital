from django.urls import path

from . import views

urlpatterns = [
    path("config/", views.config),
    path("patients/", views.create_patient),
    path("patients/<str:reference>/", views.patient_records),
    path("cases/", views.create_case),
    path("cases/<int:pk>/", views.case_detail),
    path("cases/<int:pk>/pay-ai/", views.pay_ai_fee),
    path("cases/<int:pk>/book-doctor/", views.book_doctor),
    path("doctors/", views.doctor_list),
    path("dashboard/", views.dashboard),
    path("prescriptions/<int:pk>/review/", views.review_prescription),
    path("appointments/<int:pk>/complete/", views.complete_consultation),
]
