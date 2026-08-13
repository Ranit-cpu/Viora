package com.resumeai.backend.job.dtos;

import java.time.Instant;
import java.util.UUID;

public class JobDtos {

      public record CreateJobRequest(

              String title,

              String company,

              String description

      ) {
      }


      public record JobResponse(

              UUID id,

              String title,

              String company,

              String description,

              String status,

              Instant createdAt,

              Instant updatedAt

      ) {
      }


      public record JobDetailResponse(

              UUID id,

              String title,

              String company,

              String description,

              String status,

              String requiredSkills,

              String preferredSkills,

              String responsibilities,

              String qualifications,

              String experience,

              String education,

              String keywords,

              Instant createdAt,

              Instant updatedAt

      ) {
      }


      public record JobParseResponse(

              UUID jobId,

              String status,

              String requiredSkills,

              String preferredSkills,

              String responsibilities,

              String qualifications,

              String experience,

              String education,

              String keywords

      ) {
      }
}