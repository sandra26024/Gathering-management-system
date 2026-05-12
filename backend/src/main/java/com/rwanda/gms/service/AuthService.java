package com.rwanda.gms.service;

import com.rwanda.gms.dto.AuthDto;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.repository.OrganizerUserRepository;
import com.rwanda.gms.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final OrganizerUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Value("${auth.max-failed-attempts}")
    private int maxFailedAttempts;

    public AuthService(OrganizerUserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        OrganizerUser user = OrganizerUser.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(OrganizerUser.Role.ORGANIZER)
                .accountStatus(OrganizerUser.AccountStatus.ACTIVE)
                .build();
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        OrganizerUser user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (user.getAccountStatus() == OrganizerUser.AccountStatus.LOCKED) {
            throw new IllegalStateException("Account is locked. Please contact support.");
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            handleFailedAttempt(user);
            throw new BadCredentialsException("Invalid credentials", e);
        }

        user.setFailedAttempts(0);
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    private void handleFailedAttempt(OrganizerUser user) {
        int attempts = user.getFailedAttempts() + 1;
        user.setFailedAttempts(attempts);
        if (attempts >= maxFailedAttempts) {
            user.setAccountStatus(OrganizerUser.AccountStatus.LOCKED);
        }
        userRepository.save(user);
    }

    private AuthDto.AuthResponse buildAuthResponse(OrganizerUser user) {
        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);
        AuthDto.UserInfo userInfo = new AuthDto.UserInfo(
                user.getOrganizerId().toString(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
        return new AuthDto.AuthResponse(accessToken, refreshToken, userInfo);
    }
}
