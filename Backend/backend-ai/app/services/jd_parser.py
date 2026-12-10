from app.services.ats_engine import analyze_jd, extract_section

RESPONSIBILITY_HEADERS = [
    "responsibilities", "responsibility",
    "what you will do", "what you'll do",
]
QUALIFICATION_HEADERS = [
    "required qualifications", "requirements",
    "qualifications", "minimum qualifications",
]


def _to_lines(section: str) -> list[str]:
    return [
        line.strip(" •-*\t")
        for line in section.splitlines()
        if line.strip(" •-*\t")
    ]


def parse_jd(text: str) -> dict:
    jd = analyze_jd(text)
    years = jd["requiredYears"]

    return {
        "requiredSkills": jd["requiredSkills"],
        "preferredSkills": jd["preferredSkills"],
        "responsibilities": _to_lines(extract_section(text, RESPONSIBILITY_HEADERS)),
        "qualifications": _to_lines(extract_section(text, QUALIFICATION_HEADERS)),
        "experience": f"{years:g}+ years" if years is not None else None,
        "education": jd["education"],
        "keywords": jd["keywords"],
    }