package com.resumeai.backend.job.entity;

import com.resumeai.backend.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {

      @Id
      @GeneratedValue(strategy = GenerationType.UUID)
      private UUID id;

      @ManyToOne(fetch = FetchType.LAZY)
      @JoinColumn(name = "user_id", nullable = false)
      private User user;

      @Column(nullable = false)
      private String title;

      @Column(nullable = false, columnDefinition = "TEXT")
      private String description;

      @Column(columnDefinition = "TEXT")
      private String company;

      @Enumerated(EnumType.STRING)
      @Column(nullable = false)
      @Builder.Default
      private JobStatus status = JobStatus.CREATED;

      /*
       * Parsed JD information
       */

      @Column(columnDefinition = "TEXT")
      private String requiredSkills;

      @Column(columnDefinition = "TEXT")
      private String preferredSkills;

      @Column(columnDefinition = "TEXT")
      private String responsibilities;

      @Column(columnDefinition = "TEXT")
      private String qualifications;

      @Column(columnDefinition = "TEXT")
      private String experience;

      @Column(columnDefinition = "TEXT")
      private String education;

      @Column(columnDefinition = "TEXT")
      private String keywords;

      @Builder.Default
      @Column(nullable = false)
      private Instant createdAt = Instant.now();

      @Builder.Default
      @Column(nullable = false)
      private Instant updatedAt = Instant.now();
}