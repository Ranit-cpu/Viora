package com.resumeai.backend.resume.dtos;

import java.time.Instant;
import java.util.UUID;

public class ResumeDtos {

      public record UploadResponse(
              UUID resumeId,
              String status,
              String fileName,
              Instant uploadedAt
      ) {
      }

      public record ResumeResponse(
              UUID id,
              String originalFileName,
              String status,
              Long fileSize,
              Instant uploadedAt
      ) {
      }

}