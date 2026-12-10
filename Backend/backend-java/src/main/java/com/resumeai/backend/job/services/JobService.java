package com.resumeai.backend.job.services;

import com.resumeai.backend.auth.entity.User;
import com.resumeai.backend.job.dtos.JobDtos;
import com.resumeai.backend.job.dtos.JdParseResponse;
import com.resumeai.backend.job.entity.Job;
import com.resumeai.backend.job.entity.JobStatus;
import com.resumeai.backend.job.repository.JobRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobService {

      private final JobRepository jobRepository;
      private final FastApiJdClient fastApiJdClient;

      /*
       * Get the authenticated User entity safely.
       */
      private User getAuthenticatedUser(Authentication authentication) {

            if (authentication == null) {
                  authentication = SecurityContextHolder
                          .getContext()
                          .getAuthentication();
            }

            if (authentication == null
                    || !authentication.isAuthenticated()
                    || !(authentication.getPrincipal() instanceof User user)) {

                  throw new ResponseStatusException(
                          HttpStatus.UNAUTHORIZED,
                          "Authentication required. Please log in again."
                  );
            }

            return user;
      }

      /*
       * Create a new job.
       */
      public JobDtos.JobResponse createJob(
              JobDtos.CreateJobRequest request,
              Authentication authentication
      ) {

            User user = getAuthenticatedUser(authentication);

            Job job = Job.builder()
                    .user(user)
                    .title(request.title())
                    .company(request.company())
                    .description(request.description())
                    .status(JobStatus.CREATED)
                    .build();

            jobRepository.save(job);

            return toResponse(job);
      }

      /*
       * Get all jobs belonging to the authenticated user.
       */
      public List<JobDtos.JobResponse> getJobs(
              Authentication authentication
      ) {

            User user = getAuthenticatedUser(authentication);

            return jobRepository.findByUserId(user.getId())
                    .stream()
                    .map(this::toResponse)
                    .toList();
      }

      /*
       * Get one job belonging to the authenticated user.
       */
      public JobDtos.JobDetailResponse getJob(
              UUID id,
              Authentication authentication
      ) {

            User user = getAuthenticatedUser(authentication);

            Job job = findOwnedJob(id, user);

            return toDetailResponse(job);
      }

      /*
       * Parse a job description using the FastAPI service.
       */
      public JobDtos.JobResponse parseJob(
              UUID jobId,
              Authentication authentication
      ) {

            User user = getAuthenticatedUser(authentication);

            Job job = findOwnedJob(jobId, user);

            if (job.getDescription() == null || job.getDescription().isBlank()) {
                  throw new ResponseStatusException(
                          HttpStatus.UNPROCESSABLE_ENTITY,
                          "Job description is empty."
                  );
            }

            updateStatus(job, JobStatus.PARSING);

            try {

                  JdParseResponse parsed =
                          fastApiJdClient.parse(job.getDescription());

                  if (parsed == null) {
                        throw new IllegalStateException("Empty response from JD parser");
                  }

                  job.setRequiredSkills(joinComma(parsed.requiredSkills()));
                  job.setPreferredSkills(joinComma(parsed.preferredSkills()));

                  // These are sentences that may contain commas,
                  // so store them one per line instead.
                  job.setResponsibilities(joinLines(parsed.responsibilities()));
                  job.setQualifications(joinLines(parsed.qualifications()));

                  job.setExperience(parsed.experience());
                  job.setEducation(joinComma(parsed.education()));
                  job.setKeywords(joinComma(parsed.keywords()));

                  updateStatus(job, JobStatus.PARSED);

                  return toResponse(job);

            } catch (WebClientResponseException e) {

                  log.error(
                          "FastAPI JD parse failed for job {}: {} {}",
                          jobId,
                          e.getStatusCode(),
                          e.getResponseBodyAsString()
                  );

                  updateStatus(job, JobStatus.FAILED);

                  throw new ResponseStatusException(
                          HttpStatus.BAD_GATEWAY,
                          "Job description parsing failed.",
                          e
                  );

            } catch (Exception e) {

                  log.error("JD parse failed for job {}", jobId, e);

                  updateStatus(job, JobStatus.FAILED);

                  throw new ResponseStatusException(
                          HttpStatus.BAD_GATEWAY,
                          "Job description parsing failed.",
                          e
                  );
            }
      }

      /*
       * Load a job and verify that it belongs to the logged-in user.
       */
      private Job findOwnedJob(UUID id, User user) {

            Job job = jobRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Job not found"
                    ));

            if (job.getUser() == null
                    || !job.getUser().getId().equals(user.getId())) {

                  throw new ResponseStatusException(
                          HttpStatus.FORBIDDEN,
                          "You do not have access to this job."
                  );
            }

            return job;
      }

      private void updateStatus(Job job, JobStatus status) {
            job.setStatus(status);
            job.setUpdatedAt(Instant.now());
            jobRepository.save(job);
      }

      private String joinComma(List<String> values) {
            if (values == null || values.isEmpty()) {
                  return "";
            }
            return String.join(", ", values);
      }

      private String joinLines(List<String> values) {
            if (values == null || values.isEmpty()) {
                  return "";
            }
            return String.join("\n", values);
      }

      /*
       * Convert Job entity into JobResponse.
       */
      private JobDtos.JobResponse toResponse(Job job) {

            return new JobDtos.JobResponse(
                    job.getId(),
                    job.getTitle(),
                    job.getCompany(),
                    job.getDescription(),
                    job.getStatus().name(),
                    job.getCreatedAt(),
                    job.getUpdatedAt()
            );
      }

      /*
       * Convert Job entity into JobDetailResponse.
       */
      private JobDtos.JobDetailResponse toDetailResponse(Job job) {

            return new JobDtos.JobDetailResponse(
                    job.getId(),
                    job.getTitle(),
                    job.getCompany(),
                    job.getDescription(),
                    job.getStatus().name(),
                    job.getRequiredSkills(),
                    job.getPreferredSkills(),
                    job.getResponsibilities(),
                    job.getQualifications(),
                    job.getExperience(),
                    job.getEducation(),
                    job.getKeywords(),
                    job.getCreatedAt(),
                    job.getUpdatedAt()
            );
      }
}