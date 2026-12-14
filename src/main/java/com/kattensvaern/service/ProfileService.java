
package com.kattensvaern.service;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import com.kattensvaern.database.DAO.UserDAO;
import com.kattensvaern.database.models.UserProfile;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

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

    public boolean existsByEmail(String email){
        UserDAO.UserCredentials user = userDAO.findByEmail(email);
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
}
