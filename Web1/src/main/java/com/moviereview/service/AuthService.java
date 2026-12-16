package com.moviereview.service;

import com.moviereview.common.ResultCode;
import com.moviereview.dto.request.LoginRequest;
import com.moviereview.dto.request.RegisterRequest;
import com.moviereview.dto.response.LoginVO;
import com.moviereview.dto.response.UserVO;
import com.moviereview.entity.User;
import com.moviereview.exception.BusinessException;
import com.moviereview.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor

public class AuthService {

    private final UserMapper userMapper;
    private final JwtService jwtService;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserVO register(RegisterRequest req) {
        if (userMapper.selectByUsername(req.getUsername()) != null) {
            throw new BusinessException(ResultCode.CONFLICT, "用户名已被注册");
        }

        User user = new User();
        user.setUsername(req.getUsername());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setNickname(req.getNickname());

        userMapper.insert(user);
        log.info("新用户注册成功: id={}, username={}", user.getId(), user.getUsername());

        return new UserVO(user.getId(), user.getUsername(), user.getNickname());
    }

    public LoginVO login(LoginRequest req) {
        User user = userMapper.selectByUsername(req.getUsername());
        if (user == null) {
            throw new BusinessException(ResultCode.BAD_REQUEST, "用户名或密码错误");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new BusinessException(ResultCode.BAD_REQUEST, "用户名或密码错误");
        }

        String token = jwtService.generateToken(user.getId(), user.getUsername());
        log.info("用户登录成功: id={}, username={}", user.getId(), user.getUsername());

        return new LoginVO(token, new UserVO(user.getId(), user.getUsername(), user.getNickname()));
    }

    public UserVO getUserById(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(ResultCode.UNAUTHORIZED, "登录态已失效，请重新登录");
        }
        return new UserVO(user.getId(), user.getUsername(), user.getNickname());
    }
}
