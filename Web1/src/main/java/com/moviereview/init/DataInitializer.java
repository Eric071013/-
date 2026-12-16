package com.moviereview.init;

import com.moviereview.entity.Review;
import com.moviereview.entity.User;
import com.moviereview.mapper.ReviewMapper;
import com.moviereview.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor

public class DataInitializer implements CommandLineRunner {
    private final UserMapper userMapper;
    private final ReviewMapper reviewMapper;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public void run(String... args) {
        if (userMapper.selectByUsername("demo") == null) {
            User demo = new User();
            demo.setUsername("demo");
            demo.setPassword(passwordEncoder.encode("123456")); 
            demo.setNickname("演示用户");
            userMapper.insert(demo);
            log.info("已创建演示账号: demo / 123456");

            Review firstReview = insertReview(demo.getId(), 1L, 10, "二十多年过去，安迪爬出下水道那一刻依然让人热泪盈眶。希望是件好东西，也许是世上最好的东西。");
            insertReview(demo.getId(), 2L, 9, "风华绝代。程蝶衣把一生都活进了戏里，'不疯魔不成活'。");
            insertReview(demo.getId(), 3L, 9, "硬科幻的浪漫：五维空间书房重逢那场戏，配乐一起直接泪崩。");
            insertReview(demo.getId(), 4L, 9, "宫崎骏的想象力永远是顶级白马车、无脸男，成长的寓言常看常新。");
            insertReview(demo.getId(), 5L, 8, "四层梦境嵌套还能讲得这么清楚，诺兰的叙事控制力恐怖如斯。");
            insertReview(demo.getId(), 6L, 8, "台词密度极高，'让子弹飞一会儿'已成日常用语，越看越有味道。");
            insertReview(demo.getId(), 7L, 9, "细思极恐的设定：当我们发现全世界都是演员时，勇气成了唯一的出口。");
            insertReview(demo.getId(), 8L, 8, "前半段近乎完美，阶级寓言拍得又荒诞又真实。");
            insertReply(demo.getId(), 1L, firstReview.getId(), "自我回复演示：这句台词每次重看都会再被打动一次。");
            log.info("已写入 8 条演示影评 + 1 条演示回复(目标评论 id={})", firstReview.getId());
        }
    }

    private Review insertReview(Long userId, Long movieId, Integer rating, String content) {
        Review review = new Review();
        review.setMovieId(movieId);
        review.setUserId(userId);
        review.setRating(rating);
        review.setContent(content);
        reviewMapper.insert(review);
        return review;
    }

    private void insertReply(Long userId, Long movieId, Long parentId, String content) {
        Review reply = new Review();
        reply.setMovieId(movieId);
        reply.setUserId(userId);
        reply.setRating(null);
        reply.setParentId(parentId);
        reply.setContent(content);
        reviewMapper.insert(reply);
    }
}
