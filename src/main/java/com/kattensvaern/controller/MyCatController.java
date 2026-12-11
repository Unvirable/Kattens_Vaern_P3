
package com.kattensvaern.controller;

import com.kattensvaern.database.models.Cat;
import com.kattensvaern.service.BrowseCatsService;
import com.kattensvaern.service.MyCatService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;


import com.kattensvaern.database.models.MedicalRecord;
import org.springframework.web.bind.annotation.PathVariable;


import java.util.List;

@RestController
public class MyCatController {

    private final MyCatService myCatService;
    private final BrowseCatsService browseCatService;

    public MyCatController(MyCatService myCatService, BrowseCatsService browseCatService) {
        this.myCatService = myCatService;
        this.browseCatService = browseCatService;
    }

    @GetMapping("/api/mycats")
    public List<Cat> getMyCats(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Du skal være logget ind"
            );
        }

        String email = authentication.getName();

        return myCatService.getCatsByOwnerEmail(email);
    }


    @GetMapping("/api/mycats/{catId}/medical-records")
    public List<MedicalRecord> getMedicalRecords(
            @PathVariable int catId,
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Du skal være logget ind"
            );
        }

        if (browseCatService.findCatById(catId) == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Katten blev ikke fundet"
            );
        }

        String email = authentication.getName();

        if (myCatService.getCatsByOwnerEmail(email).stream().noneMatch(cat -> cat.getId() == catId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Du har ikke adgang til denne kats sundhedsjournal"
            );
        }

        return myCatService.getMedicalRecords(catId, email);
    }


}
