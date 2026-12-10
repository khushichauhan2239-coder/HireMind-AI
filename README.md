# HireMind AI

A simple job/candidate management app with resume-to-job keyword matching.

**Stack:** Next.js + React + Tailwind CSS (frontend) · FastAPI + psycopg2 + PostgreSQL (backend)

No JWT, no auth libraries, no SQLAlchemy, no Docker, no TypeScript, no ML/AI APIs — just plain, simple code.

## Folder Structure

```
hiremind-ai/
├── backend/
│   ├── main.py            # FastAPI app & all API routes
│   ├── database.py        # psycopg2 connection helpers
│   ├── pdf_utils.py        # PyPDF2 text extraction + keyword matching
│   ├── schema.sql          # users / jobs / candidates tables
│   └── requirements.txt
└── frontend/
    ├── pages/
    │   ├── _app.js         # global styles wrapper
    │   ├── index.js        # Login page
    │   ├── dashboard.js     # Welcome + Jobs/Candidates buttons
    │   ├── jobs.js          # Add/View/Delete jobs
    │   └── candidates.js    # Add/View candidates + resume upload + matching
    ├── styles/globals.css
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

## 1. Database Setup

Install PostgreSQL locally, then create the database and tables:

```bash
createdb hiremind
psql -U postgres -d hiremind -f backend/schema.sql
```

This also inserts a test user:
- **email:** admin@hiremind.com
- **password:** admin123

Edit `backend/database.py` if your PostgreSQL user/password/host differ from the defaults.

## 2. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate   # on Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

## 4. Using the App

1. Open http://localhost:3000 and log in with `admin@hiremind.com` / `admin123`.
2. From the Dashboard, go to **Jobs** to add job postings (title, comma-separated skills, description).
3. Go to **Candidates** to add a candidate, upload their resume (PDF), then pick a job and click
   **Check Match %** to see the keyword-based match percentage between the resume and the job's skills.

## API Endpoints

| Method | Endpoint                                   | Description                        |
|--------|---------------------------------------------|------------------------------------|
| POST   | /login                                      | Login with email + password        |
| POST   | /jobs                                       | Add a job                          |
| GET    | /jobs                                       | List all jobs                      |
| DELETE | /jobs/{job_id}                              | Delete a job                       |
| POST   | /candidates                                 | Add a candidate                    |
| GET    | /candidates                                 | List all candidates                |
| POST   | /candidates/{candidate_id}/upload_resume    | Upload a candidate's resume (PDF)  |
| GET    | /candidates/{candidate_id}/match/{job_id}   | Get keyword match % vs a job       |

## Notes

- Login is a simple plaintext email/password check against the `users` table (no JWT, no sessions) —
  the frontend just stores the logged-in user in `localStorage` to gate pages.
- Resume matching is simple keyword matching: each comma-separated skill in a job is checked for
  presence in the extracted resume text (case-insensitive).
