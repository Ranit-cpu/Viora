package com.resumeai.backend.job.repository;

import com.resumeai.backend.job.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID> {

      List<Job> findByUserId(UUID userId);

}