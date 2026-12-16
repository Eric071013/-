package com.moviereview.common;

import lombok.Getter;

import java.util.List;

@Getter
public class PageResult<T>{
    private final long page;
    private final long size;
    private final long total;
    private final List<T> list;

    public PageResult(long page,long size,long total,List<T> list){
        this.page = page;
        this.size = size;
        this.total = total;
        this.list = list;
    }

    public long getTotalPages(){
        if(size<=0){
            return 0;
        }
        return(total+size-1)/size;
    }
}