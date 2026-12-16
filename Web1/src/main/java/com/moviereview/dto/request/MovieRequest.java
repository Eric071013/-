package com.moviereview.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data

public class MovieRequest {

    @NotBlank(message="片名不能为空")
    @Size(max=100,message="片名最长100个字符")
    private String title;

    @NotBlank(message = "导演不能为空")
    @Size(max = 50, message = "导演名最长 50 个字符")
    private String director;

    @NotNull(message = "上映年份不能为空")
    @Min(value = 1900, message = "上映年份不早于 1900")
    @Max(value = 2100, message = "上映年份不晚于 2100")
    private Integer releaseYear;

    @Size(max = 50, message = "影片类型最长 50 个字符")
    private String genre;

    @Size(max = 1000, message = "剧情简介最长 1000 个字符")
    private String synopsis;

    @Min(value = 1, message = "评分最低 1 分")
    @Max(value = 10, message = "评分最高 10 分")
    private Integer myRating;

    @Size(max = 500, message = "短评最长 500 个字符")
    private String myComment;
}
