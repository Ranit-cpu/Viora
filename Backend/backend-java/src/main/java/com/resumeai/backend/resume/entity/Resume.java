package com.resumeai.backend.resume.entity;

import com.resumeai.backend.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {

      @Id
      @GeneratedValue(strategy = GenerationType.UUID)
      private UUID id;

      // Resume belongs to one user
      @ManyToOne(fetch = FetchType.LAZY)
      @JoinColumn(name = "user_id", nullable = false)
      private User user;

      @Column(nullable = false)
      private String originalFileName;

      @Column(nullable = false, unique = true)
      private String storedFileName;

      @Column(nullable = false)
      private String fileType;

      @Column(nullable = false)
      private Long fileSize;

      @Enumerated(EnumType.STRING)
      @Column(nullable = false)
      private ResumeStatus status;

      @Column(columnDefinition = "TEXT")
      private String extractedText;

      @Builder.Default
      @Column(nullable = false)
      private Instant uploadedAt = Instant.now();
}