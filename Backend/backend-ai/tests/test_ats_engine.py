
from app.services.ats_engine import (
    contains_phrase,
    extract_skills,
    extract_keywords,
    calculate_experience_score,
    calculate_education_score,
    analyze_resume,
)


def test_java_does_not_match_javascript():
    assert contains_phrase("I use JavaScript", "java") is False


def test_skill_aliases():
    skills = extract_skills(
        "Built APIs using Java, Spring Boot, PostgreSQL and Docker."
    )

    assert "java" in skills
    assert "spring boot" in skills
    assert "postgresql" in skills
    assert "docker" in skills


def test_experience_missing_is_not_assumed_to_be_half():
    score = calculate_experience_score(
        "Recent graduate with Java and Spring Boot projects.",
        "Required: 3+ years of experience."
    )

    assert score == 0.0


def test_experience_not_required_is_not_assessed():
    score = calculate_experience_score(
        "Java developer with project experience.",
        "We are looking for a Java developer."
    )

    assert score is None


def test_education_is_not_scored_when_not_specified():
    score = calculate_education_score(
        "B.Tech in Computer Science",
        "Looking for a Java developer."
    )

    assert score is None


def test_keyword_extractor_avoids_generic_words():
    keywords = extract_keywords(
        """
        We are looking for a software engineer.
        You will develop backend applications using
        distributed systems, payment processing,
        cloud infrastructure and API security.
        You should demonstrate good communication
        and work effectively with the team.
        """
    )

    assert "what" not in keywords
    assert "new" not in keywords
    assert "best" not in keywords
    assert "such" not in keywords
    assert "while" not in keywords


def test_full_analysis_returns_expected_contract():
    resume = """
    B.Tech in Computer Science.
    Developed backend applications using Java,
    Spring Boot, REST APIs, PostgreSQL and Docker.
    """

    jd = """
    Software Engineer

    Required Skills:
    Java, Spring Boot, PostgreSQL, Docker, Kubernetes.

    Qualifications:
    Bachelor's degree in Computer Science.

    Experience:
    2+ years of experience.
    """

    result = analyze_resume(resume, jd)

    assert 0 <= result["overallScore"] <= 100
    assert "java" in result["matchedSkills"]
    assert "kubernetes" in result["missingSkills"]
    assert result["skillsScore"] >= 0
    assert isinstance(result["matchedKeywords"], list)

from app.services.ats_engine import (
    analyze_jd, extract_required_years, extract_candidate_years, keyword_matching,
)


def test_required_years_ignores_unrelated_numbers():
    assert extract_required_years("Founded 20 years ago. Experience: 2 yrs") == 2.0


def test_candidate_years_from_date_ranges_ignores_education():
    resume = (
        "Experience\nIntern, Acme Jan 2024 - Jun 2024\n"
        "Education\nB.Tech 2020 - 2024\n"
    )
    assert extract_candidate_years(resume) == 0.4


def test_skill_in_both_sections_stays_required():
    jd = (
        "Required Skills:\nJava, Docker\n"
        "Preferred Skills: Docker, Kubernetes\n"
    )
    result = analyze_jd(jd)
    assert "docker" in result["requiredSkills"]
    assert result["preferredSkills"] == ["kubernetes"]


def test_keyword_lemma_match():
    score, matched, _ = keyword_matching(
        "Built payment processing pipelines on cloud infrastructure.",
        ["payment process", "cloud infrastructure"],
    )
    assert score == 100.0
    assert len(matched) == 2