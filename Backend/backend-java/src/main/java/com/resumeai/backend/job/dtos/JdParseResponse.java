package com.resumeai.backend.job.dtos;

import java.util.List;

public record JdParseResponse(
        List<String> requiredSkills,
        List<String> preferredSkills,
        List<String> responsibilities,
        List<String> qualifications,
        String experience,
        List<String> education,
        List<String> keywords
) {}