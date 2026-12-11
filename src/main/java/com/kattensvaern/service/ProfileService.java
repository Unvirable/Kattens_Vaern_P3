
package com.kattensvaern.service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.kattensvaern.database.DAO.UserDAO;
import com.kattensvaern.database.models.UserProfile;
import org.springframework.stereotype.Service;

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
}
