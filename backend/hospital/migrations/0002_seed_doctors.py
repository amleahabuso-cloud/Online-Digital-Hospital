from django.db import migrations

DOCTORS = [
    ("Dr. Wanjiku Kamau", "MBChB (UoN)", "GP", "General Medicine", "KMPDC-A1023", "Video call", 500),
    ("Dr. Brian Otieno", "MBChB (Moi)", "GP", "Family Medicine", "KMPDC-A2210", "Voice call", 400),
    ("Dr. Amina Hassan", "MBChB, MMed Internal Medicine", "SPECIALIST", "Internal Medicine", "KMPDC-B0871", "Video call", 1500),
    ("Dr. Peter Mwangi", "MBChB, MMed Paediatrics", "SPECIALIST", "Paediatrics", "KMPDC-B1342", "Video call", 1800),
    ("Dr. Grace Njeri", "MBChB, MMed Obs/Gyn", "SPECIALIST", "Obstetrics & Gynaecology", "KMPDC-B0956", "Video call", 2000),
]


def seed(apps, schema_editor):
    Doctor = apps.get_model("hospital", "Doctor")
    for name, qualification, doctor_type, specialisation, license_number, method, fee in DOCTORS:
        Doctor.objects.create(
            name=name,
            qualification=qualification,
            doctor_type=doctor_type,
            specialisation=specialisation,
            license_number=license_number,
            consultation_method=method,
            fee=fee,
        )


def unseed(apps, schema_editor):
    apps.get_model("hospital", "Doctor").objects.all().delete()


class Migration(migrations.Migration):
    dependencies = [("hospital", "0001_initial")]
    operations = [migrations.RunPython(seed, unseed)]
