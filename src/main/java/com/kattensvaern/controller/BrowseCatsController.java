package com.kattensvaern.controller;

import com.kattensvaern.customExceptions.CatCrudException;
import com.kattensvaern.database.models.Cat;
import com.kattensvaern.service.BrowseCatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

//Talks with BrowseCatService.
@RestController
@CrossOrigin(origins = {"http://localhost:63342", "http://127.0.0.1:5500"})
public class BrowseCatsController {

   private final BrowseCatsService browseCatsService;

    public BrowseCatsController(BrowseCatsService browseCatsService) {
        this.browseCatsService = browseCatsService;
    }

    @GetMapping("/api/getCats")
    public List<Cat> getCats(){
        return browseCatsService.getAllCats();
    }

   @GetMapping("/api/findCatById")
   public Cat findCatById(@RequestParam int id){
        return browseCatsService.findCatById(id);
   }


   // we are returning a ResponseEntity back as HTTP
    @PostMapping("/api/cats")
    public ResponseEntity<?> createCat(@RequestBody Cat cat) {

        if (cat == null ||
                cat.getName() == null || cat.getName().isBlank() ||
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

        try {

            browseCatsService.createCat(cat);
            // return a successful 201 CREATED back as HTTP
            return ResponseEntity.status(HttpStatus.CREATED).body("Cat created");

        } catch (CatCrudException e) {
            // return internal server error since something wrong happened inside the server
            return ResponseEntity.internalServerError().body(e.getMessage());
        }

    }

    @PutMapping("/api/cats/{id}")
    public ResponseEntity<?> updateCat(@PathVariable int id, @RequestBody Cat cat) {


        if (id <= 0 ||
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

            cat.setId(id);
            browseCatsService.updateCat(cat);
            // No fancy updated so just return 200 ok
            return ResponseEntity.ok().body("Cat updated");


        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());

        }
    }

    @DeleteMapping("/api/cats/{id}")
    public ResponseEntity<?> deleteCat(@PathVariable int id) {

        if (id <= 0) {
            return ResponseEntity.badRequest().body("Invalid cat ID: " + id);
        }

        try {

            browseCatsService.deleteCat(id);
            return ResponseEntity.ok().body("Cat deleted");


        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

}
