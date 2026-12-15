
package com.kattensvaern.controller;

import com.kattensvaern.service.BrowseCatsService;
import com.kattensvaern.service.ProfileService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.Map;

@RestController
public class AuthController {
    private final ProfileService profileService;

    public AuthController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/api/auth/status")
    public Map<String, Object> getAuthStatus() {

        Authentication auth =
                SecurityContextHolder.getContext().getAuthentication();

        boolean loggedIn = auth != null
                && auth.isAuthenticated()
                && !auth.getName().equals("anonymousUser");

        boolean admin = loggedIn && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        return Map.of(
                "loggedIn", loggedIn,
                "admin", admin
        );
    }



    @PostMapping("/signup")
    public ResponseEntity<?> signup(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String phoneNumber,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate birthday,
            @RequestParam String address,
            @RequestParam String password,
            @RequestParam String confirmPassword
    ) {
        System.out.println("SIGNUP REQUEST RECEIVED: " + email);

        if (!password.equals(confirmPassword)) {
            return ResponseEntity.badRequest().body("Passwords do not match");
        }

        if (profileService.existsByEmail(email)) {
            return ResponseEntity.badRequest().body("Email is already registered");
        }

        try {
            System.out.println("Creating user: " + email);

            profileService.registerUser(
                    name,
                    email,
                    phoneNumber,
                    birthday,
                    address,
                    password
            );

            System.out.println("USER CREATED SUCCESSFULLY: " + email);

            return ResponseEntity.ok("Signup successful");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body("Signup failed: " + e.getMessage());
        }
    }
}
