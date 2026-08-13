package com.resumeai.backend.auth.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.Instant;
import java.util.*;

@Entity
@Table(name= "users")
@Getter @Setter @Builder @AllArgsConstructor @NoArgsConstructor
public class User implements UserDetails{

      @Id
      @GeneratedValue(strategy = GenerationType.UUID)
      private UUID id;

      @Column(unique = true, nullable = false)
      private String email;

      @Column(nullable = false)
      private String password;

      private String fullname;

      @Builder.Default
      @Column(nullable = false)
      private Instant createdAt = Instant.now();

      @Override
      public Collection<? extends GrantedAuthority> getAuthorities(){ return List.of();}

      @Override
      public String getUsername() {return email; }

      @Override
      public boolean isAccountNonExpired() { return true; }

      @Override
      public boolean isAccountNonLocked() { return true; }

      @Override
      public boolean isCredentialsNonExpired() { return true; }

      @Override
      public boolean isEnabled() { return true; }
}
