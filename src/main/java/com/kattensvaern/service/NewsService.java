package com.kattensvaern.service;

import com.kattensvaern.customExceptions.NewsCrudException;
import com.kattensvaern.database.DAO.NewsDAO;
import com.kattensvaern.database.models.NewsArticle;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class NewsService {

    private final NewsDAO newsDAO;

    public NewsService(NewsDAO newsDAO) {
        this.newsDAO = newsDAO;
    }

    public List<NewsArticle> getAllNews() {
        return newsDAO.getAllNews();
    }

    public NewsArticle findNewsById(int id) throws NewsCrudException {

        if (id <= 0) {
            throw new NewsCrudException("Invalid news ID");
        }

        return newsDAO.findNewsById(id);
    }

    public ResponseEntity<?> createNews(NewsArticle article) {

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
            newsDAO.CreateNews(article);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of(
                            "message", "News article created",
                            "id", article.getId()
                    ));

        } catch (NewsCrudException  e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }

    }

    public ResponseEntity<?> updateNews(int id, NewsArticle article) {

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
            newsDAO.UpdateNews(article);

            return ResponseEntity.ok().body("News article updated");

        } catch (NewsCrudException  e) {
            System.out.println("ERROR: Failed to update news article");
            return ResponseEntity.internalServerError().body(e.getMessage());
        }

    }

    public ResponseEntity<?> deleteNews(int id) {

        if (id <= 0) {
            return ResponseEntity.badRequest().body("Invalid news ID: " + id);
        }



        try {

            newsDAO.DeleteNews(id);
            return ResponseEntity.ok().body("News article deleted");

        } catch (NewsCrudException  e) {
            System.out.println("ERROR: Failed to delete news article");
            return ResponseEntity.internalServerError().body(e.getMessage());
        }


    }


}
