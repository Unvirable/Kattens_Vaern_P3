package com.kattensvaern.service;

import com.kattensvaern.customExceptions.CatCrudException;
import com.kattensvaern.database.DAO.CatDAO;
import com.kattensvaern.database.models.Cat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.kattensvaern.database.models.CatImage;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

//Talks with CatDAO
@Service
public class BrowseCatsService {
    private final CatDAO catDAO;

    public BrowseCatsService(CatDAO catDAO){
        this.catDAO = catDAO;
    }

    public List<Cat> getAllCats(){
        return catDAO.getAllCats();
    }

    public List<Cat> getAvailableCats() {
        return catDAO.getAvailableCats();
    }

    public List<Cat> getUnavailableCats() {
        return catDAO.getUnavailableCats();
    }

    public Cat findCatById(int id){
        return catDAO.findCatById(id);
    }

    public ResponseEntity<?> createCat(Cat cat) throws CatCrudException {

        try {

            if      (cat == null ||
                    cat.getName() == null || cat.getName().isBlank() ||
                    cat.getName().length() > 50 ||
                    cat.getBirthday() == null ||
                    cat.getGender() == null ||
                    cat.getCatType() == null ||
                    cat.getDescription() == null ||
                    cat.getDescription().isBlank() ||
                    cat.getLocatedIn() == null ||
                    cat.getAvailability() == null) {

                // Bad request sends back 400 Bad request since its the client that supplied wrong info
                return ResponseEntity.badRequest().body("Invalid cat information");
            }

            catDAO.CreateCat(cat);
            // return a successful 201 CREATED back as HTTP
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("message", "Cat created", "id", cat.getId()));

        } catch (CatCrudException e) {
            // return internal server error since something wrong happened inside the server
            return ResponseEntity.internalServerError().body(e.getMessage());
        }

    }

    public ResponseEntity<?> updateCat(int catid,Cat cat) throws CatCrudException  {

        if (catid <= 0 ||
                cat == null ||
                cat.getName() == null || cat.getName().isBlank() ||
                cat.getBirthday() == null ||
                cat.getGender() == null ||
                cat.getCatType() == null ||
                cat.getLocatedIn() == null ||
                cat.getDescription() == null ||
                cat.getDescription().isBlank() ||
                cat.getAvailability() == null) {

            return ResponseEntity.badRequest().body("Invalid cat information");
        }

        try {
            cat.setId(catid);
            catDAO.UpdateCat(cat);// No fancy updated so just return 200 ok
            return ResponseEntity.ok().body("Cat updated");

        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }



    }

    public ResponseEntity<?> deleteCat(int id) throws CatCrudException  {

        if (id <= 0) {
            return ResponseEntity.badRequest().body("Invalid cat ID: " + id);
        }

        try {

            catDAO.DeleteCat(id);
            return ResponseEntity.ok().body("Cat deleted");

        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    public CatImage getCatImage(int id){ return catDAO.getCatImage(id);}

}
