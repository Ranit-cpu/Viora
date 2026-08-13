package com.resumeai.backend.matching.controller;

import com.resumeai.backend.matching.dtos.MatchingDtos;
import com.resumeai.backend.matching.services.ResumeJobMatchingService;
import lombok.RequiredArgsConstructor;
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

              @PathVariable UUID jobId

      ) {

            return matchingService.match(
                    resumeId,
                    jobId
            );
      }


      @GetMapping(
              "/resume/{resumeId}/job/{jobId}"
      )
      public MatchingDtos.MatchResponse getMatch(

              @PathVariable UUID resumeId,

              @PathVariable UUID jobId

      ) {

            return matchingService.getMatch(
                    resumeId,
                    jobId
            );
      }


      @GetMapping(
              "/resume/{resumeId}"
      )
      public List<MatchingDtos.MatchResponse> getResumeMatches(

              @PathVariable UUID resumeId

      ) {

            return matchingService.getResumeMatches(
                    resumeId
            );
      }
}