package com.resumeai.backend.auth.services;

import com.resumeai.backend.common.ApiResponse;
import com.resumeai.backend.auth.dtos.AuthDtos;
import com.resumeai.backend.auth.entity.User;
import com.resumeai.backend.utils.JwtUtil;
import com.resumeai.backend.auth.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;

    public ApiResponse<AuthDtos.AuthResponse> register(AuthDtos.RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ApiResponse.error("Email already registered", "EMAIL_TAKEN");
        }

        User user = User.builder()
                .email(req.email())
                .password(passwordEncoder.encode(req.password()))
                .fullname(req.fullName())
                .build();

        userRepository.save(user);
        String token = jwtUtil.generateAccessToken(user);

        return ApiResponse.ok(
                new AuthDtos.AuthResponse(token, "Bearer", user.getEmail(), user.getFullname()),
                "Registration successful"
        );
    }

    public ApiResponse<AuthDtos.AuthResponse> login(AuthDtos.LoginRequest req) {
        // throws BadCredentialsException automatically if wrong password
        authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.password())
        );

        User user = userRepository.findByEmail(req.email()).orElseThrow();
        String token = jwtUtil.generateAccessToken(user);

        return ApiResponse.ok(
                new AuthDtos.AuthResponse(token, "Bearer", user.getEmail(), user.getFullname())
        );
    }
}
