package com.resumeai.backend.job.dtos;

public record JobParsingResult(

        String requiredSkills,

        String preferredSkills,

        String responsibilities,

        String qualifications,

        String experience,

        String education,

        String keywords

) {
}