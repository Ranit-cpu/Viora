package com.resumeai.backend.matching.services;

import com.resumeai.backend.job.entity.Job;
import com.resumeai.backend.job.repository.JobRepository;
import com.resumeai.backend.matching.dtos.MatchingDtos;
import com.resumeai.backend.matching.entity.ResumeJobMatch;
import com.resumeai.backend.matching.repository.ResumeJobMatchRepository;
import com.resumeai.backend.resume.entity.Resume;
import com.resumeai.backend.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeJobMatchingService {

      private final ResumeRepository resumeRepository;
      private final JobRepository jobRepository;
      private final ResumeJobMatchRepository matchRepository;
      private final AtsScoringService atsScoringService;


      @Transactional
      public MatchingDtos.MatchResponse match(
              UUID resumeId,
              UUID jobId
      ) {

            Resume resume =
                    resumeRepository.findById(resumeId)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Resume not found: " + resumeId
                                    )
                            );


            Job job =
                    jobRepository.findById(jobId)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Job not found: " + jobId
                                    )
                            );


            if (resume.getExtractedText() == null ||
                    resume.getExtractedText().isBlank()) {

                  throw new IllegalStateException(
                          "Resume has no extracted text."
                  );
            }


            AtsScoringService.AtsResult result =
                    atsScoringService.calculate(
                            resume,
                            job
                    );


            ResumeJobMatch match =
                    matchRepository
                            .findByResumeIdAndJobId(
                                    resumeId,
                                    jobId
                            )
                            .orElseGet(
                                    () -> ResumeJobMatch.builder()
                                            .resume(resume)
                                            .job(job)
                                            .build()
                            );


            match.setOverallScore(
                    result.overallScore()
            );

            match.setSkillsScore(
                    result.skillsScore()
            );

            match.setKeywordsScore(
                    result.keywordsScore()
            );

            match.setExperienceScore(
                    result.experienceScore()
            );

            match.setEducationScore(
                    result.educationScore()
            );

            match.setMatchedSkills(
                    String.join(
                            ", ",
                            result.matchedSkills()
                    )
            );

            match.setMissingSkills(
                    String.join(
                            ", ",
                            result.missingSkills()
                    )
            );

            match.setMatchedKeywords(
                    String.join(
                            ", ",
                            result.matchedKeywords()
                    )
            );

            match.setMissingKeywords(
                    String.join(
                            ", ",
                            result.missingKeywords()
                    )
            );


            ResumeJobMatch saved =
                    matchRepository.save(match);


            return toResponse(saved);
      }


      @Transactional(readOnly = true)
      public MatchingDtos.MatchResponse getMatch(
              UUID resumeId,
              UUID jobId
      ) {

            ResumeJobMatch match =
                    matchRepository
                            .findByResumeIdAndJobId(
                                    resumeId,
                                    jobId
                            )
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Match not found."
                                    )
                            );

            return toResponse(match);
      }


      @Transactional(readOnly = true)
      public List<MatchingDtos.MatchResponse> getResumeMatches(
              UUID resumeId
      ) {

            return matchRepository
                    .findByResumeId(resumeId)
                    .stream()
                    .map(this::toResponse)
                    .toList();
      }


      private MatchingDtos.MatchResponse toResponse(
              ResumeJobMatch match
      ) {

            return new MatchingDtos.MatchResponse(

                    match.getId(),

                    match.getResume().getId(),

                    match.getJob().getId(),

                    match.getOverallScore(),

                    new MatchingDtos.ScoreBreakdown(

                            match.getSkillsScore(),

                            match.getKeywordsScore(),

                            match.getExperienceScore(),

                            match.getEducationScore()
                    ),

                    split(match.getMatchedSkills()),

                    split(match.getMissingSkills()),

                    split(match.getMatchedKeywords()),

                    split(match.getMissingKeywords()),

                    match.getCreatedAt()
            );
      }


      private List<String> split(String value) {

            if (value == null ||
                    value.isBlank()) {

                  return List.of();
            }

            return List.of(
                    value.split("\\s*,\\s*")
            );
      }
}