package com.moviereview.controller;

import com.moviereview.common.PageResult;
import com.moviereview.common.Result;
import com.moviereview.common.UserContext;
import com.moviereview.dto.request.MovieRequest;
import com.moviereview.dto.response.MovieDetailVO;
import com.moviereview.dto.response.MovieSummaryVO;
import com.moviereview.service.MovieService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor

public class MovieController {
    private final MovieService movieService;

    @GetMapping
    public Result<PageResult<MovieSummaryVO>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int size) {
        return Result.success(movieService.listMovies(keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<MovieDetailVO> detail(@PathVariable Long id) {
        return Result.success(movieService.getMovieDetail(id));
    }

    @PostMapping
    public Result<MovieDetailVO> add(@Valid @RequestBody MovieRequest req) {

        Long userId = UserContext.getUserId();
        log.info("用户[{}]新增影片: {}", userId, req.getTitle());
        return Result.success(movieService.addMovie(req, userId));
    }
}
