package com.moviereview.service;

import com.moviereview.common.PageResult;
import com.moviereview.common.ResultCode;
import com.moviereview.dto.request.ReviewRequest;
import com.moviereview.dto.response.ReviewVO;
import com.moviereview.entity.Review;
import com.moviereview.exception.BusinessException;
import com.moviereview.mapper.MovieMapper;
import com.moviereview.mapper.ReviewMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor

public class ReviewService {

    private final ReviewMapper reviewMapper;
    private final MovieMapper movieMapper;
    public PageResult<ReviewVO> listReviews(Long movieId, int page, int size) {
        if (page < 1) page = 1;
        if (size < 1 || size > 50) size = 10;
        List<ReviewVO> all = reviewMapper.selectAllByMovie(movieId);
        Map<Long, ReviewVO> nodeMap = new HashMap<>();
        for (ReviewVO vo : all) {
            nodeMap.put(vo.getId(), vo);
        }

        List<ReviewVO> topLevel = new ArrayList<>();
        List<ReviewVO> replies = new ArrayList<>();
        for (ReviewVO vo : all) {
            if (vo.getParentId() == null) {
                topLevel.add(vo);
            } else {
                replies.add(vo);
            }
        }

        for (ReviewVO reply : replies) {
            ReviewVO parent = nodeMap.get(reply.getParentId());
            if (parent == null) {
                log.warn("孤儿回复被跳过: replyId={}, parentId={}", reply.getId(), reply.getParentId());
                continue;
            }

            reply.setReplyToNickname(parent.getNickname());
            ReviewVO root = parent;
            int guard = 0;
            while (root.getParentId() != null && guard < 100) {
                ReviewVO upper = nodeMap.get(root.getParentId());
                if (upper == null) break;
                root=upper;
                guard++;
            }
            root.getReplies().add(reply);
        }

        topLevel.sort(Comparator.comparing(ReviewVO::getCreatedAt).reversed()
                .thenComparing(ReviewVO::getId, Comparator.reverseOrder()));
        long total = topLevel.size();
        int fromIndex = (int) Math.min((long) (page - 1) * size, total);
        int toIndex = (int) Math.min(fromIndex + (long) size, total);
        List<ReviewVO> pageList = topLevel.subList(fromIndex, toIndex);

        return new PageResult<>(page, size, total, pageList);
    }

    @Transactional
    public ReviewVO addReview(Long movieId, Long userId, ReviewRequest req) {
        if (movieMapper.selectDetailById(movieId) == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "影片不存在，无法发表评论");
        }

        Review review = new Review();
        review.setMovieId(movieId);
        review.setUserId(userId);
        review.setContent(req.getContent().trim());

        if (req.getParentId() == null) {
            if (req.getRating() == null) {
                throw new BusinessException(ResultCode.BAD_REQUEST, "发表影评必须选择评分（1-10 分）");
            }
            review.setRating(req.getRating());
            review.setParentId(null);
        } else {
            ReviewVO parent = reviewMapper.selectVoById(req.getParentId());
            if (parent == null) {
                throw new BusinessException(ResultCode.NOT_FOUND, "要回复的评论不存在（可能已被删除）");
            }
            if (!parent.getMovieId().equals(movieId)) {
                throw new BusinessException(ResultCode.NOT_FOUND, "要回复的评论不存在");
            }
            review.setRating(null);
            review.setParentId(req.getParentId());
        }
        reviewMapper.insert(review);
        log.info("新评论入库: id={}, movieId={}, userId={}, parentId={}, rating={}",
                review.getId(), movieId, userId, review.getParentId(), review.getRating());
        ReviewVO vo = reviewMapper.selectVoById(review.getId());
        if (vo != null && vo.getParentId() != null) {
            ReviewVO parent = reviewMapper.selectVoById(vo.getParentId());
            if (parent != null) vo.setReplyToNickname(parent.getNickname());
        }
        return vo;
    }

    @Transactional
    public int deleteReview(Long movieId, Long reviewId, Long userId) {
        ReviewVO target = reviewMapper.selectVoById(reviewId);
        if (target == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "评论不存在或已被删除");
        }
        if (!target.getMovieId().equals(movieId)) {
            throw new BusinessException(ResultCode.NOT_FOUND, "评论不存在或已被删除");
        }
        if (!target.getUserId().equals(userId)) {
            log.warn("越权删除被拦截: userId={} 试图删除 reviewId={} (作者 userId={})",
                    userId, reviewId, target.getUserId());
            throw new BusinessException(ResultCode.FORBIDDEN, "只能删除自己发布的评论");
        }
        List<ReviewVO> all = reviewMapper.selectAllByMovie(movieId);
        Map<Long, List<ReviewVO>> childrenMap = new HashMap<>();
        for (ReviewVO vo : all) {
            if (vo.getParentId() != null) {
                childrenMap.computeIfAbsent(vo.getParentId(), k -> new ArrayList<>()).add(vo);
            }
        }
        List<Long> toDelete = new ArrayList<>();
        toDelete.add(reviewId);
        Deque<Long> queue = new ArrayDeque<>();
        queue.add(reviewId);
        while (!queue.isEmpty()) {
            Long current = queue.poll();
            List<ReviewVO> children = childrenMap.get(current);
            if (children != null) {
                for (ReviewVO child : children) {
                    toDelete.add(child.getId());
                    queue.add(child.getId());
                }
            }
        }
        int deleted = reviewMapper.deleteByIds(toDelete);
        log.info("评论删除完成: reviewId={}, movieId={}, 操作人={}, 级联共删除 {} 条",
                reviewId, movieId, userId, deleted);
        return deleted;
    }
    public long countAllComments(Long movieId) {
        return reviewMapper.selectAllByMovie(movieId).size();
    }
}
