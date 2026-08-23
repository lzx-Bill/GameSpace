package com.gamespace.games.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 通用游戏记录提交请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitGameRecordRequest {
    
    @NotBlank(message = "游戏类型不能为空")
    private String gameType;
    
    @NotNull(message = "得分不能为空")
    @PositiveOrZero(message = "得分必须大于或等于0")
    private Integer score;
    
    @PositiveOrZero(message = "时长必须大于或等于0")
    private Long duration;
    
    private String extraData;
}
