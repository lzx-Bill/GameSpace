package com.gamespace.apigateway.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String nickname;
    private String bio;
    private String avatar;
}
