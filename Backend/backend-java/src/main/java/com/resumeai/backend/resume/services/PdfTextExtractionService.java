package com.resumeai.backend.resume.services;

import com.resumeai.backend.resume.exception.FileStorageException;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
@RequiredArgsConstructor
public class PdfTextExtractionService {

      public String extractText(Path pdfPath) {

            if (pdfPath == null || !Files.exists(pdfPath)) {
                  throw new FileStorageException("PDF file not found.");
            }

            try (PDDocument document = Loader.loadPDF(pdfPath.toFile())) {

                  PDFTextStripper stripper = new PDFTextStripper();

                  String text = stripper.getText(document);

                  if (text == null || text.isBlank()) {
                        throw new FileStorageException(
                                "Could not extract text from PDF."
                        );
                  }

                  return text.trim();

            } catch (IOException e) {

                  throw new FileStorageException(
                          "Unable to extract text from PDF: " + e.getMessage()
                  );
            }
      }
}