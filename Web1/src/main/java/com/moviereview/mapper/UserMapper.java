package com.moviereview.mapper;

import com.moviereview.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper {
    @Select("""
            SELECT id, username, password, nickname, created_at, updated_at
            FROM user
            WHERE username = #{username}
            """)
    User selectByUsername(@Param("username") String username);

    @Select("""
            SELECT id, username, password, nickname, created_at, updated_at
            FROM user
            WHERE id = #{id}
            """)
    User selectById(@Param("id") Long id);

    @Insert("""
            INSERT INTO user (username, password, nickname)
            VALUES (#{username}, #{password}, #{nickname})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(User user);
}
