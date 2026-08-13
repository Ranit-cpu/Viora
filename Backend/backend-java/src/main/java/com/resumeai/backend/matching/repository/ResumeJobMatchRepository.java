package com.resumeai.backend.matching.repository;

import com.resumeai.backend.matching.entity.ResumeJobMatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ResumeJobMatchRepository
        extends JpaRepository<ResumeJobMatch, UUID> {

      Optional<ResumeJobMatch> findByResumeIdAndJobId(
              UUID resumeId,
              UUID jobId
      );

      List<ResumeJobMatch> findByResumeId(UUID resumeId);

      List<ResumeJobMatch> findByJobId(UUID jobId);
}