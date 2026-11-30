package com.kattensvaern.controller;

import com.kattensvaern.customExceptions.NewsCrudException;
import com.kattensvaern.database.models.NewsArticle;
import com.kattensvaern.service.NewsService;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@CrossOrigin(origins = {"http://localhost:63342", "http://127.0.0.1:5500"})
public class NewsController {

    private final NewsService newsService;

    public NewsController(NewsService newsService) {
        this.newsService = newsService;
    }

    @GetMapping("/api/news")
    public List<NewsArticle> getAllNews() {
        return newsService.getAllNews();
    }


    @GetMapping("/api/news/{id}")
    public ResponseEntity<?> findNewsById(@PathVariable int id) {

        if (id <= 0) {
            return ResponseEntity.badRequest().body("Invalid news information");
        }

        try {
            //return ok message + the article we want
            NewsArticle article = newsService.findNewsById(id);

            if (article == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("News article not found");            }

            return ResponseEntity.ok(article);

        } catch (NewsCrudException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/api/news")
    public ResponseEntity<?> createNews(@RequestBody NewsArticle article) {

        if (article == null ||
                article.getTitle() == null ||
                article.getTitle().isBlank() ||
                article.getPublishedBy() == null ||
                article.getPublishedBy().isBlank() ||
                article.getContent() == null ||
                article.getContent().isBlank()) {

            return ResponseEntity.badRequest().body("Invalid news article");
        }

        try {
            newsService.createNews(article);
            return ResponseEntity.status(HttpStatus.CREATED).body("News article created");

        } catch (NewsCrudException  e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PutMapping("/api/news/{id}")
    public ResponseEntity<?> updateNews(@PathVariable int id, @RequestBody NewsArticle article) {
        if (id <= 0 ||
                article == null ||
                article.getTitle() == null ||
                article.getTitle().isBlank() ||
                article.getPublishedBy() == null ||
                article.getPublishedBy().isBlank() ||
                article.getContent() == null ||
                article.getContent().isBlank()) {

            return ResponseEntity.badRequest().body("Invalid news information");
        }

        try {

            article.setId(id);
            newsService.updateNews(article);

            return ResponseEntity.ok().body("News article updated");

        } catch (NewsCrudException  e) {
            System.out.println("ERROR: Failed to update news article");
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @DeleteMapping("/api/news/{id}")
    public ResponseEntity<?>  deleteNews(@PathVariable int id) {

        if (id <= 0) {
            return ResponseEntity.badRequest().body("Invalid news ID: " + id);
        }

        try {

            newsService.deleteNews(id);

            return ResponseEntity.ok().body("News article deleted");

        } catch (NewsCrudException  e) {
            System.out.println("ERROR: Failed to delete news article");
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

}