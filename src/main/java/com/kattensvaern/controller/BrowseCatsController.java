package com.kattensvaern.controller;

import com.kattensvaern.customExceptions.CatCrudException;
import com.kattensvaern.database.models.Cat;
import com.kattensvaern.database.models.CatImage;
import com.kattensvaern.service.BrowseCatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;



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

   @GetMapping("/api/getAvailableCats")
   public List<Cat> getAvailableCats(){
        return browseCatsService.getAvailableCats();
    }

   @GetMapping("/api/getUnavailableCats")
   public List<Cat> getUnavailableCats(){
        return browseCatsService.getUnavailableCats();
    }

   @GetMapping("/api/findCatById")
   public Cat findCatById(@RequestParam int id){
        return browseCatsService.findCatById(id);
   }


   // we are returning a ResponseEntity back as HTTP
    @PostMapping("/api/cats")
    public ResponseEntity<?> createCat(@RequestBody Cat cat) {

        try {
            return browseCatsService.createCat(cat);

        } catch(CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }

    }

    @PutMapping("/api/cats/{id}")
    public ResponseEntity<?> updateCat(@PathVariable int id, @RequestBody Cat cat) {


        try {

            cat.setId(id);
            return browseCatsService.updateCat(id, cat);
            // No fancy updated so just return 200 ok

        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @DeleteMapping("/api/cats/{id}")
    public ResponseEntity<?> deleteCat(@PathVariable int id) {


        try {

            return browseCatsService.deleteCat(id);

        } catch (CatCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @GetMapping("/api/getCatImage")
    public ResponseEntity<byte[]> getCatImage(@RequestParam int id){
        CatImage img = browseCatsService.getCatImage(id);

        if(img == null){return ResponseEntity.notFound().build();}

        return ResponseEntity.ok().contentType(MediaType.parseMediaType(img.contentType())).body((img.data()));
        }
}
