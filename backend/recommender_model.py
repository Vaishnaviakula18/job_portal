import os
import re

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

REQUIRED_COLUMNS = {
    "id", "title", "company", "location", "duration",
    "stipend", "required_skills", "career_path",
}


def parse_stipend(value):
    """'₹20,000' -> 20000. Anything unreadable (empty, 'abc') -> 0."""
    match = re.search(r"\d[\d,]*", str(value))
    return int(match.group().replace(",", "")) if match else 0


def _plain(value):
    """numpy numbers -> plain Python numbers, so Flask can turn them into JSON."""
    return value.item() if hasattr(value, "item") else value


class JobRecommender:
    """Recommends jobs by comparing a user's skills/interests/location with each
    job's required skills and location (TF-IDF + cosine similarity)."""

    def __init__(self, data_path):
        if not os.path.exists(data_path):
            raise FileNotFoundError(f"Job data file not found: {data_path}")

        df = pd.read_csv(data_path).fillna("")
        missing = REQUIRED_COLUMNS - set(df.columns)
        if missing:
            raise ValueError(f"Job data file is missing columns: {', '.join(sorted(missing))}")
        if df.empty:
            raise ValueError("Job data file has no rows")

        df["required_skills"] = df["required_skills"].astype(str)
        df["location"] = df["location"].astype(str)
        df["stipend_value"] = df["stipend"].map(parse_stipend)
        df["combined_features"] = df["required_skills"] + " " + df["location"]
        self.jobs_df = df

        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.job_vectors = self.vectorizer.fit_transform(df["combined_features"])

        # Every skill that appears in the job data (used to detect skills in resumes)
        self.skill_vocabulary = sorted(
            {s.strip() for skills in df["required_skills"] for s in skills.split(",") if s.strip()},
            key=str.lower,
        )

    # ------------------------------------------------------------------
    def get_recommendations(self, profile, resume_skills=None, top_n=5):
        """Return the best-matching jobs for a profile dict.

        profile keys used: skills, interests, preferred_location, stipend_expected
        """
        resume_skills = resume_skills or []
        user_text = " ".join(
            [
                str(profile.get("skills", "")),
                " ".join(resume_skills),
                str(profile.get("interests", "")),
                str(profile.get("preferred_location", "")),
            ]
        ).strip()
        if not user_text:
            return []

        similarity = cosine_similarity(
            self.vectorizer.transform([user_text]), self.job_vectors
        ).ravel()

        min_stipend = parse_stipend(profile.get("stipend_expected", 0))
        keep = (similarity > 0) & (self.jobs_df["stipend_value"].to_numpy() >= min_stipend)

        ranked = (
            self.jobs_df[keep]
            .assign(similarity=similarity[keep])
            .sort_values(
                ["similarity", "stipend_value", "id"], ascending=[False, False, True]
            )
            .head(top_n)
        )

        user_lower = user_text.lower()
        results = []
        for job in ranked.itertuples():
            skills = [s.strip() for s in job.required_skills.split(",") if s.strip()]
            matched = [
                s for s in skills
                if re.search(r"(?<![a-z0-9])" + re.escape(s.lower()) + r"(?![a-z0-9])", user_lower)
            ]
            results.append(
                {
                    "id": _plain(job.id),
                    "title": job.title,
                    "company": job.company,
                    "location": job.location,
                    "duration": job.duration,
                    "stipend": job.stipend,
                    "stipend_value": job.stipend_value,
                    "required_skills": job.required_skills,
                    "career_path": job.career_path,
                    "match_percentage": round(float(job.similarity) * 100, 2),
                    "matched_skills": matched,
                }
            )
        return results

    # ------------------------------------------------------------------
    def search(self, keyword="", location=""):
        """Simple keyword + location filter over all jobs."""
        df = self.jobs_df
        mask = pd.Series(True, index=df.index)

        keyword = keyword.strip().lower()
        if keyword:
            haystack = (
                df["title"].astype(str) + " " + df["company"].astype(str) + " "
                + df["required_skills"] + " " + df["career_path"].astype(str)
            ).str.lower()
            mask &= haystack.str.contains(keyword, regex=False)

        location = location.strip().lower()
        if location:
            mask &= df["location"].str.lower().str.contains(location, regex=False)

        columns = ["id", "title", "company", "location", "duration", "stipend",
                   "stipend_value", "required_skills", "career_path"]
        return [{k: _plain(v) for k, v in row.items()} for row in df.loc[mask, columns].to_dict("records")]
