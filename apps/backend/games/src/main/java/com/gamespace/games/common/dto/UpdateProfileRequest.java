package com.gamespace.games.common.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String nickname;
    private String bio;
    private String avatar;
}
