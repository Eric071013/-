package com.moviereview.dto.response;

import lombok.Data;

@Data

public class MovieSummaryVO {
    private Long id;
    private Long reviewCount;

    private String title;
    private String director;
    private String genre;

    private Double avgRating;

    private Integer releaseYear;
}
