package com.kattensvaern.controller;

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
       return browseCatsService.createCat(cat);
   }

    @PutMapping("/api/cats/{id}")
    public ResponseEntity<String> updateCat(
            @PathVariable int id,
            @RequestBody Cat cat) {

        browseCatsService.updateCat(id, cat);

        return ResponseEntity.ok("Katten er opdateret");
    }

    @DeleteMapping("/api/cats/{id}")
    public ResponseEntity<String> deleteCat(@PathVariable int id) {

        browseCatsService.deleteCat(id);

        return ResponseEntity.ok("Katten er slettet");
    }

    @GetMapping("/api/getCatImage")
    public ResponseEntity<byte[]> getCatImage(@RequestParam int id){
        CatImage img = browseCatsService.getCatImage(id);

        if(img == null){return ResponseEntity.notFound().build();}

        return ResponseEntity.ok().contentType(MediaType.parseMediaType(img.contentType())).body((img.data()));
    }
}
