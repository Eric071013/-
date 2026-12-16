package com.moviereview.common;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class ResultTest {
    @Test
    void successShouldCarryData() {
        Result<String> r = Result.success("hello");
        assertEquals(200, r.getCode());
        assertEquals("操作成功", r.getMessage());
        assertEquals("hello", r.getData());
    }

    @Test
    void failShouldReturnNullData() {
        Result<String> r = Result.fail(ResultCode.UNAUTHORIZED, "请先登录");
        assertEquals(401, r.getCode());
        assertEquals("请先登录", r.getMessage());
        assertNull(r.getData());
    }
}
