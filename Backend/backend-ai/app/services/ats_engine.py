
import re
from collections import Counter
from functools import lru_cache

import spacy


# ---------------------------------------------------------
# NLP MODEL
# ---------------------------------------------------------

@lru_cache(maxsize=1)
def get_nlp():
    try:
        return spacy.load("en_core_web_sm")
    except OSError as exc:
        raise RuntimeError(
            "spaCy model missing. Run: "
            "python -m spacy download en_core_web_sm"
        ) from exc


# ---------------------------------------------------------
# SKILL DICTIONARY
# Add to this as Viora supports more job categories.
# ---------------------------------------------------------

SKILL_ALIASES = {
    "java": ["java"],
    "python": ["python"],
    "javascript": ["javascript", "js"],
    "typescript": ["typescript", "ts"],
    "c++": ["c++"],
    "c#": ["c#"],
    "c": ["c language"],
    "spring": ["spring"],
    "spring boot": ["spring boot", "springboot"],
    "spring security": ["spring security"],
    "hibernate": ["hibernate"],
    "jpa": ["jpa", "java persistence api"],
    "react": ["react", "react.js", "reactjs"],
    "angular": ["angular"],
    "vue": ["vue", "vue.js"],
    "node.js": ["node.js", "nodejs"],
    "fastapi": ["fastapi"],
    "django": ["django"],
    "flask": ["flask"],
    "rest apis": ["rest api", "rest apis", "restful api"],
    "graphql": ["graphql"],
    "microservices": ["microservices", "microservice architecture"],
    "sql": ["sql"],
    "mysql": ["mysql"],
    "postgresql": ["postgresql", "postgres"],
    "mongodb": ["mongodb", "mongo db"],
    "redis": ["redis"],
    "kafka": ["kafka", "apache kafka"],
    "aws": ["aws", "amazon web services"],
    "azure": ["azure", "microsoft azure"],
    "gcp": ["gcp", "google cloud platform"],
    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"],
    "git": ["git"],
    "linux": ["linux"],
    "jenkins": ["jenkins"],
    "ci/cd": ["ci/cd", "continuous integration", "continuous delivery"],
    "terraform": ["terraform"],
    "machine learning": ["machine learning"],
    "deep learning": ["deep learning"],
    "tensorflow": ["tensorflow"],
    "pytorch": ["pytorch"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "data structures": ["data structures"],
    "algorithms": ["algorithms", "algorithm design"],
    "system design": ["system design"],
    "object oriented programming": [
        "object oriented programming",
        "oop"
    ],
    "data structures and algorithms": [
        "data structures and algorithms",
        "dsa"
    ],
    "api design": ["api design"],
    "unit testing": ["unit testing", "unit tests"],
    "integration testing": ["integration testing"],
    "agile": ["agile"],
    "problem solving": ["problem solving"],
    "communication": ["communication skills"],
}


# ---------------------------------------------------------
# WORDS / PHRASES THAT SHOULD NOT BECOME KEYWORDS
# ---------------------------------------------------------

GENERIC_TERMS = {
    "what", "new", "best", "such", "while", "within",
    "without", "across", "including", "following",
    "business", "company", "candidate", "candidates",
    "individual", "individuals", "person", "people",
    "role", "position", "job", "team", "teams",
    "work", "working", "worked", "ability",
    "responsibility", "responsibilities",
    "qualification", "qualifications",
    "requirement", "requirements",
    "experience", "knowledge", "understanding",
    "strong", "good", "excellent", "preferred",
    "required", "plus", "etc", "various",
    "support", "ensure", "help", "make",
    "develop", "developing", "maintain",
    "building", "build", "deliver", "delivery",
    "effectively", "successfully", "proven",
    "demonstrated", "related", "relevant",
    "environment", "environments", "technology",
    "technologies", "solutions", "things",
    "something", "anything", "one", "two",
    "year", "years", "month", "months",
    "day", "days", "must", "shall", "will",
    "can", "may", "should", "you", "your",
    "our", "their", "they", "we", "us",
    "the", "and", "for", "with", "from",
    "that", "this", "have", "has", "are",
    "into", "about", "using", "use",
}

# These phrases are too generic to be useful as ATS keywords.
GENERIC_PHRASES = {
    "strong communication",
    "good communication",
    "work environment",
    "fast paced environment",
    "business needs",
    "new technologies",
    "best practices",
    "other duties",
    "related field",
    "years experience",
    "equal opportunity",
    "job description",
}


# ---------------------------------------------------------
# TEXT NORMALIZATION
# ---------------------------------------------------------

def normalize(text: str) -> str:
    text = (text or "").lower()
    text = text.replace("\u2019", "'")
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def contains_phrase(text: str, phrase: str) -> bool:
    if not text or not phrase:
        return False

    escaped = re.escape(normalize(phrase))
    escaped = escaped.replace(r"\ ", r"\s+")

    pattern = rf"(?<![a-z0-9]){escaped}(?![a-z0-9])"

    return re.search(pattern, normalize(text)) is not None


# ---------------------------------------------------------
# SKILL EXTRACTION
# ---------------------------------------------------------

def extract_skills(text: str) -> list[str]:
    text = normalize(text)
    found = []

    for canonical, aliases in SKILL_ALIASES.items():
        if any(contains_phrase(text, alias) for alias in aliases):
            found.append(canonical)

    return sorted(set(found))


# ---------------------------------------------------------
# SECTION EXTRACTION
# ---------------------------------------------------------

SECTION_HEADERS = {
    "preferred": [
        "preferred qualifications",
        "preferred skills",
        "nice to have",
        "bonus points",
        "desired qualifications",
    ],
    "required": [
        "required qualifications",
        "required skills",
        "requirements",
        "minimum qualifications",
        "what you bring",
        "basic qualifications",
    ],
}

OTHER_SECTION_HEADERS = [
    "responsibilities", "what you will do", "what you'll do",
    "required skills", "skills", "technical skills", "qualifications",
    "experience", "education", "about the company", "about us",
    "about the role", "benefits", "equal opportunity", "compensation",
    "salary", "application process", "projects", "certifications",
]

ALL_HEADERS = [
    h for values in SECTION_HEADERS.values() for h in values
] + OTHER_SECTION_HEADERS


def _match_header(line: str, headers: list[str]) -> tuple[bool, str]:
    """A line is a header only if it IS the header, optionally with ':'
    and inline content. 'Experience with Kafka' is not a header."""
    current = normalize(line).strip(" -•*\t")

    for h in headers:
        if current in (h, h + ":"):
            return True, ""
        if current.startswith(h + ":"):
            return True, line.split(":", 1)[1].strip()

    return False, ""


def extract_section(
    text: str,
    headers: list[str],
    stop_headers: list[str] | None = None,
) -> str:
    stop_headers = stop_headers or ALL_HEADERS
    collecting, result = False, []

    for line in (text or "").splitlines():
        if not collecting:
            hit, inline = _match_header(line, headers)
            if hit:
                collecting = True
                if inline:
                    result.append(inline)
            continue

        if _match_header(line, stop_headers)[0]:
            break

        if line.strip():
            result.append(line.strip())

    return "\n".join(result)




# ---------------------------------------------------------
# KEYWORD PHRASE EXTRACTION
# ---------------------------------------------------------

def extract_keywords(job_description: str, limit: int = 30) -> list[str]:

    doc = get_nlp()(job_description[:100000])

    candidates = Counter()

    for chunk in doc.noun_chunks:
        words = []

        for token in chunk:
            if token.is_stop or token.is_punct or token.like_num:
                continue

            word = token.lemma_.lower().strip()

            if not word or word in GENERIC_TERMS:
                continue

            if len(word) < 2:
                continue

            words.append(word)

        # Require at least two meaningful words.
        if len(words) < 2 or len(words) > 5:
            continue

        phrase = " ".join(words)

        if phrase in GENERIC_PHRASES:
            continue

        # Don't duplicate skills in the keyword category.
        if phrase in SKILL_ALIASES:
            continue

        candidates[phrase] += 1

    # Prefer phrases that recur in the job description.
    ranked = sorted(
        candidates.items(),
        key=lambda item: (
            item[1],
            len(item[0].split()),
            len(item[0])
        ),
        reverse=True
    )

    return [phrase for phrase, _ in ranked[:limit]]


# ---------------------------------------------------------
# EXPERIENCE
# ---------------------------------------------------------

from datetime import date

REQUIRED_YEARS_PATTERNS = [
    # "3+ years of hands-on Java experience", "4-6 years of node.js experience"
    re.compile(
        r"(\d+(?:\.\d+)?)\s*\+?\s*(?:(?:-|–|to)\s*\d+(?:\.\d+)?\s*)?"
        r"(?:years?|yrs?)\b(?:\s+of)?"
        r"(?:\s+[a-z/+#-]+(?:\.[a-z]+)?){0,4}?\s+experience",
        re.I,
    ),
    # "Experience: 2 yrs"
    re.compile(
        r"experience\s*(?:of|:|-)?\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b",
        re.I,
    ),
]


def extract_required_years(text: str) -> float | None:
    for pattern in REQUIRED_YEARS_PATTERNS:
        match = pattern.search(text or "")
        if match:
            return float(match.group(1))
    return None


MONTHS = {
    m: i for i, m in enumerate(
        ["jan", "feb", "mar", "apr", "may", "jun",
         "jul", "aug", "sep", "oct", "nov", "dec"]
    )
}
_MONTH = r"(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?"
_DATE = rf"(?:{_MONTH}\s*)?((?:19|20)\d{{2}})"
DATE_RANGE = re.compile(
    rf"{_DATE}\s*(?:-|–|—|to)\s*"
    rf"(?:{_DATE}|(present|current|now|ongoing|till date)\b)",
    re.I,
)

RESUME_EXPERIENCE_HEADERS = [
    "experience", "work experience", "professional experience",
    "employment history", "internships", "internship experience",
]


def _month_index(month: str, year: str) -> int:
    return int(year) * 12 + (MONTHS[month[:3].lower()] if month else 0)


def years_from_date_ranges(text: str) -> float | None:
    today = date.today()
    now = today.year * 12 + today.month - 1
    intervals = []

    for sm, sy, em, ey, present in DATE_RANGE.findall(text or ""):
        start = _month_index(sm, sy)
        end = now if present else _month_index(em, ey)
        if end > start:
            intervals.append((start, min(end, now)))

    if not intervals:
        return None

    # Merge overlapping jobs so parallel roles aren't double-counted.
    intervals.sort()
    total = 0
    cur_start, cur_end = intervals[0]
    for start, end in intervals[1:]:
        if start <= cur_end:
            cur_end = max(cur_end, end)
        else:
            total += cur_end - cur_start
            cur_start, cur_end = start, end
    total += cur_end - cur_start

    return round(total / 12, 1)


def extract_candidate_years(resume_text: str) -> float | None:
    stated = extract_required_years(resume_text)
    # Only count dates inside the Experience section,
    # so "B.Tech 2020 - 2024" doesn't count as work.
    experience_section = extract_section(resume_text, RESUME_EXPERIENCE_HEADERS)
    dated = years_from_date_ranges(experience_section)

    values = [v for v in (stated, dated) if v is not None]
    return max(values) if values else None


def calculate_experience_score(resume_text: str, job_description: str):
    required_years = extract_required_years(job_description)
    if required_years is None:
        return None

    candidate_years = extract_candidate_years(resume_text)
    if candidate_years is None:
        return 0.0

    if required_years <= 0:
        return 100.0

    return min(100.0, (candidate_years / required_years) * 100.0)
# ---------------------------------------------------------
# EDUCATION
# ---------------------------------------------------------

EDUCATION_ALIASES = {
    "bachelor": [
        "bachelor",
        "b.tech",
        "btech",
        "b.e.",
        "b.e",
        "b.sc",
        "bsc",
        "undergraduate degree",
    ],
    "master": [
        "master",
        "m.tech",
        "mtech",
        "m.e.",
        "m.e",
        "m.sc",
        "msc",
        "mba",
        "postgraduate degree",
    ],
    "phd": [
        "phd",
        "doctorate",
        "doctoral degree",
    ],
    "computer science": [
        "computer science",
        "computer engineering",
    ],
    "information technology": [
        "information technology",
    ],
}


def extract_education_requirements(text: str) -> list[str]:
    lower = normalize(text)
    found = []

    for canonical, aliases in EDUCATION_ALIASES.items():
        if any(contains_phrase(lower, alias) for alias in aliases):
            found.append(canonical)

    return sorted(set(found))


def calculate_education_score(
    resume_text: str,
    job_description: str
):
    requirements = extract_education_requirements(job_description)

    if not requirements:
        return None

    resume = normalize(resume_text)

    matched = 0

    for requirement in requirements:
        aliases = EDUCATION_ALIASES[requirement]

        if any(contains_phrase(resume, alias) for alias in aliases):
            matched += 1

    return (matched / len(requirements)) * 100.0


# ---------------------------------------------------------
# MATCHING
# ---------------------------------------------------------

def weighted_skill_score(
    required: list[str],
    preferred: list[str],
    resume_text: str
):
    matched = []
    missing = []

    for skill in sorted(set(required + preferred)):
        aliases = SKILL_ALIASES.get(skill, [skill])

        if any(contains_phrase(resume_text, alias) for alias in aliases):
            matched.append(skill)
        else:
            missing.append(skill)

    required = sorted(set(required))
    preferred = sorted(set(preferred) - set(required))

    required_score = (
        sum(skill in matched for skill in required) / len(required)
        if required else None
    )

    preferred_score = (
        sum(skill in matched for skill in preferred) / len(preferred)
        if preferred else None
    )

    # Required skills matter more than preferred skills.
    if required_score is not None and preferred_score is not None:
        score = (required_score * 0.80) + (preferred_score * 0.20)
    elif required_score is not None:
        score = required_score
    elif preferred_score is not None:
        score = preferred_score
    else:
        score = None

    return (
        score * 100 if score is not None else None,
        matched,
        missing,
    )


def to_lemmas(text: str) -> set[str]:
    doc = get_nlp()(text[:100000])
    return {
        t.lemma_.lower() for t in doc
        if not (t.is_stop or t.is_punct or t.is_space)
    }


def keyword_matching(resume_text: str, keywords: list[str]):
    if not keywords:
        return None, [], []

    resume_lemmas = to_lemmas(resume_text)
    matched, missing, credit = [], [], 0.0

    for keyword in keywords:
        if contains_phrase(resume_text, keyword):
            matched.append(keyword)
            credit += 1.0
            continue

        words = keyword.split()
        overlap = sum(w in resume_lemmas for w in words) / len(words)

        # 2-word phrases need both words; 3+ words allow one miss.
        if overlap >= 0.67:
            matched.append(keyword)
            credit += overlap
        else:
            missing.append(keyword)

    return credit / len(keywords) * 100, matched, missing

def _mentions_skill(text: str, skill: str) -> bool:
    return any(
        contains_phrase(text, alias)
        for alias in SKILL_ALIASES.get(skill, [skill])
    )


def analyze_jd(job_description: str) -> dict:
    all_skills = extract_skills(job_description)

    preferred_section = extract_section(
        job_description, SECTION_HEADERS["preferred"]
    )

    outside_preferred = (
        job_description.replace(preferred_section, "")
        if preferred_section else job_description
    )

    preferred = [
        s for s in all_skills
        if not _mentions_skill(outside_preferred, s)
    ]
    required = [s for s in all_skills if s not in preferred]

    return {
        "requiredSkills": required,
        "preferredSkills": preferred,
        "keywords": extract_keywords(job_description),
        "requiredYears": extract_required_years(job_description),
        "education": extract_education_requirements(job_description),
    }
# ---------------------------------------------------------
# OVERALL SCORING
# ---------------------------------------------------------

def calculate_overall_score(categories: dict) -> float:
    weights = {
        "skills": 0.50,
        "keywords": 0.20,
        "experience": 0.15,
        "education": 0.15,
    }

    weighted_total = 0.0
    active_weight = 0.0

    for category, score in categories.items():
        if score is None:
            continue

        weight = weights[category]

        weighted_total += score * weight
        active_weight += weight

    if active_weight == 0:
        return 0.0

    return round(weighted_total / active_weight, 2)


# ---------------------------------------------------------
# MAIN ANALYSIS
# ---------------------------------------------------------

def _round(value):
    return round(value, 2) if value is not None else None


def analyze_resume(resume_text: str, job_description: str) -> dict:
    resume_text = resume_text or ""
    job_description = job_description or ""

    if len(resume_text.strip()) < 50:
        raise ValueError("Resume text is too short to analyze.")
    if len(job_description.strip()) < 50:
        raise ValueError("Job description is too short to analyze.")

    jd = analyze_jd(job_description)

    skills_score, matched_skills, missing_skills = weighted_skill_score(
        jd["requiredSkills"], jd["preferredSkills"], resume_text
    )
    keywords_score, matched_keywords, missing_keywords = keyword_matching(
        resume_text, jd["keywords"]
    )
    experience_score = calculate_experience_score(resume_text, job_description)
    education_score = calculate_education_score(resume_text, job_description)

    overall = calculate_overall_score({
        "skills": skills_score,
        "keywords": keywords_score,
        "experience": experience_score,
        "education": education_score,
    })

    return {
        "overallScore": overall,
        "skillsScore": _round(skills_score),
        "keywordsScore": _round(keywords_score),
        "experienceScore": _round(experience_score),
        "educationScore": _round(education_score),
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "matchedKeywords": matched_keywords,
        "missingKeywords": missing_keywords,
    }