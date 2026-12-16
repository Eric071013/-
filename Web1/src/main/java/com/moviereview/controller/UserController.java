package com.moviereview.controller;

import com.moviereview.common.Result;
import com.moviereview.common.UserContext;
import com.moviereview.dto.response.UserVO;
import com.moviereview.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor

public class UserController {
    private final AuthService authService;

    @GetMapping("/me")
    public Result<UserVO> me() {
        return Result.success(authService.getUserById(UserContext.getUserId()));
    }
}
