package com.moviereview.mapper;

import com.moviereview.dto.response.MovieDetailVO;
import com.moviereview.dto.response.MovieSummaryVO;
import com.moviereview.entity.Movie;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper

public interface MovieMapper {
    @Select("""
            <script>
            SELECT m.id, m.title, m.director, m.release_year, m.genre,
                   COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
                   COUNT(r.rating)                      AS review_count
            FROM movie m
            LEFT JOIN review r ON r.movie_id = m.id
            <where>
                <if test="keyword != null and keyword != ''">
                    (m.title LIKE CONCAT('%', #{keyword}, '%')
                     OR m.director LIKE CONCAT('%', #{keyword}, '%'))
                </if>
            </where>
            GROUP BY m.id, m.title, m.director, m.release_year, m.genre, m.created_at
            ORDER BY m.id DESC
            LIMIT #{offset}, #{size}
            </script>
            """)
    List<MovieSummaryVO> selectPage(@Param("keyword") String keyword,
                                    @Param("offset") long offset,
                                    @Param("size") int size);

    @Select("""
            <script>
            SELECT COUNT(*)
            FROM movie m
            <where>
                <if test="keyword != null and keyword != ''">
                    (m.title LIKE CONCAT('%', #{keyword}, '%')
                     OR m.director LIKE CONCAT('%', #{keyword}, '%'))
                </if>
            </where>
            </script>
            """)
    long selectCount(@Param("keyword") String keyword);

    @Select("""
            SELECT m.id, m.title, m.director, m.release_year, m.genre, m.synopsis, m.created_at,
                   COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
                   COUNT(r.rating)                      AS review_count
            FROM movie m
            LEFT JOIN review r ON r.movie_id = m.id
            WHERE m.id = #{id}
            GROUP BY m.id, m.title, m.director, m.release_year, m.genre, m.synopsis, m.created_at
            """)
    MovieDetailVO selectDetailById(@Param("id") Long id);

    @Insert("""
            INSERT INTO movie (title, director, release_year, genre, synopsis)
            VALUES (#{title}, #{director}, #{releaseYear}, #{genre}, #{synopsis})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Movie movie);
}
