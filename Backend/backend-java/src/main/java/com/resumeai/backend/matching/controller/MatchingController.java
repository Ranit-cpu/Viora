
package com.resumeai.backend.matching.controller;

import com.resumeai.backend.matching.dtos.MatchingDtos;
import com.resumeai.backend.matching.services.ResumeJobMatchingService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/matches")
@RequiredArgsConstructor
public class MatchingController {

      private final ResumeJobMatchingService matchingService;

      @PostMapping("/resume/{resumeId}/job/{jobId}")
      public MatchingDtos.MatchResponse matchResumeToJob(
              @PathVariable UUID resumeId,
              @PathVariable UUID jobId,
              Authentication authentication
      ) {
            return matchingService.match(
                    resumeId,
                    jobId,
                    authentication
            );
      }

      @GetMapping("/resume/{resumeId}/job/{jobId}")
      public MatchingDtos.MatchResponse getMatch(
              @PathVariable UUID resumeId,
              @PathVariable UUID jobId,
              Authentication authentication
      ) {
            return matchingService.getMatch(
                    resumeId,
                    jobId,
                    authentication
            );
      }

      @GetMapping("/resume/{resumeId}")
      public List<MatchingDtos.MatchResponse> getResumeMatches(
              @PathVariable UUID resumeId,
              Authentication authentication
      ) {
            return matchingService.getResumeMatches(
                    resumeId,
                    authentication
            );
      }
}
