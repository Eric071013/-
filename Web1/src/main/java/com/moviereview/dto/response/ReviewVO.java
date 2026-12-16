package com.moviereview.dto.response;

import lombok.Data;

import javax.swing.event.ListDataListener;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data

public class ReviewVO {
    private Long id;
    private Long movieId;
    private Long userId;
    private Long parentId;

    private String nickname;
    private String content;
    private String replyToNickname;

    private Integer rating;

    private LocalDateTime createdAt;

    private List<ReviewVO> replies =new ArrayList<>();
}
