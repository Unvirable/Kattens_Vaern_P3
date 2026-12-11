package com.kattensvaern.service;

import com.kattensvaern.customExceptions.NewsCrudException;
import com.kattensvaern.database.DAO.NewsDAO;
import com.kattensvaern.database.models.NewsArticle;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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

    public NewsArticle findNewsById(int id) {

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt nyheds-id"
            );
        }

        NewsArticle article = newsDAO.findNewsById(id);

        if (article == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Nyheden blev ikke fundet"
            );
        }

        return article;
    }
  
    public ResponseEntity<?> createNews(NewsArticle article) {
        if (article == null ||
            article.getTitle() == null ||
            article.getTitle().isBlank() ||
            article.getPublishedBy() == null ||
            article.getPublishedBy().isBlank() ||
            article.getContent() == null ||
            article.getContent().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldig nyhed"
            );
        }

        newsDAO.CreateNews(article);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of(
                "message", "Nyheden er oprettet",
                "id", article.getId()
            ));
    }

    public void updateNews(int id, NewsArticle article) {

        if (id <= 0 ||
                article == null ||
                article.getTitle() == null ||
                article.getTitle().isBlank() ||
                article.getPublishedBy() == null ||
                article.getPublishedBy().isBlank() ||
                article.getContent() == null ||
                article.getContent().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldige nyhedsoplysninger"
            );
        }

        article.setId(id);

        boolean updated = newsDAO.UpdateNews(article);

        if (!updated) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Nyheden blev ikke fundet"
            );
        }
    }

    public void deleteNews(int id) {

        if (id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt nyheds-id"
            );
        }

        boolean deleted = newsDAO.DeleteNews(id);

        if (!deleted) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Nyheden blev ikke fundet"
            );
        }
    }
}
