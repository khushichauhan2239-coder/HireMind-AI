"""
HireMind AI - FastAPI Backend
Simple backend using FastAPI + PostgreSQL.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import fetch_all, fetch_one, execute
from pdf_utils import extract_text_from_pdf, calculate_match_percentage


app = FastAPI(title="HireMind AI")



# ---------- CORS ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://hiremind-ai-ten.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# REQUEST MODELS
# =========================================================

class LoginRequest(BaseModel):
    email: str
    password: str


class CandidateRegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class JobRequest(BaseModel):
    title: str
    skills: str
    description: str = ""


class AdminJobRequest(BaseModel):
    title: str
    skills: str
    description: str = ""
    hr_id: int | None = None
    location: str = ""
    salary: str = ""
    experience_required: int | None = None
    job_type: str = ""
    deadline: str | None = None
    status: str = "open"


class JobApplicationRequest(BaseModel):
    user_id: int
    job_id: int


# =========================================================
# AUTHENTICATION
# =========================================================

@app.post("/login")
def login(data: LoginRequest):

    user = fetch_one(
        """
        SELECT id, email, role, status
        FROM users
        WHERE email = %s AND password = %s
        """,
        (data.email, data.password),
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if user["status"] != "active":
        raise HTTPException(
            status_code=403,
            detail="Account is inactive",
        )

    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"],
        },
    }


# =========================================================
# CANDIDATE REGISTRATION
# =========================================================

@app.post("/candidate/register")
def register_candidate(data: CandidateRegisterRequest):

    existing_user = fetch_one(
        "SELECT id FROM users WHERE email = %s",
        (data.email,),
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered",
        )

    user = execute(
        """
        INSERT INTO users
        (email, password, role, status)
        VALUES (%s, %s, 'candidate', 'active')
        RETURNING id
        """,
        (
            data.email,
            data.password,
        ),
        returning=True,
    )

    candidate = execute(
        """
        INSERT INTO candidates
        (user_id, name, email, status)
        VALUES (%s, %s, %s, 'active')
        RETURNING id
        """,
        (
            user["id"],
            data.name,
            data.email,
        ),
        returning=True,
    )

    return {
        "message": "Candidate registered successfully",
        "user_id": user["id"],
        "candidate_id": candidate["id"],
        "role": "candidate",
    }


# =========================================================
# JOBS - BASIC
# =========================================================

@app.post("/jobs")
def add_job(job: JobRequest):

    row = execute(
        """
        INSERT INTO jobs
        (title, skills, description, status, posted_at)
        VALUES (%s, %s, %s, 'open', CURRENT_TIMESTAMP)
        RETURNING id
        """,
        (
            job.title,
            job.skills,
            job.description,
        ),
        returning=True,
    )

    return {
        "message": "Job added",
        "id": row["id"],
    }


@app.get("/jobs")
def get_jobs():

    return fetch_all(
        """
        SELECT
            id,
            title,
            skills,
            description,
            location,
            salary,
            experience_required,
            job_type,
            posted_at,
            deadline,
            status
        FROM jobs
        ORDER BY id DESC
        """
    )


@app.delete("/jobs/{job_id}")
def delete_job(job_id: int):

    existing = fetch_one(
        "SELECT id FROM jobs WHERE id = %s",
        (job_id,),
    )

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    execute(
        "DELETE FROM jobs WHERE id = %s",
        (job_id,),
    )

    return {
        "message": "Job deleted",
    }


# =========================================================
# ADMIN JOBS
# =========================================================

@app.get("/admin/jobs")
def get_admin_jobs():

    return fetch_all(
        """
        SELECT
            j.id,
            j.title,
            j.skills,
            j.description,
            j.hr_id,
            j.location,
            j.salary,
            j.experience_required,
            j.job_type,
            j.posted_at,
            j.deadline,
            j.status,
            COUNT(a.id) AS application_count
        FROM jobs j
        LEFT JOIN applications a
            ON j.id = a.job_id
        GROUP BY
            j.id,
            j.title,
            j.skills,
            j.description,
            j.hr_id,
            j.location,
            j.salary,
            j.experience_required,
            j.job_type,
            j.posted_at,
            j.deadline,
            j.status
        ORDER BY j.id DESC
        """
    )


@app.post("/admin/jobs")
def create_admin_job(data: AdminJobRequest):

    if data.status not in ["open", "closed", "draft"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be open, closed or draft",
        )

    if data.hr_id is not None:

        recruiter = fetch_one(
            """
            SELECT id
            FROM hr_recruiters
            WHERE id = %s
            """,
            (data.hr_id,),
        )

        if not recruiter:
            raise HTTPException(
                status_code=404,
                detail="Recruiter not found",
            )

    row = execute(
        """
        INSERT INTO jobs
        (
            title,
            skills,
            description,
            hr_id,
            location,
            salary,
            experience_required,
            job_type,
            posted_at,
            deadline,
            status
        )
        VALUES
        (
            %s,
            %s,
            %s,
            %s,
            %s,
            %s,
            %s,
            %s,
            CURRENT_TIMESTAMP,
            %s,
            %s
        )
        RETURNING id
        """,
        (
            data.title,
            data.skills,
            data.description,
            data.hr_id,
            data.location,
            data.salary,
            data.experience_required,
            data.job_type,
            data.deadline,
            data.status,
        ),
        returning=True,
    )

    return {
        "message": "Job created successfully",
        "job_id": row["id"],
    }


@app.put("/admin/jobs/{job_id}/status")
def update_job_status(job_id: int, status: str):

    if status not in ["open", "closed", "draft"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be open, closed or draft",
        )

    job = fetch_one(
        """
        SELECT id, title
        FROM jobs
        WHERE id = %s
        """,
        (job_id,),
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    execute(
        """
        UPDATE jobs
        SET status = %s
        WHERE id = %s
        """,
        (
            status,
            job_id,
        ),
    )

    return {
        "message": "Job status updated successfully",
        "job_id": job_id,
        "status": status,
    }


# =========================================================
# CANDIDATES
# =========================================================

@app.post("/candidates")
def add_candidate(
    name: str = Form(...),
    email: str = Form(""),
):

    row = execute(
        """
        INSERT INTO candidates
        (name, email, status)
        VALUES (%s, %s, 'active')
        RETURNING id
        """,
        (
            name,
            email,
        ),
        returning=True,
    )

    return {
        "message": "Candidate added",
        "id": row["id"],
    }


@app.get("/candidates")
def get_candidates():

    return fetch_all(
        """
        SELECT
            id,
            name,
            email,
            resume_filename,
            skills,
            education,
            experience,
            location,
            status
        FROM candidates
        ORDER BY id DESC
        """
    )


# =========================================================
# ADMIN CANDIDATES
# =========================================================

@app.get("/admin/candidates")
def get_all_candidates():

    return fetch_all(
        """
        SELECT
            c.id,
            c.user_id,
            c.name,
            c.email,
            c.skills,
            c.education,
            c.experience,
            c.location,
            c.resume_filename,
            c.created_at,
            c.status,
            COUNT(a.id) AS application_count
        FROM candidates c
        LEFT JOIN applications a
            ON c.id = a.candidate_id
        GROUP BY
            c.id,
            c.user_id,
            c.name,
            c.email,
            c.skills,
            c.education,
            c.experience,
            c.location,
            c.resume_filename,
            c.created_at,
            c.status
        ORDER BY c.id DESC
        """
    )


@app.put("/admin/candidates/{candidate_id}/status")
def update_candidate_status(
    candidate_id: int,
    status: str,
):

    if status not in ["active", "inactive"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be active or inactive",
        )

    candidate = fetch_one(
        """
        SELECT id, name, email
        FROM candidates
        WHERE id = %s
        """,
        (candidate_id,),
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found",
        )

    execute(
        """
        UPDATE candidates
        SET status = %s
        WHERE id = %s
        """,
        (
            status,
            candidate_id,
        ),
    )

    return {
        "message": "Candidate status updated successfully",
        "candidate_id": candidate_id,
        "status": status,
    }


# =========================================================
# RESUME UPLOAD
# =========================================================

@app.post("/candidates/{candidate_id}/upload_resume")
def upload_resume(
    candidate_id: int,
    file: UploadFile = File(...),
):

    candidate = fetch_one(
        """
        SELECT id
        FROM candidates
        WHERE id = %s
        """,
        (candidate_id,),
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found",
        )

    file_bytes = file.file.read()

    resume_text = extract_text_from_pdf(file_bytes)

    execute(
        """
        UPDATE candidates
        SET resume_filename = %s,
            resume_text = %s
        WHERE id = %s
        """,
        (
            file.filename,
            resume_text,
            candidate_id,
        ),
    )

    return {
        "message": "Resume uploaded and text extracted",
        "filename": file.filename,
    }


# =========================================================
# RESUME MATCHING
# =========================================================

@app.get("/candidates/{candidate_id}/match/{job_id}")
def match_candidate_to_job(
    candidate_id: int,
    job_id: int,
):

    candidate = fetch_one(
        """
        SELECT
            id,
            name,
            resume_text
        FROM candidates
        WHERE id = %s
        """,
        (candidate_id,),
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found",
        )

    job = fetch_one(
        """
        SELECT
            id,
            title,
            skills
        FROM jobs
        WHERE id = %s
        """,
        (job_id,),
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    resume_text = candidate.get("resume_text") or ""

    result = calculate_match_percentage(
        job["skills"],
        resume_text,
    )

    return {
        "candidate": candidate["name"],
        "job": job["title"],
        **result,
    }


# =========================================================
# JOB APPLICATIONS
# =========================================================

@app.post("/applications")
def apply_for_job(data: JobApplicationRequest):

    candidate = fetch_one(
        """
        SELECT
            id,
            name
        FROM candidates
        WHERE user_id = %s
        """,
        (data.user_id,),
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found",
        )

    job = fetch_one(
        """
        SELECT
            id,
            title,
            status
        FROM jobs
        WHERE id = %s
        """,
        (data.job_id,),
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    if job["status"] != "open":
        raise HTTPException(
            status_code=400,
            detail="This job is not open for applications",
        )

    existing_application = fetch_one(
        """
        SELECT id
        FROM applications
        WHERE candidate_id = %s
        AND job_id = %s
        """,
        (
            candidate["id"],
            data.job_id,
        ),
    )

    if existing_application:
        raise HTTPException(
            status_code=400,
            detail="You have already applied for this job",
        )

    application = execute(
        """
        INSERT INTO applications
        (
            candidate_id,
            job_id,
            status
        )
        VALUES
        (
            %s,
            %s,
            'applied'
        )
        RETURNING id
        """,
        (
            candidate["id"],
            data.job_id,
        ),
        returning=True,
    )

    return {
        "message": "Application submitted successfully",
        "application_id": application["id"],
        "job_id": job["id"],
        "job_title": job["title"],
    }


@app.get("/applications/candidate/{user_id}")
def get_candidate_applications(user_id: int):

    candidate = fetch_one(
        """
        SELECT id
        FROM candidates
        WHERE user_id = %s
        """,
        (user_id,),
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found",
        )

    applications = fetch_all(
        """
        SELECT
            a.id,
            a.status,
            a.candidate_id,
            a.job_id,
            j.title,
            j.skills,
            j.description
        FROM applications a
        JOIN jobs j
            ON a.job_id = j.id
        WHERE a.candidate_id = %s
        ORDER BY a.id DESC
        """,
        (candidate["id"],),
    )

    return applications


# =========================================================
# ADMIN USERS
# =========================================================

@app.get("/admin/users")
def get_all_users():

    return fetch_all(
        """
        SELECT
            id,
            email,
            role,
            status,
            created_at
        FROM users
        ORDER BY id DESC
        """
    )


@app.put("/admin/users/{user_id}/status")
def update_user_status(
    user_id: int,
    status: str,
):

    if status not in ["active", "inactive"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be active or inactive",
        )

    user = fetch_one(
        """
        SELECT
            id,
            email,
            role
        FROM users
        WHERE id = %s
        """,
        (user_id,),
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    execute(
        """
        UPDATE users
        SET status = %s
        WHERE id = %s
        """,
        (
            status,
            user_id,
        ),
    )

    return {
        "message": "User status updated successfully",
        "user_id": user_id,
        "status": status,
    }


# =========================================================
# ADMIN RECRUITERS
# =========================================================

@app.get("/admin/recruiters")
def get_all_recruiters():

    return fetch_all(
        """
        SELECT
            r.id,
            r.user_id,
            r.name,
            r.email,
            r.contact_no,
            r.company_name,
            r.designation,
            r.created_at,
            r.status,
            COUNT(j.id) AS jobs_posted
        FROM hr_recruiters r
        LEFT JOIN jobs j
            ON r.id = j.hr_id
        GROUP BY
            r.id,
            r.user_id,
            r.name,
            r.email,
            r.contact_no,
            r.company_name,
            r.designation,
            r.created_at,
            r.status
        ORDER BY r.id DESC
        """
    )


@app.put("/admin/recruiters/{recruiter_id}/status")
def update_recruiter_status(
    recruiter_id: int,
    status: str,
):

    if status not in ["active", "inactive"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be active or inactive",
        )

    recruiter = fetch_one(
        """
        SELECT
            id,
            name,
            email
        FROM hr_recruiters
        WHERE id = %s
        """,
        (recruiter_id,),
    )

    if not recruiter:
        raise HTTPException(
            status_code=404,
            detail="Recruiter not found",
        )

    execute(
        """
        UPDATE hr_recruiters
        SET status = %s
        WHERE id = %s
        """,
        (
            status,
            recruiter_id,
        ),
    )

    return {
        "message": "Recruiter status updated successfully",
        "recruiter_id": recruiter_id,
        "status": status,
    }


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():

    return {
        "message": "HireMind AI backend is running"
    }