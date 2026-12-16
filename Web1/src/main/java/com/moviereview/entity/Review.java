package com.moviereview.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data

public class Review {

    private Long id;
    private Long movieId;
    private Long userId;
    private Long parentId;

    private Integer rating;

    private String content;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
