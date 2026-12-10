package com.resumeai.backend.resume.controller;

import com.resumeai.backend.resume.dtos.ResumeDtos;
import com.resumeai.backend.resume.services.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/resume")
@RequiredArgsConstructor
public class ResumeController {

      private final ResumeService resumeService;

      @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
      public ResumeDtos.UploadResponse upload(
              @RequestPart("file") MultipartFile file,
              Authentication authentication
      ) {

            if (file.isEmpty()) {
                  throw new IllegalArgumentException("Resume file cannot be empty.");
            }

            String contentType = file.getContentType();

            if (!MediaType.APPLICATION_PDF_VALUE.equals(contentType)) {
                  throw new IllegalArgumentException(
                          "Only PDF resume files are supported."
                  );
            }

            return resumeService.uploadResume(
                    file,
                    authentication
            );
      }

      @GetMapping("/current")
      public ResponseEntity<ResumeDtos.UploadResponse> current(Authentication authentication) {
            return resumeService.getCurrentResume(authentication)
                    .map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.noContent().build());
      }
}