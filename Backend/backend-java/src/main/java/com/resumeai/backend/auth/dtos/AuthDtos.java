package com.resumeai.backend.auth.dtos;

import jakarta.validation.constraints.*;

public class AuthDtos {

    public record RegisterRequest(
            @Email(message = "Invalid email format")
            @NotBlank String email,

            @NotBlank
            @Size(min = 8, message = "Password must be at least 8 characters")
            String password,

            String fullName
    ) {}

    public record LoginRequest(
            @NotBlank String email,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            String email,
            String fullName
    ) {}
}
