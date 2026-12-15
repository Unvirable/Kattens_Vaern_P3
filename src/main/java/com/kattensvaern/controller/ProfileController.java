
package com.kattensvaern.controller;

import com.kattensvaern.database.models.UserProfile;
import com.kattensvaern.service.ProfileService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
public class ProfileController {

    private final ProfileService profileService;

    private record UserRequest(String name, String email, String phoneNumber,
                               LocalDate birthday, String address, String password){}

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/api/profile")
    public UserProfile getProfile(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Du skal være logget ind"
            );
        }

        String email = authentication.getName();

        UserProfile profile = profileService.getProfileByEmail(email);

        if (profile == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Profilen blev ikke fundet"
            );
        }

        return profile;
    }

    // Admin only (see SecurityConfig)
    @GetMapping("/api/admin/users")
    public List<UserProfile> getAllUsers() {
        return profileService.getAllUsers();
    }

    @GetMapping("/api/admin/users/{id}")
    public UserProfile findUserById(@PathVariable int id) {
        return profileService.findUserById(id);
    }

    @PostMapping("/api/admin/users")
    public ResponseEntity<String> createUser(@RequestBody UserRequest request) {

        profileService.adminCreateUser(
                request.name(),
                request.email(),
                request.phoneNumber(),
                request.birthday(),
                request.address(),
                request.password()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body("Brugeren er oprettet");
    }

    // Admin can only change name, e-mail, phone number, birthday and address
    @PutMapping("/api/admin/users/{id}")
    public ResponseEntity<String> updateUser(
            @PathVariable int id,
            @RequestBody UserRequest request) {

        profileService.adminUpdateUser(
                id,
                request.name(),
                request.email(),
                request.phoneNumber(),
                request.birthday(),
                request.address()
        );

        return ResponseEntity.ok("Brugeren er opdateret");
    }

    @DeleteMapping("/api/admin/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable int id, Authentication authentication) {

        profileService.adminDeleteUser(id, authentication.getName());

        return ResponseEntity.ok("Brugeren er slettet");
    }
}
