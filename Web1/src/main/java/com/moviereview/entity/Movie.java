package com.moviereview.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data

public class Movie {

    private Long id;

    private String title;
    private String director;
    private String genre;
    private String synopsis;

    private Integer releaseYear;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
