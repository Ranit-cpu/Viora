package com.resumeai.backend.job.dtos;

import java.util.List;

public record JdParseResponse(
        List<String> requiredSkills,
        String preferredSkills,
        String responsibilities,
        String qualifications,
        String experience,
        List<String> education,
        List<String> keywords
) {
}