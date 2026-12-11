package com.kattensvaern.service;

import com.kattensvaern.database.DAO.CatDAO;
import com.kattensvaern.database.models.Cat;
import org.springframework.http.HttpStatus;
import com.kattensvaern.database.models.CatImage;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt kat-id"
            );
        }

        Cat cat = catDAO.findCatById(id);

        if (cat == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Katten blev ikke fundet"
            );
        }

        return cat;
    }

    public ResponseEntity<?> createCat(Cat cat) {
        if (cat == null ||
            cat.getName() == null || cat.getName().isBlank() || cat.getName().length() > 50 ||
            cat.getBirthday() == null ||
            cat.getGender() == null ||
            cat.getCatType() == null ||
            cat.getDescription() == null ||
            cat.getDescription().isBlank() ||
            cat.getLocatedIn() == null ||
            cat.getAvailability() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldige katteoplysninger"
            );
        }

        catDAO.CreateCat(cat);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Katten er oprettet",
                        "id", cat.getId()
                ));
    }


    public void updateCat(int catid, Cat cat) {

        if (catid <= 0 ||
                cat == null ||
                cat.getName() == null ||
                cat.getName().isBlank() ||
                cat.getName().length() > 50 ||
                cat.getBirthday() == null ||
            cat.getGender() == null ||
            cat.getCatType() == null ||
            cat.getLocatedIn() == null ||
            cat.getDescription() == null ||
            cat.getDescription().isBlank() ||
            cat.getAvailability() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldige katteoplysninger"
            );
        }


        cat.setId(catid);

        boolean updated = catDAO.UpdateCat(cat);

        if (!updated) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Katten blev ikke fundet"
            );
        }
    }

    public void deleteCat(int id) {

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt kat-id: " + id
            );
        }


        boolean deleted = catDAO.DeleteCat(id);

        if (!deleted) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Katten blev ikke fundet"
            );
        }
    }

    public CatImage getCatImage(int id){

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt kat-id"
            );
        }

        CatImage img = catDAO.getCatImage(id);

        if (img == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Billedet af katten blev ikke fundet"
            );
        }

        return img;
    }
}
