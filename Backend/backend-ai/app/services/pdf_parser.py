# app/services/pdf_parser.py
import fitz          # PyMuPDF
import re
from app.models.schemas import ParsedResume

# Section header detection patterns
SECTION_PATTERNS = {
    "summary":    re.compile(r"^\s*(summary|objective|profile|about me)\s*$", re.I),
    "experience": re.compile(r"^\s*(work\s+)?experience|employment(\s+history)?|work\s+history\s*$", re.I),
    "education":  re.compile(r"^\s*education(al\s+background)?\s*$", re.I),
    "skills":     re.compile(r"^\s*(technical\s+)?skills|technologies|tech\s+stack|core\s+competencies\s*$", re.I),
    "projects":   re.compile(r"^\s*projects?|personal\s+projects?\s*$", re.I),
    "certifications": re.compile(r"^\s*certifications?|licenses?\s*$", re.I),
}

# Common tech skills to extract (extend this list)
KNOWN_SKILLS = {
    # Languages
    "python", "java", "javascript", "typescript", "kotlin", "go", "rust", "c++", "c#",
    # Frameworks
    "spring boot", "fastapi", "django", "flask", "react", "angular", "vue", "node.js",
    # Data/AI
    "postgresql", "mysql", "mongodb", "redis", "kafka", "elasticsearch",
    "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
    # Cloud/DevOps
    "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "github actions", "ci/cd",
    # Other
    "rest api", "graphql", "microservices", "git", "linux",
}

def parse_resume(file_bytes: bytes) -> ParsedResume:
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
    except Exception:
        raise ValueError("Could not read PDF file. File may be corrupted.")

    page_count = len(doc)
    # Extract text page by page, preserving line structure
    full_text = ""
    for page in doc:
        full_text += page.get_text("text") + "\n"
    doc.close()

    if not full_text.strip():
        raise ValueError("PDF appears to be scanned or image-based. Text extraction not possible.")

    sections = _extract_sections(full_text)
    skills = _extract_skills(full_text)  # search full text, not just skills section

    return ParsedResume(
        raw_text=full_text.strip(),
        sections=sections,
        skills=skills,
        page_count=page_count,
    )


def _extract_sections(text: str) -> dict[str, str]:
    lines = text.split("\n")
    sections: dict[str, str] = {}
    current_section = "header"
    buffer: list[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            buffer.append("")
            continue

        # Check if this line is a section header
        matched_section = None
        for section_name, pattern in SECTION_PATTERNS.items():
            if pattern.match(stripped) and len(stripped) < 60:
                matched_section = section_name
                break

        if matched_section:
            # Save current buffer to current section
            content = "\n".join(buffer).strip()
            if content:
                sections[current_section] = content
            current_section = matched_section
            buffer = []
        else:
            buffer.append(line)

    # Save last section
    if buffer:
        sections[current_section] = "\n".join(buffer).strip()

    return sections


def _extract_skills(text: str) -> list[str]:
    text_lower = text.lower()
    found_skills = []

    for skill in KNOWN_SKILLS:
        # Use word boundary matching to avoid partial matches
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill)

    return sorted(found_skills)