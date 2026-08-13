package com.resumeai.backend.resume.services;

import com.resumeai.backend.auth.entity.User;
import com.resumeai.backend.resume.dtos.ResumeDtos;
import com.resumeai.backend.resume.entity.Resume;
import com.resumeai.backend.resume.entity.ResumeStatus;
import com.resumeai.backend.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ResumeService {

      private final ResumeRepository repository;

      private final FileStorageService storageService;

      private final PdfTextExtractionService pdfTextExtractionService;

      public ResumeDtos.UploadResponse uploadResume(
              MultipartFile file,
              Authentication authentication
      ) {

            User user = (User) authentication.getPrincipal();

            String stored = storageService.storeFile(file);

            Resume resume = Resume.builder()
                    .user(user)
                    .originalFileName(file.getOriginalFilename())
                    .storedFileName(stored)
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .status(ResumeStatus.PARSING)
                    .build();

            repository.save(resume);

            try {

                  var filePath = storageService.getFilePath(stored);

                  String extractedText =
                          pdfTextExtractionService.extractText(filePath);

                  resume.setExtractedText(extractedText);
                  resume.setStatus(ResumeStatus.PARSED);

                  repository.save(resume);

            } catch (Exception e) {

                  resume.setStatus(ResumeStatus.FAILED);

                  repository.save(resume);

                  throw e;
            }

            return new ResumeDtos.UploadResponse(
                    resume.getId(),
                    resume.getStatus().name(),
                    resume.getOriginalFileName(),
                    resume.getUploadedAt()
            );
      }
}