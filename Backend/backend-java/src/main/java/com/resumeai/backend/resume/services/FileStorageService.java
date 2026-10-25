package com.resumeai.backend.resume.services;

import com.resumeai.backend.resume.config.FileStorageProperties;
import com.resumeai.backend.resume.exception.FileStorageException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageService {

      private final FileStorageProperties properties;

      private Path uploadPath;

      @PostConstruct
      public void init() {
            try {
                  uploadPath = Paths.get(properties.getUploadDir())
                          .toAbsolutePath()
                          .normalize();

                  Files.createDirectories(uploadPath);

            } catch (IOException e) {
                  throw new FileStorageException(
                          "Could not create upload folder: " + e.getMessage()
                  );
            }
      }

      public String storeFile(MultipartFile file) {

            if (file == null || file.isEmpty()) {
                  throw new FileStorageException("File is empty or missing.");
            }

            String originalFilename = file.getOriginalFilename();

            if (originalFilename == null || originalFilename.isBlank()) {
                  throw new FileStorageException("Invalid file name.");
            }

            String original = StringUtils.cleanPath(originalFilename);

            if (original.contains("..")) {
                  throw new FileStorageException("Invalid file path: " + original);
            }

            String extension = "";

            int index = original.lastIndexOf(".");

            if (index > 0) {
                  extension = original.substring(index).toLowerCase();
            }

            String fileName = UUID.randomUUID() + extension;

            try {
                  Path target = uploadPath.resolve(fileName).normalize();

                  if (!target.startsWith(uploadPath)) {
                        throw new FileStorageException("Invalid file path.");
                  }

                  Files.copy(
                          file.getInputStream(),
                          target,
                          StandardCopyOption.REPLACE_EXISTING
                  );

                  return fileName;

            } catch (IOException e) {
                  throw new FileStorageException(
                          "Unable to store file: " + e.getMessage()
                  );
            }
      }

      public Path getFilePath(String fileName) {

            if (fileName == null || fileName.isBlank()) {
                  throw new FileStorageException("Invalid stored file name.");
            }

            Path filePath = uploadPath.resolve(fileName)
                    .normalize();

            if (!filePath.startsWith(uploadPath)) {
                  throw new FileStorageException("Invalid file path.");
            }

            if (!Files.exists(filePath)) {
                  throw new FileStorageException(
                          "Stored file does not exist: " + fileName
                  );
            }

            return filePath;
      }


      public void deleteFile(String fileName) {
            if (fileName == null || fileName.isBlank()) {
                return;
            }

            Path filePath = uploadPath.resolve(fileName).normalize();

            if (!filePath.startsWith(uploadPath)) {
                throw new FileStorageException("Invalid file path.");
            }

            try {
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                throw new FileStorageException(
                        "Unable to delete stored file: " + e.getMessage()
                );
            }
      }

}