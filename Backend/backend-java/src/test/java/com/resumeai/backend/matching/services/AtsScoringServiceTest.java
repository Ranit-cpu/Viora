package com.resumeai.backend.matching.services;

import com.resumeai.backend.job.entity.Job;
import com.resumeai.backend.resume.entity.Resume;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AtsScoringServiceTest {

    private AtsScoringService service;
    private Resume resume;
    private Job job;

    @BeforeEach
    void setUp() {
        service = new AtsScoringService();
        resume = mock(Resume.class);
        job = mock(Job.class);

        when(resume.getExtractedText()).thenReturn(
                "Java Spring Boot PostgreSQL Docker AWS " +
                        "Bachelor computer science 2 years experience"
        );

        when(job.getRequiredSkills()).thenReturn("Java, Spring Boot");
        when(job.getPreferredSkills()).thenReturn("Docker");
        when(job.getKeywords()).thenReturn("PostgreSQL, AWS");
        when(job.getExperience()).thenReturn("2 years");
        when(job.getEducation()).thenReturn("Bachelor computer science");
    }

    @Test
    void allMatchingRequirementsShouldScoreHighly() {
        var result = service.calculate(resume, job);

        assertEquals(100.0, result.skillsScore(), 0.01);
        assertEquals(100.0, result.keywordsScore(), 0.01);
        assertEquals(100.0, result.experienceScore(), 0.01);
        assertEquals(100.0, result.educationScore(), 0.01);
        assertEquals(100.0, result.overallScore(), 0.01);
    }

    @Test
    void emptySkillsAndKeywordsShouldNotReceiveFullMarks() {
        when(job.getRequiredSkills()).thenReturn("");
        when(job.getPreferredSkills()).thenReturn("");
        when(job.getKeywords()).thenReturn("");

        var result = service.calculate(resume, job);

        assertEquals(0.0, result.skillsScore(), 0.01);
        assertEquals(0.0, result.keywordsScore(), 0.01);

        // Empty dimensions are excluded from the overall score.
        assertTrue(result.overallScore() > 0.0);
    }

    @Test
    void missingExperienceAndEducationRequirementsShouldNotReceiveFullMarks() {
        when(job.getExperience()).thenReturn(null);
        when(job.getEducation()).thenReturn("");

        var result = service.calculate(resume, job);

        assertEquals(0.0, result.experienceScore(), 0.01);
        assertEquals(0.0, result.educationScore(), 0.01);

        // The overall score uses only the assessable dimensions.
        assertEquals(100.0, result.overallScore(), 0.01);
    }

    @Test
    void missingResumeExperienceShouldReceivePartialScore() {
        when(resume.getExtractedText()).thenReturn(
                "Java Spring Boot PostgreSQL Docker AWS " +
                        "Bachelor computer science"
        );

        var result = service.calculate(resume, job);

        assertEquals(50.0, result.experienceScore(), 0.01);
    }

    @Test
    void missingSkillsShouldBeReported() {
        when(resume.getExtractedText()).thenReturn(
                "Java PostgreSQL AWS Bachelor computer science " +
                        "2 years experience"
        );

        var result = service.calculate(resume, job);

        assertTrue(result.missingSkills().contains("Spring Boot"));
        assertTrue(result.matchedSkills().contains("Java"));
    }

    @Test
    void noAssessableRequirementsShouldReturnZeroOverallScore() {
        when(job.getRequiredSkills()).thenReturn("");
        when(job.getPreferredSkills()).thenReturn("");
        when(job.getKeywords()).thenReturn("");
        when(job.getExperience()).thenReturn("");
        when(job.getEducation()).thenReturn("");

        var result = service.calculate(resume, job);

        assertEquals(0.0, result.overallScore(), 0.01);
    }
}
