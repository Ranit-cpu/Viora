package com.resumeai.backend.job.services;

import com.resumeai.backend.auth.entity.User;
import com.resumeai.backend.job.dtos.JobDtos;
import com.resumeai.backend.job.dtos.JdParseResponse;
import com.resumeai.backend.job.entity.Job;
import com.resumeai.backend.job.entity.JobStatus;
import com.resumeai.backend.job.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobService {

      private final JobRepository jobRepository;

      private final JobParserService jobParserService;

      private final FastApiJdClient fastApiJdClient;


      public JobDtos.JobResponse createJob(
              JobDtos.CreateJobRequest request,
              Authentication authentication
      ) {

            User user = (User) authentication.getPrincipal();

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


      public List<JobDtos.JobResponse> getJobs(
              Authentication authentication
      ) {

            User user = (User) authentication.getPrincipal();

            return jobRepository.findByUserId(user.getId())
                    .stream()
                    .map(this::toResponse)
                    .toList();
      }


      public JobDtos.JobDetailResponse getJob(
              UUID id,
              Authentication authentication
      ) {

            User user = (User) authentication.getPrincipal();

            Job job = jobRepository.findById(id)
                    .orElseThrow(() ->
                            new RuntimeException("Job not found")
                    );


            if (!job.getUser().getId().equals(user.getId())) {

                  throw new RuntimeException(
                          "You do not have access to this job"
                  );
            }


            return toDetailResponse(job);
      }


      public JobDtos.JobResponse parseJob(UUID jobId) {

            Job job = jobRepository.findById(jobId)
                    .orElseThrow(() ->
                            new RuntimeException("Job not found")
                    );

            job.setStatus(JobStatus.PARSING);
            jobRepository.save(job);

            try {

                  JdParseResponse parsed =
                          fastApiJdClient.parse(job.getDescription());

                  job.setRequiredSkills(
                          String.join(", ", parsed.requiredSkills())
                  );

                  job.setPreferredSkills(
                          parsed.preferredSkills()
                  );

                  job.setResponsibilities(
                          parsed.responsibilities()
                  );

                  job.setQualifications(
                          parsed.qualifications()
                  );

                  job.setExperience(
                          parsed.experience()
                  );

                  job.setEducation(
                          String.join(", ", parsed.education())
                  );

                  job.setKeywords(
                          String.join(", ", parsed.keywords())
                  );

                  job.setStatus(JobStatus.PARSED);

                  jobRepository.save(job);

                  return toResponse(job);

            } catch (Exception e) {

                  job.setStatus(JobStatus.FAILED);
                  jobRepository.save(job);

                  throw new RuntimeException(
                          "JD parsing failed: " + e.getMessage(),
                          e
                  );
            }
      }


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