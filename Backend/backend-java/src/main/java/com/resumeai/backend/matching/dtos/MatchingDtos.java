package com.resumeai.backend.matching.dtos;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class MatchingDtos {

      public record MatchResponse(
              UUID matchId,
              UUID resumeId,
              UUID jobId,

              Double overallScore,

              ScoreBreakdown scoreBreakdown,

              List<String> matchedSkills,
              List<String> missingSkills,

              List<String> matchedKeywords,
              List<String> missingKeywords,

              Instant createdAt
      ) {
      }

      public record ScoreBreakdown(
              Double skills,
              Double keywords,
              Double experience,
              Double education
      ) {
      }



      public record AiMatchAnalysisResponse(
              Double overallScore,
              Double skillsScore,
              Double keywordsScore,
              Double experienceScore,
              Double educationScore,
              List<String> matchedSkills,
              List<String> missingSkills,
              List<String> matchedKeywords,
              List<String> missingKeywords
      ) {
      }

}