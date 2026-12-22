import os
import re
import sqlite3
from contextlib import closing

from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

from recommender_model import JobRecommender
from resume_parser import ResumeError, extract_text, find_skills

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.environ.get("DATABASE_PATH", os.path.join(BASE_DIR, "database.db"))
JOBS_CSV = os.environ.get("JOBS_CSV", os.path.join(BASE_DIR, "..", "public", "jobs_data.csv"))

# macOS uses port 5000 for AirPlay Receiver, so we default to 5001.
PORT = int(os.environ.get("PORT", 5001))
DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"

MAX_UPLOAD_MB = 5
MIN_PASSWORD_LENGTH = 6
MAX_PASSWORD_LENGTH = 128
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_MB * 1024 * 1024
CORS(app)

# ----------------------------------------------------------------------
# Startup: user database + job recommender
# ----------------------------------------------------------------------
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the users table on first run. Users now survive server restarts."""
    with closing(get_db()) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                name          TEXT NOT NULL,
                email         TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.commit()


init_db()

try:
    recommender = JobRecommender(JOBS_CSV)
except (FileNotFoundError, ValueError) as error:
    raise SystemExit(f"❌ {error}")
print(f"✅ Loaded {len(recommender.jobs_df)} jobs from {os.path.normpath(JOBS_CSV)}")

# Used so a login for an unknown email takes as long as one for a real email
DUMMY_HASH = generate_password_hash("not-a-real-password")


def fail(message, status):
    return jsonify({"success": False, "error": message}), status


# ----------------------------------------------------------------------
# Routes
# ----------------------------------------------------------------------
@app.get("/")
def index():
    return jsonify({"status": "AI Job Portal backend running"})


@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not name or not email or not password:
        return fail("Please provide name, email and password.", 400)
    if len(name) > 100:
        return fail("Name is too long (max 100 characters).", 400)
    if not EMAIL_PATTERN.match(email):
        return fail("Please enter a valid email address.", 400)
    if not MIN_PASSWORD_LENGTH <= len(password) <= MAX_PASSWORD_LENGTH:
        return fail(
            f"Password must be {MIN_PASSWORD_LENGTH}-{MAX_PASSWORD_LENGTH} characters long.", 400
        )

    try:
        with closing(get_db()) as conn:
            conn.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (name, email, generate_password_hash(password)),
            )
            conn.commit()
    except sqlite3.IntegrityError:
        return fail("Email already registered.", 409)

    return jsonify({"success": True, "message": "Registered successfully!"}), 201


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    with closing(get_db()) as conn:
        user = conn.execute(
            "SELECT name, email, password_hash FROM users WHERE email = ?", (email,)
        ).fetchone()

    password_ok = check_password_hash(
        user["password_hash"] if user else DUMMY_HASH, password[:MAX_PASSWORD_LENGTH]
    )
    # Same message for "no such email" and "wrong password", so emails can't be probed
    if not user or not password_ok or len(password) > MAX_PASSWORD_LENGTH:
        return fail("Invalid email or password.", 401)

    return jsonify(
        {
            "success": True,
            "message": f"Welcome, {user['name']}!",
            "user": {"name": user["name"], "email": user["email"]},
        }
    )


@app.get("/api/jobs/search")
def search_jobs():
    jobs = recommender.search(
        request.args.get("keyword", ""), request.args.get("location", "")
    )
    return jsonify({"jobs": jobs})


@app.post("/api/recommend")
def recommend_jobs():
    profile = request.form.to_dict()
    resume_skills = []

    upload = request.files.get("resume")
    if upload and upload.filename:
        try:
            text = extract_text(upload.filename, upload.read())
        except ResumeError as error:
            return fail(str(error), 400)
        resume_skills = find_skills(text, recommender.skill_vocabulary)
        if not resume_skills and not profile.get("skills", "").strip():
            return fail(
                "We couldn't find any known skills in your resume. Please type your skills too.",
                400,
            )

    has_input = (
        profile.get("skills", "").strip()
        or profile.get("interests", "").strip()
        or resume_skills
    )
    if not has_input:
        return fail("Please enter your skills or interests, or upload a resume.", 400)

    results = recommender.get_recommendations(profile, resume_skills)
    return jsonify({"success": True, "results": results, "resume_skills": resume_skills})


# ----------------------------------------------------------------------
# Error handlers (always answer with JSON, never an HTML error page)
# ----------------------------------------------------------------------
@app.errorhandler(413)
def too_large(_error):
    return fail(f"File too large (max {MAX_UPLOAD_MB} MB).", 413)


@app.errorhandler(500)
def server_error(_error):
    return fail("Something went wrong on the server. Please try again.", 500)


if __name__ == "__main__":
    app.run(port=PORT, debug=DEBUG)
