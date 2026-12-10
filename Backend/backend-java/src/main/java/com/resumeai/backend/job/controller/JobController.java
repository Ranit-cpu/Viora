package com.resumeai.backend.job.controller;

import com.resumeai.backend.job.dtos.JobDtos;
import com.resumeai.backend.job.services.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
public class JobController {

      private final JobService jobService;


      @PostMapping
      public JobDtos.JobResponse createJob(
              @RequestBody JobDtos.CreateJobRequest request,
              Authentication authentication
      ) {

            return jobService.createJob(
                    request,
                    authentication
            );
      }


      @GetMapping
      public List<JobDtos.JobResponse> getJobs(
              Authentication authentication
      ) {

            return jobService.getJobs(authentication);
      }


      @GetMapping("/{id}")
      public JobDtos.JobDetailResponse getJob(
              @PathVariable UUID id,
              Authentication authentication
      ) {

            return jobService.getJob(
                    id,
                    authentication
            );
      }


      @PostMapping("/{id}/parse")
      public ResponseEntity<JobDtos.JobResponse> parseJob(
              @PathVariable UUID id,
              Authentication authentication) {
            return ResponseEntity.ok(jobService.parseJob(id, authentication));
      }
}