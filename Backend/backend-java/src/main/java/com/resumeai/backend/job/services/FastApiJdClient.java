package com.resumeai.backend.job.services;

import com.resumeai.backend.job.dtos.JdParseResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class FastApiJdClient {

      private final WebClient fastApiWebClient;

      @Value("${fastapi.service-secret}")
      private String serviceSecret;

      public JdParseResponse parse(String text) {
            return fastApiWebClient
                    .post()
                    .uri("/api/v1/jd/parse")
                    .header("X-Service-Secret", serviceSecret)
                    .bodyValue(Map.of("text", text))
                    .retrieve()
                    .bodyToMono(JdParseResponse.class)
                    .block();
      }
}