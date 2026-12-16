package com.moviereview.service;

import com.moviereview.common.PageResult;
import com.moviereview.common.ResultCode;
import com.moviereview.dto.request.MovieRequest;
import com.moviereview.dto.response.MovieDetailVO;
import com.moviereview.dto.response.MovieSummaryVO;
import com.moviereview.entity.Movie;
import com.moviereview.entity.Review;
import com.moviereview.exception.BusinessException;
import com.moviereview.mapper.MovieMapper;
import com.moviereview.mapper.ReviewMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.moviereview.common.PageResult;
import com.moviereview.dto.response.MovieDetailVO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor

public class MovieService {
    private final MovieMapper movieMapper;
    private final ReviewMapper reviewMapper;

    public PageResult<MovieSummaryVO> listMovies(String keyword, int page, int size) {
        if(page<1) page=1;
        if(size<1||size>50) size=12;

        long total=movieMapper.selectCount(keyword);
        long offset=(long)(page-1)*size;
        List<MovieSummaryVO> list=movieMapper.selectPage(keyword,offset,size);

        return new PageResult<>(page,size,total,list);
    }

    public MovieDetailVO getMovieDetail(Long id) {
        MovieDetailVO movieDetailVO=movieMapper.selectDetailById(id);
        if(movieDetailVO==null) throw new BusinessException(ResultCode.NOT_FOUND,"影片不存在或已下架");
        return movieDetailVO;
    }

    @Transactional
    public MovieDetailVO addMovie(MovieRequest req, Long userId) {
        boolean withRating = req.getMyRating() != null;
        if (withRating && (req.getMyComment() == null || req.getMyComment().isBlank())) {
            throw new BusinessException(ResultCode.BAD_REQUEST,
                    "已填写评分，请再写一句短评，一起完成这条观影记录");
        }

        Movie movie = new Movie();
        movie.setTitle(req.getTitle().trim());          
        movie.setDirector(req.getDirector().trim());
        movie.setReleaseYear(req.getReleaseYear());
        movie.setGenre(req.getGenre() == null ? null : req.getGenre().trim());
        movie.setSynopsis(req.getSynopsis());
        movieMapper.insert(movie);
        log.info("新影片入库: id={}, title={}, 添加人={}", movie.getId(), movie.getTitle(), userId);

        if (withRating) {
            Review review = new Review();
            review.setMovieId(movie.getId());
            review.setUserId(userId);
            review.setRating(req.getMyRating());
            review.setContent(req.getMyComment().trim());
            reviewMapper.insert(review);
            log.info("添加影片同时记录观影: movieId={}, userId={}, rating={}",
                    movie.getId(), userId, review.getRating());
        }

        return getMovieDetail(movie.getId());
    }
}
