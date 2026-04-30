package com.resumeai.backend.utils;

import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;

@Component
public class JwtUtil {

     private final SecretKey key;

     private final long accessExpiryMs;

     public JwtUtil(
             @Value("${jwt.secret}") String secret,
             @Value("${jwt.access-token-expiry-ms}") long accessExpiryMs){

           this.key = Keys.hmacShaKeyFor(secret.getBytes());
           this.accessExpiryMs = accessExpiryMs;
     }


}
