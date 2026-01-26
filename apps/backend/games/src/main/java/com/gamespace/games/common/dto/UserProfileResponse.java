package com.gamespace.games.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private String id;
    private String username;
    private String nickname;
    private String bio;
    private String avatar;
    private Instant createdAt;
    private Instant updatedAt;
}
