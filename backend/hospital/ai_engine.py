"""
A simple rule-based "AI" assessment engine for demonstration purposes.

It is NOT a real medical tool. It shows how the system decides between:
  Path A - preliminary AI assessment (+ prescription sent for clinician review)
  Path B - referral to a doctor
  Path C - emergency
"""

EMERGENCY_SIGNS = {
    "difficulty breathing": "Severe difficulty breathing",
    "can't breathe": "Severe difficulty breathing",
    "cannot breathe": "Severe difficulty breathing",
    "chest pain": "Chest pain",
    "unconscious": "Loss of consciousness",
    "fainted": "Loss of consciousness",
    "seizure": "Seizure",
    "slurred speech": "Possible stroke (slurred speech)",
    "face drooping": "Possible stroke (face drooping)",
    "stroke": "Possible stroke",
    "heavy bleeding": "Severe bleeding",
    "severe bleeding": "Severe bleeding",
    "suicidal": "Risk of self-harm",
}

# keywords -> (possible condition, can AI handle it?, suggested medication or None)
CONDITION_RULES = [
    {
        "keywords": ["fever", "chills", "malaria"],
        "condition": "Possible malaria or other febrile infection",
        "ai_can_handle": False,
        "reason": "Fever may be malaria, which needs a laboratory test to confirm.",
        "medication": None,
    },
    {
        "keywords": ["cough", "sore throat", "runny nose", "sneezing", "flu", "cold"],
        "condition": "Possible common cold / upper respiratory infection",
        "ai_can_handle": True,
        "reason": "Symptoms match a mild upper respiratory infection.",
        "medication": {
            "medication": "Paracetamol",
            "dosage": "500 mg",
            "frequency": "Every 8 hours",
            "duration": "3 days",
            "instructions": "Take after meals. Drink plenty of warm fluids and rest.",
        },
    },
    {
        "keywords": ["heartburn", "acid", "stomach pain", "indigestion"],
        "condition": "Possible gastritis / indigestion",
        "ai_can_handle": True,
        "reason": "Symptoms match acid-related stomach irritation.",
        "medication": {
            "medication": "Magnesium trisilicate (antacid)",
            "dosage": "10 ml",
            "frequency": "Three times a day",
            "duration": "5 days",
            "instructions": "Take after meals. Avoid spicy food, alcohol and late meals.",
        },
    },
    {
        "keywords": ["diarrhoea", "diarrhea", "loose stool", "vomiting"],
        "condition": "Possible gastroenteritis",
        "ai_can_handle": True,
        "reason": "Symptoms match a stomach infection, usually self-limiting.",
        "medication": {
            "medication": "Oral Rehydration Salts (ORS) + Zinc",
            "dosage": "1 sachet ORS / 20 mg zinc",
            "frequency": "ORS after every loose stool, zinc once daily",
            "duration": "5 days",
            "instructions": "Keep drinking clean water. Seek care if you see blood in stool.",
        },
    },
    {
        "keywords": ["rash", "itch", "itchy", "hives"],
        "condition": "Possible allergic skin reaction",
        "ai_can_handle": True,
        "reason": "Symptoms match a mild allergic skin reaction.",
        "medication": {
            "medication": "Cetirizine",
            "dosage": "10 mg",
            "frequency": "Once daily at night",
            "duration": "5 days",
            "instructions": "May cause drowsiness. Avoid the suspected trigger.",
        },
    },
    {
        "keywords": ["headache", "migraine"],
        "condition": "Possible tension headache",
        "ai_can_handle": True,
        "reason": "Symptoms match a common tension-type headache.",
        "medication": {
            "medication": "Paracetamol",
            "dosage": "500 mg",
            "frequency": "Every 8 hours when needed",
            "duration": "3 days",
            "instructions": "Rest, reduce screen time and stay hydrated.",
        },
    },
]


def screen_for_emergency(symptoms_text):
    """Runs BEFORE payment. Returns (is_emergency, reason)."""
    text = symptoms_text.lower()
    for keyword, reason in EMERGENCY_SIGNS.items():
        if keyword in text:
            return True, reason
    return False, ""


def assess(case):
    """Runs AFTER the AI fee is paid. Returns a dict describing the result."""
    patient = case.patient
    text = case.symptoms.lower()

    matches = [rule for rule in CONDITION_RULES if any(k in text for k in rule["keywords"])]
    reasons = []
    needs_doctor = False

    if not matches:
        needs_doctor = True
        reasons.append("The symptoms did not match any condition the AI can safely assess.")
    else:
        reasons.extend(rule["reason"] for rule in matches)
        if any(not rule["ai_can_handle"] for rule in matches):
            needs_doctor = True

    if case.severity == "severe":
        needs_doctor = True
        reasons.append("Symptoms were reported as severe.")
    if case.duration_days > 14:
        needs_doctor = True
        reasons.append("Symptoms have lasted more than two weeks.")
    if case.trend == "worse" and case.severity != "mild":
        needs_doctor = True
        reasons.append("Symptoms are getting worse.")
    if patient.age < 5 or patient.age > 65:
        needs_doctor = True
        reasons.append("Age group requires a doctor's review.")
    if patient.is_pregnant:
        needs_doctor = True
        reasons.append("Pregnancy requires a doctor's review before any treatment.")

    medication = None
    if not needs_doctor:
        medication = next((r["medication"] for r in matches if r["medication"]), None)
        allergies = patient.allergies.lower()
        if medication and medication["medication"].split()[0].lower() in allergies:
            needs_doctor = True
            reasons.append(f"Patient is allergic to the suggested medication ({medication['medication']}).")
            medication = None

    if needs_doctor:
        risk = "High" if case.severity == "severe" else "Moderate"
        recommendation = (
            "Your symptoms require further medical assessment. We recommend a consultation "
            "with a qualified doctor to determine the appropriate diagnosis and treatment."
        )
    else:
        risk = "Low" if case.severity == "mild" else "Moderate"
        recommendation = (
            "Your symptoms can be managed at home. A proposed treatment has been sent to a "
            "licensed clinician for approval. Seek medical attention if symptoms get worse "
            "or do not improve within 3 days."
        )

    return {
        "possible_conditions": [r["condition"] for r in matches] or ["Unclear - needs doctor review"],
        "risk_level": risk,
        "reasoning": " ".join(reasons),
        "recommendation": recommendation,
        "needs_doctor": needs_doctor,
        "medication": medication,
    }
