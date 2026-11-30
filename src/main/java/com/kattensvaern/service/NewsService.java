package com.kattensvaern.service;

import com.kattensvaern.database.DAO.NewsDAO;
import com.kattensvaern.database.models.NewsArticle;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NewsService {

    private final NewsDAO newsDAO;

    public NewsService(NewsDAO newsDAO) {
        this.newsDAO = newsDAO;
    }

    public List<NewsArticle> getAllNews() {
        return newsDAO.getAllNews();
    }

 private void validateArticle(NewsArticle article) {

        if (article == null) {
            throw new IllegalArgumentException("Nyheden må ikke være null.");
        }

        if (article.getTitle() == null || article.getTitle().isBlank()) {
            throw new IllegalArgumentException("Nyhedens titel må ikke være tom.");
        }

        if (article.getTitle().length() > 200) {
            throw new IllegalArgumentException("Nyhedens titel må maksimalt være 200 tegn.");
        }

        if (article.getContent() == null || article.getContent().isBlank()) {
            throw new IllegalArgumentException("Nyhedens indhold må ikke være tomt.");
        }

        if (article.getPublishedBy() == null || article.getPublishedBy().isBlank()) {
            throw new IllegalArgumentException("Udgiver må ikke være tom.");
        }

        if (article.getPublishedBy().length() > 200) {
            throw new IllegalArgumentException("Udgiver må maksimalt være 200 tegn.");
        }
    }

    private void validateId(int id) {
        if (id <= 0) {
            throw new IllegalArgumentException("Nyhedens ID skal være større end 0.");
        }
    }
}