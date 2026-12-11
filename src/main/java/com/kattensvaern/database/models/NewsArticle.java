package com.kattensvaern.database.models;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.time.LocalDate;

public class NewsArticle {

    private int id;
    private String title;
    private String content;
    private LocalDate date;
    private String publishedBy;

    public NewsArticle() {
    }

    public NewsArticle(int id, String title, String content, LocalDate date, String publishedBy) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.date = date;
        this.publishedBy = publishedBy;
    }

    public NewsArticle(String title, String content, LocalDate date, String publishedBy) {
        this.title = title;
        this.content = content;
        this.date = date;
        this.publishedBy = publishedBy;
    }

    public int getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getContent() {
        return content;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getPublishedBy() {
        return publishedBy;
    }

    public void setId(int id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public void setPublishedBy(String publishedBy) {
        this.publishedBy = publishedBy;
    }

}