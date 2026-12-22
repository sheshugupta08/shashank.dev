"""Flask web application for Ganji Shashank's portfolio."""

import os

from flask import Flask, jsonify, render_template, request

from data import (
    ACHIEVEMENTS,
    CERTIFICATIONS,
    EDUCATION,
    NO_MATCH_MESSAGE,
    PROFILE,
    PROJECT_FILTERS,
    QUICK_QUESTIONS,
    SKILL_GROUPS,
    filter_projects,
    get_featured_projects,
    get_more_projects,
    get_spotlight_projects,
    search_facts,
)

app = Flask(__name__)


@app.route("/")
def index():
    """Render the main recruiter-focused portfolio page."""
    active_filter = request.args.get("filter", "").strip().lower()
    valid_tags = {item["tag"] for item in PROJECT_FILTERS}
    if active_filter not in valid_tags:
        active_filter = ""

    return render_template(
        "index.html",
        profile=PROFILE,
        quick_questions=QUICK_QUESTIONS,
        filters=PROJECT_FILTERS,
        active_filter=active_filter,
        spotlight_projects=get_spotlight_projects(),
        featured_projects=get_featured_projects(),
        more_projects=get_more_projects(),
        skill_groups=SKILL_GROUPS,
        education=EDUCATION,
        achievements=ACHIEVEMENTS,
        certifications=CERTIFICATIONS,
    )


@app.route("/resume")
def resume():
    """Render a clean, ATS-friendly printable resume from the same source of truth."""
    return render_template(
        "resume.html",
        profile=PROFILE,
        featured_projects=get_featured_projects(),
        skill_groups=SKILL_GROUPS,
        education=EDUCATION,
        achievements=ACHIEVEMENTS,
        certifications=CERTIFICATIONS,
    )


@app.route("/api/ask", methods=["GET", "POST"])
def api_ask():
    """Answer recruiter questions using keyword matching over portfolio facts."""
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        query = payload.get("q") or payload.get("question") or ""
    else:
        query = request.args.get("q", "")

    matches = search_facts(query)
    return jsonify(
        {
            "query": query,
            "matches": matches,
            "message": "" if matches else NO_MATCH_MESSAGE,
        }
    )


@app.route("/api/projects", methods=["GET"])
def api_projects():
    """Return portfolio projects, optionally filtered by tag."""
    tag = request.args.get("tag", "").strip().lower()
    filtered = filter_projects(tag)
    return jsonify({"tag": tag, "projects": filtered})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="127.0.0.1", port=port, debug=debug)
