package com.moviereview.dto.response;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)

public class MovieDetailVO extends MovieSummaryVO {
    private String synopsis;
    private LocalDateTime createdAt;
}
