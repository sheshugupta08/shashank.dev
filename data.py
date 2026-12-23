"""Portfolio data and recruiter-focused search logic for Ganji Shashank."""

import re
from typing import Any

PROFILE: dict[str, Any] = {
    "title": "Ganji Shashank — AI/ML Engineer Portfolio",
    "meta_description": (
        "Portfolio of Ganji Shashank, B.Tech CS & Data Science (2027) building "
        "production-minded RAG agents, NLP pipelines, computer vision systems, "
        "and FastAPI apps. Open to AI/ML internships and roles in Hyderabad."
    ),
    "first_name": "Ganji",
    "last_name": "Shashank",
    "role_headline": "AI/ML Engineer · LLMs, RAG & Computer Vision",
    "availability": "Open to AI/ML internships & entry-level roles · Hyderabad / Remote",
    "intro": (
        "I build end-to-end AI systems—from RAG coding agents and PDF knowledge "
        "graphs to real-time computer vision apps—with Python, FastAPI, and modern "
        "LLM tooling. Graduating in 2027."
    ),
    "target_roles": [
        "AI/ML Engineer Intern",
        "GenAI / RAG Developer",
        "Computer Vision Intern",
        "Python / FastAPI Backend",
    ],
    "highlights": [
        {"value": "2027", "label": "B.Tech Graduation"},
        {"value": "9", "label": "Public Projects"},
        {"value": "Finalist", "label": "HACK4SDG 2024"},
    ],
    "features": [
        {
            "icon": "sparkles",
            "title": "LLMs, RAG & AI Agents",
            "description": (
                "Build repository-aware and document-grounded systems using RAG, "
                "LangChain, ChromaDB, FAISS, and the Gemini API."
            ),
        },
        {
            "icon": "graph",
            "title": "NLP & Semantic Search",
            "description": (
                "Turn raw PDFs and review datasets into knowledge graphs, semantic "
                "search indexes, and sentiment classifiers with spaCy and scikit-learn."
            ),
        },
        {
            "icon": "eye",
            "title": "Real-Time Computer Vision",
            "description": (
                "Ship live webcam pipelines for object detection, gesture counting, "
                "and rPPG facial stress estimation with YOLO11, MediaPipe, and OpenCV."
            ),
        },
        {
            "icon": "code",
            "title": "Full-Stack AI Backends",
            "description": (
                "Wrap models in clean FastAPI services with JWT auth, SQLAlchemy, "
                "test-driven development, and responsive React + TypeScript UIs."
            ),
        },
    ],
    "faqs": [
        {
            "question": "What roles are you looking for?",
            "answer": (
                "AI/ML Engineer Intern, GenAI / RAG Developer, Computer Vision Intern, "
                "and Python / FastAPI Backend roles in Hyderabad or remote."
            ),
        },
        {
            "question": "When do you graduate?",
            "answer": (
                "I graduate in 2027 with a B.Tech in Computer Science and Data Science "
                "from CMR Technical College, Medchal (CGPA 7.55)."
            ),
        },
        {
            "question": "What is your strongest project?",
            "answer": (
                "Autonomous Software Engineering Agent — a RAG-powered platform using "
                "FastAPI, ChromaDB, the Gemini API, React, and TypeScript to generate "
                "code, analyze repositories, fix bugs, and write tests."
            ),
        },
        {
            "question": "Do you have real-world engineering habits?",
            "answer": (
                "Yes. In EventHub I built JWT authentication, role-based access control, "
                "and FastAPI endpoints using test-driven development (TDD)."
            ),
        },
        {
            "question": "What certifications and awards do you hold?",
            "answer": (
                "HACK4SDG Finalist (Oct 2024), Flipkart GRiD 8.0 National Semi-Finalist "
                "(Sep 2025), and 3rd Place at Microsoft Fabric Hackathon 2026, plus "
                "certifications from Cisco, Salesforce, Simplilearn, Claude Academy, and Copado."
            ),
        },
        {
            "question": "How can a recruiter reach you?",
            "answer": (
                "Connect on LinkedIn or inspect my code on GitHub. You can also view "
                "or print my ATS-friendly resume directly at /resume."
            ),
        },
    ],
    "about": (
        "I study Computer Science and Data Science at CMR Technical College and "
        "focus on turning AI research ideas into working, usable software. Most "
        "of my work sits at the intersection of retrieval-augmented generation, "
        "NLP pipelines, real-time computer vision, and clean backend APIs."
    ),
    "linkedin": "https://www.linkedin.com/in/ganji-shashank-847583336/",
    "github": "https://github.com/sheshugupta08",
    # Add your real email here to surface it automatically in the UI.
    "email": "",
    "location": "Hyderabad, India",
}

QUICK_QUESTIONS: list[str] = [
    "Why hire you?",
    "RAG & agents",
    "Computer vision",
    "Full-stack & FastAPI",
    "Education & certs",
]

PROJECT_FILTERS: list[dict[str, str]] = [
    {"tag": "", "label": "All"},
    {"tag": "ai", "label": "AI & RAG"},
    {"tag": "cv", "label": "Computer Vision"},
    {"tag": "web", "label": "Full-Stack & Apps"},
]

PROJECTS: list[dict[str, Any]] = [
    {
        "id": "asea",
        "featured": True,
        "spotlight": True,
        "category": "Flagship · GenAI & RAG",
        "title": "Autonomous Software Engineering Agent",
        "tags": ["ai", "web"],
        "summary": (
            "AI platform that generates code, analyzes repositories, fixes bugs, "
            "and writes tests using retrieval-augmented generation."
        ),
        "bullets": [
            "Implemented a RAG pipeline powered by FastAPI, ChromaDB, and the Gemini API for repository-aware responses.",
            "Built the full-stack interface using React, TypeScript, Vite, and Express.",
        ],
        "stack": ["RAG", "FastAPI", "ChromaDB", "Gemini API", "React", "TypeScript", "Vite", "Express"],
        "github": "https://github.com/sheshugupta08/ASEA",
    },
    {
        "id": "knowledge-graph",
        "featured": True,
        "category": "NLP & Search",
        "title": "AI Knowledge Graph Analyzer",
        "tags": ["ai"],
        "summary": (
            "Extracts entities and concept relationships from PDFs and turns them "
            "into an interactive, searchable knowledge graph."
        ),
        "bullets": [
            "Combined spaCy NLP, SentenceTransformers, and FAISS for semantic search and chat-with-PDF workflows.",
            "Visualized concept connections, frequency analysis, and word clouds with NetworkX, PyVis, and Streamlit.",
        ],
        "stack": ["Python", "Streamlit", "spaCy", "SentenceTransformers", "FAISS", "NetworkX", "PyVis"],
        "github": "https://github.com/sheshugupta08/AI-Knowledge-Graph-Analyzer",
    },
    {
        "id": "object-detection",
        "featured": True,
        "category": "Computer Vision",
        "title": "Real-time Object & Gesture Detection",
        "tags": ["cv"],
        "summary": (
            "Live webcam system detecting objects, faces, hands, and finger counts "
            "inside a real-time dashboard."
        ),
        "bullets": [
            "Detects people, phones, bottles, faces, and hands in real time using YOLO11 and Ultralytics.",
            "Tracks hand landmarks and counts fingers using MediaPipe and OpenCV.",
        ],
        "stack": ["Python", "YOLO11", "Ultralytics", "MediaPipe", "OpenCV"],
        "github": "https://github.com/sheshugupta08/real-time-ai-object-detection",
    },
    {
        "id": "stress-detector",
        "featured": True,
        "spotlight": True,
        "category": "Flagship · Computer Vision",
        "title": "Multi-signal Stress Detector",
        "tags": ["cv"],
        "summary": (
            "Estimates stress on a 0–100 scale directly from live facial video "
            "using two complementary physiological signals."
        ),
        "bullets": [
            "Reads heart rate signals from subtle facial skin color changes via remote photoplethysmography (rPPG).",
            "Combines rPPG readings with blink rate extracted from facial landmarks for real-time scoring.",
        ],
        "stack": ["Python", "OpenCV", "rPPG", "Facial Landmarks"],
        "github": "https://github.com/sheshugupta08/multi-signal-stress-detector",
    },
    {
        "id": "eventhub",
        "featured": True,
        "category": "Full-Stack Backend",
        "title": "EventHub Ticket Booking System",
        "tags": ["web"],
        "summary": (
            "Full-stack ticket booking application featuring role-based access "
            "(user and admin) and JWT authentication."
        ),
        "bullets": [
            "Engineered backend APIs with FastAPI, SQLAlchemy, and SQLite using test-driven development (TDD).",
            "Built responsive client views with React, Vite, and Tailwind CSS.",
        ],
        "stack": ["FastAPI", "SQLAlchemy", "SQLite", "JWT", "TDD", "React", "Vite", "Tailwind CSS"],
        "github": "https://github.com/sheshugupta08/eventhub-ticket-booking-system",
    },
    {
        "id": "zomato-sentiment",
        "featured": True,
        "category": "Machine Learning · NLP",
        "title": "Zomato Review Sentiment Analysis",
        "tags": ["ai"],
        "summary": (
            "Classifies restaurant reviews into positive, negative, or neutral "
            "sentiment across a cleaned dataset of 9,954 reviews."
        ),
        "bullets": [
            "Cleaned and prepared 9,954 text reviews with pandas before feature extraction.",
            "Trained a multi-class classifier with TF-IDF vectorization and logistic regression in scikit-learn.",
        ],
        "stack": ["Python", "pandas", "scikit-learn", "TF-IDF", "Logistic Regression"],
        "github": "https://github.com/sheshugupta08/Zomato-Sentiment-Analysis",
    },
    {
        "id": "adhyapan",
        "featured": False,
        "category": "Web · Team Project",
        "title": "Adhyapan Learning Modules",
        "tags": ["web"],
        "summary": (
            "Educational modules website built under TeamKarna using semantic HTML and CSS."
        ),
        "bullets": [],
        "stack": ["HTML", "CSS"],
        "github": "https://github.com/sheshugupta08/SIH",
    },
    {
        "id": "neon-snake",
        "featured": False,
        "category": "Interactive Web",
        "title": "Neon Snake and Synth",
        "tags": ["web"],
        "summary": (
            "Neon-styled Snake game paired with a synthwave music player, created with Google AI Studio."
        ),
        "bullets": [],
        "stack": ["Google AI Studio", "Web"],
        "github": "https://github.com/sheshugupta08/Snake-Game",
    },
    {
        "id": "quiz-game",
        "featured": False,
        "category": "Python App",
        "title": "Interactive Quiz Game",
        "tags": ["web"],
        "summary": (
            "General knowledge quiz with live scoring and a progress bar, built with Streamlit."
        ),
        "bullets": [],
        "stack": ["Python", "Streamlit"],
        "github": "https://github.com/sheshugupta08/Quiz1",
    },
]

SKILL_GROUPS: list[dict[str, Any]] = [
    {
        "group": "AI, LLMs & NLP",
        "items": [
            "LLMs",
            "RAG",
            "LangChain",
            "AI agents",
            "Gemini API",
            "ChromaDB",
            "FAISS",
            "spaCy",
            "SentenceTransformers",
            "TF-IDF",
        ],
    },
    {
        "group": "ML & Computer Vision",
        "items": [
            "TensorFlow",
            "Keras",
            "scikit-learn",
            "YOLO11",
            "Ultralytics",
            "MediaPipe",
            "OpenCV",
            "rPPG",
        ],
    },
    {
        "group": "Languages & Web",
        "items": [
            "Python",
            "TypeScript",
            "FastAPI",
            "React",
            "Vite",
            "Express",
            "Streamlit",
            "Tailwind CSS",
        ],
    },
    {
        "group": "Data & Engineering",
        "items": [
            "PostgreSQL",
            "MongoDB",
            "SQLAlchemy",
            "SQLite",
            "pandas",
            "NetworkX",
            "PyVis",
            "JWT",
            "TDD",
        ],
    },
]

EDUCATION: list[dict[str, str]] = [
    {
        "period": "2023 – 2027",
        "title": "B.Tech in Computer Science and Data Science",
        "detail": "CMR Technical College, Medchal · CGPA 7.55",
    },
    {
        "period": "Intermediate",
        "title": "Higher Secondary Education",
        "detail": "96.4%",
    },
]

ACHIEVEMENTS: list[dict[str, str]] = [
    {
        "period": "Oct 2024",
        "title": "HACK4SDG Finalist",
        "detail": "Recognized as a finalist in the HACK4SDG hackathon.",
    },
    {
        "period": "Sep 2025",
        "title": "Flipkart GRiD 8.0",
        "detail": "Recognized as a National Semi-Finalist in Flipkart GRiD 8.0.",
    },
    {
        "period": "Oct 2025",
        "title": "Microsoft Fabric Community Hackathon",
        "detail": "3rd Place at Microsoft Fabric Hackathon 2026.",
    },
]

# Paste your certificate URL inside "url" for each entry to show a clickable link automatically.
CERTIFICATIONS: list[dict[str, str]] = [
    {"issuer": "Cisco", "name": "Introduction to Data Science", "url": "https://drive.google.com/file/d/1_5cjJazGnTWiL_yHmVnHM6Ue0-5NJsA5/view?usp=drive_link"},
    {"issuer": "Salesforce", "name": "Platform Developer", "url": "https://drive.google.com/file/d/1EanUCv2E0aB2pIbuTHAV3niukfsQ7JLH/view?usp=drive_link"},
    {"issuer": "Salesforce", "name": "Agentforce Specialist", "url": "https://drive.google.com/file/d/13VGFSs9kCdcY0sDXpWPnSl4dBXO_gGdf/view?usp=drive_link"},
    {"issuer": "Simplilearn", "name": "Introduction to AI", "url": "https://drive.google.com/file/d/1PvHO_FfM7qdbxV6GPoNsYpcolTRVUPIh/view?usp=drive_link"},
    {"issuer": "Claude Academy", "name": "Claude Code In Action", "url": "https://drive.google.com/file/d/1ivfYrWYkv4AtIFQRWRMCFshQhsl3dEA8/view?usp=drive_link"},
    {"issuer": "Copado", "name": "Copado Certified Copado Data 360", "url": "https://drive.google.com/file/d/1IBZ--tp3e04sXi3qT5qaXsXfn8STV8k0/view?usp=drive_link"},
    {"issuer": "Copado", "name": "Copado Certified Agentia Advanced", "url": "https://drive.google.com/file/d/1P3PhDazVKPPKrrjOE9E8mq9-UF4dvudY/view?usp=drive_link"},
]

FACTS: list[tuple[re.Pattern[str], str]] = [
    (
        re.compile(r"rag|retriev|agent|llm|chroma|gemini|asea", re.IGNORECASE),
        "Flagship project: Autonomous Software Engineering Agent using RAG with FastAPI, ChromaDB, Gemini API, React, and TypeScript.",
    ),
    (
        re.compile(r"vision|yolo|object|detect|opencv|mediapipe|stress|rppg", re.IGNORECASE),
        "Two real-time CV apps: YOLO11 + MediaPipe object/gesture detection, and an rPPG + blink-rate stress detector (0–100 scale).",
    ),
    (
        re.compile(r"graph|nlp|spacy|faiss|sentiment|zomato|tfidf|sklearn|scikit", re.IGNORECASE),
        "NLP work includes AI Knowledge Graph Analyzer (spaCy, SentenceTransformers, FAISS) and Zomato sentiment classification on 9,954 reviews.",
    ),
    (
        re.compile(r"full[- ]?stack|backend|eventhub|jwt|tdd|sql|react|typescript|fastapi|api", re.IGNORECASE),
        "Built EventHub with FastAPI, SQLAlchemy, SQLite, JWT auth, role-based access, React, and test-driven development (TDD).",
    ),
    (
        re.compile(r"skill|stack|tech|python|tool|framework", re.IGNORECASE),
        "Core stack: Python, TypeScript, FastAPI, React, LLMs/RAG, LangChain, ChromaDB, FAISS, TensorFlow, Keras, OpenCV, PostgreSQL, and MongoDB.",
    ),
    (
        re.compile(r"cert|course|cisco|salesforce|simplilearn|claude|copado|hack|award|achiev|flipkart|grid|microsoft|fabric", re.IGNORECASE),
        "Achievements: HACK4SDG Finalist (Oct 2024), Flipkart GRiD 8.0 National Semi-Finalist (Sep 2025), and 3rd Place at Microsoft Fabric Hackathon 2026. Certifications: Cisco, Salesforce, Simplilearn, Claude Academy, and Copado.",
    ),
    (
        re.compile(r"educat|college|study|degree|cgpa|graduat|cmr|intermediate|2027", re.IGNORECASE),
        "B.Tech in CS & Data Science at CMR Technical College, Medchal (2023–2027), CGPA 7.55 · Intermediate: 96.4%.",
    ),
    (
        re.compile(r"why|hire|intern|job|contact|available|role|hyderabad|resume|cv", re.IGNORECASE),
        "I ship working end-to-end AI apps (RAG agents, NLP search, real-time CV, FastAPI backends). Open to AI/ML internships & roles in Hyderabad—reach me on LinkedIn or check /resume.",
    ),
]

NO_MATCH_MESSAGE = (
    "No match yet. Try asking about RAG, computer vision, full-stack, skills, "
    "education, certifications, or why to hire me."
)


def search_facts(query: str) -> list[str]:
    """Return all facts whose regex pattern matches the query string."""
    cleaned = (query or "").strip()
    if not cleaned:
        return []
    return [answer for pattern, answer in FACTS if pattern.search(cleaned)]


def filter_projects(tag: str = "") -> list[dict[str, Any]]:
    """Return projects matching the given tag, or all projects when empty."""
    cleaned = (tag or "").strip().lower()
    if not cleaned:
        return PROJECTS
    return [project for project in PROJECTS if cleaned in project["tags"]]


def get_spotlight_projects() -> list[dict[str, Any]]:
    """Return the top highlighted projects shown in the Spotlight section."""
    return [project for project in PROJECTS if project.get("spotlight")]


def get_featured_projects() -> list[dict[str, Any]]:
    """Return high-signal flagship projects shown prominently."""
    return [project for project in PROJECTS if project["featured"]]


def get_more_projects() -> list[dict[str, Any]]:
    """Return secondary/earlier projects kept separate from flagship work."""
    return [project for project in PROJECTS if not project["featured"]]
