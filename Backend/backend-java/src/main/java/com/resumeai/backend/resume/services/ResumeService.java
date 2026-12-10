
package com.resumeai.backend.resume.services;

import com.resumeai.backend.auth.entity.User;
import com.resumeai.backend.matching.repository.ResumeJobMatchRepository;
import com.resumeai.backend.resume.dtos.ResumeDtos;
import com.resumeai.backend.resume.entity.Resume;
import com.resumeai.backend.resume.entity.ResumeStatus;
import com.resumeai.backend.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final ResumeRepository repository;
    private final ResumeJobMatchRepository matchRepository;
    private final FileStorageService storageService;
    private final PdfTextExtractionService pdfTextExtractionService;

    @Transactional
    public ResumeDtos.UploadResponse uploadResume(
            MultipartFile file,
            Authentication authentication
    ) {
        if (authentication == null
                || !(authentication.getPrincipal() instanceof User user)) {
            throw new IllegalArgumentException(
                    "Authenticated user not found."
            );
        }

        String storedFileName = storageService.storeFile(file);

        // Parse the new resume before modifying the existing resume.
        String extractedText;

        try {
            Path filePath = storageService.getFilePath(storedFileName);
            extractedText =
                    pdfTextExtractionService.extractText(filePath);

            if (extractedText == null || extractedText.isBlank()) {
                throw new IllegalArgumentException(
                        "No readable text was found in the PDF."
                );
            }
        } catch (Exception e) {
            try {
                storageService.deleteFile(storedFileName);
            } catch (RuntimeException cleanupError) {
                log.error(
                        "Could not clean up failed upload: {}",
                        storedFileName,
                        cleanupError
                );
            }

            throw new IllegalArgumentException(
                    "Resume parsing failed. Your existing resume was not changed.",
                    e
            );
        }

        try {
            Resume newResume = Resume.builder()
                    .user(user)
                    .originalFileName(file.getOriginalFilename())
                    .storedFileName(storedFileName)
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .extractedText(extractedText)
                    .status(ResumeStatus.PARSED)
                    .build();

            newResume = repository.saveAndFlush(newResume);

            UUID newResumeId = newResume.getId();

            List<Resume> oldResumes =
                    repository.findByUserIdOrderByUploadedAtDesc(
                                    user.getId()
                            ).stream()
                            .filter(resume ->
                                    !resume.getId().equals(newResumeId))
                            .toList();

            List<String> oldFileNames = oldResumes.stream()
                    .map(Resume::getStoredFileName)
                    .toList();

            // Remove dependent match rows before deleting old resumes.
            for (Resume oldResume : oldResumes) {
                matchRepository.deleteByResumeId(oldResume.getId());
            }

            repository.deleteAll(oldResumes);
            repository.flush();

            // Filesystem cleanup must wait until the DB transaction commits.
            if (!oldFileNames.isEmpty()) {
                TransactionSynchronizationManager
                        .registerSynchronization(
                                new TransactionSynchronization() {
                                    @Override
                                    public void afterCommit() {
                                        for (String oldFileName
                                                : oldFileNames) {
                                            try {
                                                storageService.deleteFile(
                                                        oldFileName
                                                );
                                            } catch (RuntimeException e) {
                                                log.error(
                                                        "Resume record was replaced, "
                                                                + "but old file cleanup failed: {}",
                                                        oldFileName,
                                                        e
                                                );
                                            }
                                        }
                                    }
                                }
                        );
            }

            return new ResumeDtos.UploadResponse(
                    newResume.getId(),
                    newResume.getStatus().name(),
                    newResume.getOriginalFileName(),
                    newResume.getUploadedAt()
            );

        } catch (RuntimeException e) {
            // If database work fails, leave old files untouched and
            // remove the newly uploaded file where possible.
            try {
                storageService.deleteFile(storedFileName);
            } catch (RuntimeException cleanupError) {
                log.error(
                        "Could not clean up new upload after failure: {}",
                        storedFileName,
                        cleanupError
                );
            }

            throw e;
        }
    }

    @Transactional(readOnly = true)
    public Optional<ResumeDtos.UploadResponse> getCurrentResume(Authentication authentication) {
        if (authentication == null
                || !(authentication.getPrincipal() instanceof User user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }

        return repository.findByUserIdOrderByUploadedAtDesc(user.getId())
                .stream()
                .findFirst()
                .map(r -> new ResumeDtos.UploadResponse(
                        r.getId(),
                        r.getStatus().name(),
                        r.getOriginalFileName(),
                        r.getUploadedAt()
                ));
    }
}
