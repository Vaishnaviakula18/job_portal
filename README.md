# 💼 AI Job Portal

A full-stack internship portal. Users can register and log in, search and filter internships, build a simple resume, and get **personalised internship recommendations**. The recommender compares your skills, interests and preferred location (and the skills found in your uploaded resume) with every job using machine learning (TF-IDF and cosine similarity).

## ✨ Features

- 🔐 **Register and log in**: passwords are hashed and accounts are stored in a SQLite database, so they survive restarts
- 🌟 **Smart recommendations**: the top 5 internships for your profile, each with a match percentage and the skills you share with the job
- 📄 **Resume upload (PDF, DOCX or TXT)**: the app finds the skills in your resume and uses them for matching
- 💰 **Stipend and location preferences**: only jobs paying at least your minimum are recommended
- 🔍 **Job search**: filter 35 sample internships by keyword, location, minimum stipend and duration
- 📝 **Resume builder**: fill in a form and see a live preview
- 🎨 **Responsive interface** built with React and Tailwind CSS

## 🛠️ Tech Stack

- **Frontend:** React 18, React Router, Axios, PapaParse, Tailwind CSS (via CDN)
- **Backend:** Python, Flask, Flask-CORS, SQLite
- **Machine learning:** scikit-learn (TF-IDF vectoriser and cosine similarity), pandas
- **Resume reading:** pypdf (PDF) and built-in parsing (DOCX, TXT)

## ⚙️ How It Works

```
 React app (port 3000)                    Flask backend (port 5001)
 ─────────────────────                    ─────────────────────────
 Register / Login        ───────────────► /api/register, /api/login  ──► SQLite (users)
 Search Jobs             ── reads ──────► public/jobs_data.csv
 Recommendations form    ───────────────► /api/recommend
   (skills, interests,                      1. read skills from the resume (optional)
    location, stipend,                      2. TF-IDF vectors for every job + the user
    resume)                                 3. cosine similarity -> top 5 matches
 Cards with match %  ◄────────────────────  JSON results
```

**The recommender:** each job's required skills and location become a TF-IDF vector. Your skills, interests, preferred location and the skills found in your resume become another vector. The jobs most similar to you (cosine similarity) are returned, after removing any job below your minimum stipend.

## 📁 Project Structure

```
job_portal/
├── backend/
│   ├── app.py                 # Flask API: login, register, job search, recommendations
│   ├── recommender_model.py   # TF-IDF + cosine similarity recommender
│   ├── resume_parser.py       # Reads PDF/DOCX/TXT resumes and finds skills
│   └── requirements.txt       # Python dependencies
├── public/
│   ├── index.html             # Page shell with splash screen
│   └── jobs_data.csv          # The 35 sample internships (used by backend AND search page)
├── src/
│   ├── App.js                 # Routes
│   ├── index.js               # Entry point
│   ├── config.js              # Backend address
│   ├── auth.js                # Remembers the logged-in user
│   ├── pages/
│   │   ├── Dashboard.js
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── SearchJobs.js
│   │   ├── Recommendations.js
│   │   └── ResumeMaker/ResumeForm.js
│   └── *.css
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## ✅ Requirements

- Python 3.9 or newer (`python3 --version`)
- Node.js 18 or newer (`node -v`)
- An internet connection (the page loads Tailwind CSS and fonts from a CDN)

## 🚀 How to Run

You need **two terminal windows**: one for the backend and one for the frontend.

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/job_portal.git
cd job_portal
```

### 2. Start the backend (Terminal 1)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

> On Windows, activate the environment with `venv\Scripts\activate` instead.

You should see:
```
✅ Loaded 35 jobs from .../public/jobs_data.csv
 * Running on http://127.0.0.1:5001
```
Leave this terminal open. The database file `backend/database.db` is created automatically on first run.

### 3. Start the frontend (Terminal 2)

From the **project root** (the folder that contains `package.json`):

```bash
npm install
npm start
```

The app opens at **http://localhost:3000**.

### 4. Try it

1. Click **Register** and create an account, then **Login**.
2. Open **Recommendations For You**, enter skills such as `Python, SQL`, an interest such as `AI`, and click **Get Recommendations**. You can also upload a resume (PDF, DOCX or TXT) that mentions skills like Python or SQL.
3. Open **Search All Jobs** to filter the full list.
4. Open **Build Your Resume** to create a resume preview.

## 🔌 API

All errors return `{ "success": false, "error": "..." }` with a matching HTTP status.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register` | Create an account. JSON: `name`, `email`, `password` (6-128 characters) |
| POST | `/api/login` | Log in. JSON: `email`, `password`. Returns the user's name and email |
| GET | `/api/jobs/search?keyword=&location=` | Search the sample jobs |
| POST | `/api/recommend` | Get recommendations. Form data: `skills`, `interests`, `preferred_location`, `stipend_expected`, `resume` (file) |

Example recommendation response (illustrative values):

```json
{
  "success": true,
  "resume_skills": ["Python", "SQL"],
  "results": [
    {
      "id": 5,
      "title": "Machine Learning Research",
      "company": "AI Labs",
      "location": "Remote",
      "duration": "6 Months",
      "stipend": "₹25000",
      "required_skills": "TensorFlow, Python, Statistics, Deep Learning, NLP",
      "career_path": "AI Research Engineer",
      "match_percentage": 87.85,
      "matched_skills": ["TensorFlow", "Python"]
    }
  ]
}
```

## ⚙️ Configuration

| Setting | Where | Default |
|---|---|---|
| Backend address used by the React app | `REACT_APP_API_URL` in `.env` (see `.env.example`) | `http://localhost:5001` |
| Backend port | `PORT` environment variable | `5001` |
| Auto-reload while developing the backend | `FLASK_DEBUG=1 python app.py` | off |
| Database file | `DATABASE_PATH` environment variable | `backend/database.db` |
| Job data file | `JOBS_CSV` environment variable | `public/jobs_data.csv` |

To add or change internships, edit `public/jobs_data.csv` (columns: `id, title, company, location, duration, stipend, required_skills, career_path`) and restart the backend.

## ⚠️ Limitations

This is a learning project, so some parts are simplified:

- **Login is a demo.** After logging in, the app remembers your name in the browser, but there are no tokens or sessions and the backend does not check who is calling it. Do not use it as real authentication.
- **Applying is not implemented.** The Apply buttons are disabled placeholders.
- **The dashboard's profile card and "Previously Applied Jobs" are sample data.** Only your name comes from your account.
- **The resume builder does not save or download** your resume yet.
- **Resume skill detection** only recognises skills that appear in the job data (for example Python, SQL, Figma). Scanned image PDFs have no readable text, and old `.doc` files are not supported.
- **Tailwind CSS is loaded from a CDN**, which is meant for development. For a real deployment, install Tailwind locally.

## 🧩 Troubleshooting

**"Cannot reach the server" or "Failed to connect to the recommender backend"**
The backend is not running. Start it with `python app.py` inside `backend/` and check that it says port 5001.

**`Address already in use` on port 5001**
Run on another port, for example `PORT=5002 python app.py`, and set `REACT_APP_API_URL=http://localhost:5002` in a `.env` file, then restart `npm start`.

**`❌ Job data file not found`**
Run the backend from a full copy of the project, because it reads `public/jobs_data.csv` (one folder above `backend/`). Or point `JOBS_CSV` at your file.

**`Module not found` when running `npm start`**
Run `npm install` from the project root, where `package.json` is.

**"We couldn't find any known skills in your resume"**
The resume has no skills from the job data. Type your skills in the form too.

## 🔮 Future Improvements

- Real authentication with tokens, and saved profiles and applications
- Download the resume as a PDF
- Store jobs in the database with an admin page to add them
- Better matching with sentence embeddings
- Tests and a Docker setup
