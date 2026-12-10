
package com.resumeai.backend.matching.services;

import com.resumeai.backend.matching.dtos.MatchingDtos;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class FastApiMatchingClient {

      private final WebClient fastApiWebClient;

      @Value("${fastapi.service-secret}")
      private String serviceSecret;

      public MatchingDtos.AiMatchAnalysisResponse analyze(
              String resumeText,
              String jobDescription
      ) {
            return fastApiWebClient
                    .post()
                    .uri("/api/v1/matching/analyze")
                    .bodyValue(Map.of(
                            "resumeText", resumeText,
                            "jobDescription", jobDescription
                    ))
                    .header("X-Service-Secret", serviceSecret)
                    .retrieve()
                    .bodyToMono(
                            MatchingDtos.AiMatchAnalysisResponse.class
                    )
                    .block();
      }
}
