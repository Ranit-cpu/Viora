package com.resumeai.backend.resume.dtos;

import com.resumeai.backend.resume.entity.ResumeStatus;

import java.time.Instant;
import java.util.UUID;

public record ResumeUploadResponse(
        UUID id,
        String originalFileName,
        String fileType,
        Long fileSize,
        ResumeStatus status,
        Instant uploadedAt
) {
}