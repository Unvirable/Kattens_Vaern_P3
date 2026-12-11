package com.kattensvaern.service;

import com.kattensvaern.database.DAO.CatDAO;
import com.kattensvaern.database.models.Cat;
import org.springframework.http.HttpStatus;
import com.kattensvaern.database.models.CatImage;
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
                    "Invalid cat ID"
            );
        }

        Cat cat = catDAO.findCatById(id);

        if (cat == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cat not found"
            );
        }

        return cat;
    }

    public void createCat(Cat cat) {
        if (cat == null ||
            cat.getName() == null || cat.getName().isBlank() ||
            cat.getBirthday() == null ||
            cat.getGender() == null ||
            cat.getCatType() == null ||
            cat.getDescription() == null ||
            cat.getDescription().isBlank() ||
            cat.getLocatedIn() == null ||
            cat.getAvailability() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid cat information"
            );
        }

        catDAO.CreateCat(cat);
    }


    public void updateCat(int catid, Cat cat) {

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

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid cat information"
            );
        }


        cat.setId(catid);
        boolean updated = catDAO.UpdateCat(cat);

        if (!updated) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cat not found"
            );
        }
    }

    public void deleteCat(int id) {

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid cat ID: " + id
            );
        }

        boolean deleted = catDAO.DeleteCat(id);

        if (!deleted) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cat not found"
            );
        }
    }

    public CatImage getCatImage(int id){

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid cat ID"
            );
        }

        CatImage img = catDAO.getCatImage(id);

        if (img == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cat image not found"
            );
        }

        return img;
    }
}
