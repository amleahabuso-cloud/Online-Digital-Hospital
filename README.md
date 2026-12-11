# Online Digital Hospital (Final Year Project)

A simple React + Django system for AI-supported online consultations.

```
backend/    Django + Django REST Framework API (SQLite)
  config/       project settings & URLs
  hospital/     models, API views, rule-based AI engine
frontend/   React (Vite) single-page app
  src/pages/    one file per screen
  src/components/
```

## Run it

**Backend** (port 8000)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate         # also seeds 5 demo doctors
python manage.py runserver
```

**Frontend** (port 5173) — in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Optional admin panel: `python manage.py createsuperuser`, then http://localhost:8000/admin.

## Demo script

1. **Path A (AI)** — Continue as Guest, choose *Cough* + *Sore throat*, severity *Mild*. Pay the KSh 100 AI fee. A prescription is proposed and waits for approval. Open **Doctor Dashboard**, approve it, go back to **Patient → Check prescription status**.
2. **Path B (Doctor)** — choose *Fever*, or set severity to *Severe*. The AI refers you to a doctor; pick one, see the fee breakdown, pay, and the consultation appears on the dashboard.
3. **Path C (Emergency)** — choose *Chest pain* or *Difficulty breathing*. Emergency guidance appears before any payment.
4. **Failed payment** — use a phone number ending in `0000`.
5. **My Records** — search by the `GUEST-YYYY-NNNN` reference.

M-Pesa is simulated and the "AI" is a transparent rule engine (`backend/hospital/ai_engine.py`) — neither is a real medical or payment service.
