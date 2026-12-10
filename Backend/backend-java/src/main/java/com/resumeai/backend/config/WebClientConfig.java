package com.resumeai.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;
import io.netty.channel.ChannelOption;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import reactor.netty.http.client.HttpClient;
import java.time.Duration;

@Configuration
public class WebClientConfig {

      @Value("${fastapi.base-url}")
      private String fastApiBaseUrl;

      @Bean
      public WebClient fastApiWebClient() {
            HttpClient httpClient = HttpClient.create()
                    .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 5000)
                    .responseTimeout(Duration.ofSeconds(30));

            return WebClient.builder()
                    .baseUrl(fastApiBaseUrl)
                    .clientConnector(new ReactorClientHttpConnector(httpClient))
                    .build();
      }
}