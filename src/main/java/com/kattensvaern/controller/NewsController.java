package com.kattensvaern.controller;

import com.kattensvaern.database.models.NewsArticle;
import com.kattensvaern.service.NewsService;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<NewsArticle> findNewsById(@PathVariable int id) {

        NewsArticle article = newsService.findNewsById(id);

        return ResponseEntity.ok(article);
    }

    @PostMapping("/api/news")
    public ResponseEntity<String> createNews(@RequestBody NewsArticle article) {

        newsService.createNews(article);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("News article created");
    }

    @PutMapping("/api/news/{id}")
    public ResponseEntity<String> updateNews(
            @PathVariable int id,
            @RequestBody NewsArticle article) {

        newsService.updateNews(id, article);

        return ResponseEntity.ok("News article updated");
    }

    @DeleteMapping("/api/news/{id}")
    public ResponseEntity<String> deleteNews(@PathVariable int id) {

        newsService.deleteNews(id);

        return ResponseEntity.ok("News article deleted");
    }

}