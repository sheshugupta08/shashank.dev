"""Static site generator for deploying Shashank's Flask portfolio to GitHub Pages.

Uses relative asset/page links so the generated site works identically at
https://sheshugupta08.github.io/shashank.dev/ and at any other subpath.
"""

import json
import shutil
from pathlib import Path

from app import app
from data import FACTS, NO_MATCH_MESSAGE, PROJECTS

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


def make_relative_home(html: str) -> str:
    """Rewrite root-absolute Flask URLs in index.html to work under subpaths."""
    return (
        html.replace("<body>", '<body data-static="true">', 1)
        .replace('href="/static/', 'href="./static/')
        .replace('src="/static/', 'src="./static/')
        .replace('href="/resume"', 'href="./resume/"')
        .replace('action="/api/ask"', 'action="#ask"')
    )


def make_relative_resume(html: str) -> str:
    """Rewrite root-absolute Flask URLs in resume/index.html to work under subpaths."""
    return html.replace('href="/"', 'href="../"')


def build() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    # Copy static assets
    shutil.copytree(ROOT / "static", DIST / "static")

    # Export data.py facts & projects for zero-backend static interactivity
    payload = {
        "facts": [{"pattern": pattern.pattern, "answer": answer} for pattern, answer in FACTS],
        "no_match_message": NO_MATCH_MESSAGE,
        "projects": PROJECTS,
    }
    (DIST / "static" / "portfolio-data.json").write_text(
        json.dumps(payload, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    client = app.test_client()

    # Render main portfolio page -> dist/index.html
    home_resp = client.get("/")
    assert home_resp.status_code == 200, f"GET / failed with {home_resp.status_code}"
    (DIST / "index.html").write_text(
        make_relative_home(home_resp.get_data(as_text=True)),
        encoding="utf-8",
    )

    # Render printable resume -> dist/resume/index.html (serves at /shashank.dev/resume/)
    resume_resp = client.get("/resume")
    assert resume_resp.status_code == 200, f"GET /resume failed with {resume_resp.status_code}"
    resume_dir = DIST / "resume"
    resume_dir.mkdir(parents=True, exist_ok=True)
    (resume_dir / "index.html").write_text(
        make_relative_resume(resume_resp.get_data(as_text=True)),
        encoding="utf-8",
    )

    # Disable Jekyll processing on GitHub Pages
    (DIST / ".nojekyll").write_text("", encoding="utf-8")

    print(f"Built subpath-safe static GitHub Pages site in {DIST}")


if __name__ == "__main__":
    build()
