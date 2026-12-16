package com.moviereview.mapper;

import com.moviereview.dto.response.ReviewVO;
import com.moviereview.entity.Review;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper

public interface ReviewMapper {
    @Select("""
            SELECT r.id, r.movie_id, r.user_id, u.nickname, r.rating, r.content, r.parent_id, r.created_at
            FROM review r
            LEFT JOIN user u ON u.id = r.user_id
            WHERE r.movie_id = #{movieId}
            ORDER BY r.created_at ASC, r.id ASC
            """)
    List<ReviewVO> selectAllByMovie(@Param("movieId") Long movieId);

    @Select("""
            SELECT r.id, r.movie_id, r.user_id, u.nickname, r.rating, r.content, r.parent_id, r.created_at
            FROM review r
            LEFT JOIN user u ON u.id = r.user_id
            WHERE r.id = #{id}
            """)
    ReviewVO selectVoById(@Param("id") Long id);

    @Insert("""
            INSERT INTO review (movie_id, user_id, rating, content, parent_id)
            VALUES (#{movieId}, #{userId}, #{rating}, #{content}, #{parentId})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Review review);

    @Delete("""
            <script>
            DELETE FROM review WHERE id IN
            <foreach collection="ids" item="id" open="(" separator="," close=")">
                #{id}
            </foreach>
            </script>
            """)
    int deleteByIds(@Param("ids") List<Long> ids);
}
