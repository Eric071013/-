package com.moviereview.controller;

import com.moviereview.common.PageResult;
import com.moviereview.common.Result;
import com.moviereview.common.UserContext;
import com.moviereview.dto.request.ReviewRequest;
import com.moviereview.dto.response.ReviewVO;
import com.moviereview.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/movies/{movieId}/reviews")
@RequiredArgsConstructor

public class ReviewController {
    private final ReviewService reviewService;

    @GetMapping
    public Result<PageResult<ReviewVO>> list(
            @PathVariable Long movieId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(reviewService.listReviews(movieId, page, size));
    }

    @PostMapping
    public Result<ReviewVO> add(@PathVariable Long movieId,
                                @Valid @RequestBody ReviewRequest req) {
        Long userId = UserContext.getUserId(); 
        return Result.success(reviewService.addReview(movieId, userId, req));
    }

    @DeleteMapping("/{reviewId}")
    public Result<Integer> delete(@PathVariable Long movieId,
                                  @PathVariable Long reviewId) {
        Long userId = UserContext.getUserId(); 
        return Result.success(reviewService.deleteReview(movieId, reviewId, userId));
    }
}
