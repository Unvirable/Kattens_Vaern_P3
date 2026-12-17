
package com.kattensvaern.service;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import com.kattensvaern.database.DAO.UserDAO;
import com.kattensvaern.database.models.UserProfile;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ProfileService {

    private final UserDAO userDAO;

    public ProfileService(UserDAO userDAO) {
        this.userDAO = userDAO;
    }

    public UserProfile getProfileByEmail(String email) {
        return userDAO.findProfileByEmail(email);
    }

    public int findUserByEmail(String email){
        UserDAO.UserCredentials user = userDAO.findByEmail(email);
        if(user == null){
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Brugeren findes ikke"
            );
        }
        return user.id();
    }

    public int findByPhone(String phone){
        UserDAO.UserCredentials user = userDAO.findByPhone(phone);
        if(user == null){
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Brugeren findes ikke"
            );
        }
        return user.id();
    }

    public boolean existsByEmail(String email){
        UserDAO.UserCredentials user = userDAO.findByEmail(email);
        return user != null;
    }

    public boolean existsByPhone(String phone){
        UserDAO.UserCredentials user = userDAO.findByPhone(phone);
        return user != null;
    }

    public void registerUser(
            String name,
            String email,
            String phoneNumber,
            LocalDate birthday,
            String address,
            String password
    ) {
        BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();

        validateUserInfo(name, email, phoneNumber, birthday, address);

        String passwordHash = bcrypt.encode(password);

        userDAO.createUser(
                name,
                email,
                phoneNumber,
                birthday,
                address,
                passwordHash
        );
    }

    public List<UserProfile> getAllUsers() {
        return userDAO.getAllProfiles();
    }

    public UserProfile findUserById(int userId) {

        if (userId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt bruger-id"
            );
        }

        UserProfile user = userDAO.findProfileById(userId);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Brugeren blev ikke fundet"
            );
        }

        return user;
    }

    // Same limits as the userInfo table in the database
    private void validateUserInfo(String name, String email, String phoneNumber,
                                  LocalDate birthday, String address) {

        if (name == null || name.isBlank() || name.length() > 80 ||
                email == null || email.isBlank() || email.length() > 200 || !email.contains("@") ||
                phoneNumber == null || phoneNumber.isBlank() || phoneNumber.length() > 20 ||
                birthday == null || birthday.isAfter(LocalDate.now()) ||
                address == null || address.isBlank() || address.length() > 200) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldige brugeroplysninger"
            );
        }
    }

    public void adminCreateUser(String name, String email, String phoneNumber,
                                LocalDate birthday, String address, String password) {

        validateUserInfo(name, email, phoneNumber, birthday, address);

        if (password == null || password.length() < 8) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Adgangskoden skal være mindst 8 tegn"
            );
        }

        if (existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mailen er allerede i brug"
            );
        }

        registerUser(name, email, phoneNumber, birthday, address, password);
    }

    public void adminUpdateUser(int userId, String name, String email, String phoneNumber,
                                LocalDate birthday, String address) {

        findUserById(userId);

        validateUserInfo(name, email, phoneNumber, birthday, address);

        // E-mail must not belong to another user
        UserDAO.UserCredentials existing = userDAO.findByEmail(email);
        if (existing != null && existing.id() != userId) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mailen er allerede i brug"
            );
        }

        userDAO.updateUserInfo(userId, name, email, phoneNumber, birthday, address);
    }

    public void adminDeleteUser(int userId, String adminEmail) {

        UserProfile user = findUserById(userId);

        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Du kan ikke slette din egen konto"
            );
        }

        userDAO.deleteUser(userId);
    }
}
