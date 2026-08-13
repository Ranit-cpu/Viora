import re
from typing import List


SKILLS = [
    "java",
    "python",
    "c",
    "c++",
    "c#",
    "javascript",
    "typescript",
    "node.js",
    "react",
    "angular",
    "spring",
    "spring boot",
    "fastapi",
    "django",
    "flask",
    "rest api",
    "rest apis",
    "graphql",
    "microservices",
    "postgresql",
    "mysql",
    "mongodb",
    "redis",
    "sql",
    "hibernate",
    "jpa",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "git",
    "linux",
    "maven",
    "gradle",
    "jenkins",
    "ci/cd",
    "machine learning",
    "deep learning",
    "tensorflow",
    "pytorch",
    "data structures",
    "algorithms",
    "data structures and algorithms",
    "object oriented programming",
    "oop",
    "system design",
    "operating systems",
    "networking",
]


def normalize_text(text: str) -> str:
    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()


def extract_skills(text: str) -> List[str]:
    lower_text = text.lower()

    found = []

    for skill in SKILLS:
        pattern = r"(?<!\w)" + re.escape(skill.lower()) + r"(?!\w)"

        if re.search(pattern, lower_text):
            found.append(skill)

    return sorted(set(found))


def extract_experience(text: str) -> str | None:
    patterns = [
        r"(\d+\+?\s*(?:-|to)?\s*\d*\s*years?)\s+(?:of\s+)?experience",
        r"(\d+\+?\s*years?)\s+experience",
        r"experience\s*[:\-]?\s*(\d+\+?\s*years?)",
    ]

    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)

        if match:
            return match.group(1).strip()

    return None


def extract_education(text: str) -> List[str]:
    education_keywords = [
        "bachelor",
        "b.tech",
        "btech",
        "b.e",
        "be ",
        "master",
        "m.tech",
        "mtech",
        "m.e",
        "me ",
        "mba",
        "computer science",
        "information technology",
        "engineering",
        "degree",
    ]

    found = []

    lower_text = text.lower()

    for keyword in education_keywords:
        if keyword.lower() in lower_text:
            found.append(keyword.strip())

    return sorted(set(found))


def extract_section(text: str, section_names: list[str]) -> str:
    lines = text.splitlines()

    start_index = None

    for i, line in enumerate(lines):
        normalized = line.strip().lower()

        if any(
            normalized.startswith(section.lower())
            for section in section_names
        ):
            start_index = i + 1
            break

    if start_index is None:
        return ""

    result = []

    known_sections = [
        "requirements",
        "qualifications",
        "responsibilities",
        "what you will do",
        "what you'll do",
        "skills",
        "experience",
        "education",
        "preferred qualifications",
        "preferred skills",
        "about",
    ]

    for line in lines[start_index:]:
        normalized = line.strip().lower()

        if any(
            normalized.startswith(section)
            for section in known_sections
        ):
            break

        if line.strip():
            result.append(line.strip())

    return "\n".join(result).strip()


def extract_keywords(text: str) -> List[str]:
    words = re.findall(r"\b[a-zA-Z][a-zA-Z0-9+#./-]{2,}\b", text.lower())

    stop_words = {
        "the",
        "and",
        "for",
        "with",
        "that",
        "this",
        "from",
        "have",
        "has",
        "are",
        "will",
        "you",
        "your",
        "our",
        "their",
        "they",
        "should",
        "must",
        "looking",
        "candidate",
        "experience",
        "strong",
        "good",
        "knowledge",
        "work",
        "working",
        "role",
        "team",
        "job",
        "using",
        "into",
        "about",
        "required",
        "preferred",
    }

    keywords = [
        word
        for word in words
        if word not in stop_words
    ]

    frequency = {}

    for word in keywords:
        frequency[word] = frequency.get(word, 0) + 1

    sorted_keywords = sorted(
        frequency.items(),
        key=lambda item: item[1],
        reverse=True
    )

    return [word for word, _ in sorted_keywords[:50]]


def parse_jd(text: str) -> dict:
    text = normalize_text(text)

    required_skills = extract_skills(text)

    experience = extract_experience(text)

    education = extract_education(text)

    responsibilities = extract_section(
        text,
        [
            "responsibilities",
            "responsibility",
            "what you will do",
            "what you'll do",
        ],
    )

    qualifications = extract_section(
        text,
        [
            "requirements",
            "qualifications",
            "required qualifications",
        ],
    )

    preferred_skills = extract_section(
        text,
        [
            "preferred skills",
            "preferred qualifications",
            "nice to have",
        ],
    )

    keywords = extract_keywords(text)

    return {
        "requiredSkills": required_skills,
        "preferredSkills": preferred_skills,
        "responsibilities": responsibilities,
        "qualifications": qualifications,
        "experience": experience,
        "education": education,
        "keywords": keywords,
    }