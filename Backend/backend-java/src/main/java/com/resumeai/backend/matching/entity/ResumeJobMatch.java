package com.resumeai.backend.matching.entity;

import com.resumeai.backend.resume.entity.Resume;
import com.resumeai.backend.job.entity.Job;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "resume_job_matches",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_resume_job_match",
                        columnNames = {"resume_id", "job_id"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeJobMatch {

      @Id
      @GeneratedValue(strategy = GenerationType.UUID)
      private UUID id;

      @ManyToOne(fetch = FetchType.LAZY, optional = false)
      @JoinColumn(name = "resume_id", nullable = false)
      private Resume resume;

      @ManyToOne(fetch = FetchType.LAZY, optional = false)
      @JoinColumn(name = "job_id", nullable = false)
      private Job job;

      @Column(nullable = false)
      private Double overallScore;

      @Column(nullable = false)
      private Double skillsScore;

      @Column(nullable = false)
      private Double keywordsScore;

      @Column(nullable = false)
      private Double experienceScore;

      @Column(nullable = false)
      private Double educationScore;

      @Column(columnDefinition = "TEXT")
      private String matchedSkills;

      @Column(columnDefinition = "TEXT")
      private String missingSkills;

      @Column(columnDefinition = "TEXT")
      private String matchedKeywords;

      @Column(columnDefinition = "TEXT")
      private String missingKeywords;

      @Column(nullable = false)
      private Instant createdAt;

      @PrePersist
      protected void onCreate() {
            if (createdAt == null) {
                  createdAt = Instant.now();
            }
      }
}