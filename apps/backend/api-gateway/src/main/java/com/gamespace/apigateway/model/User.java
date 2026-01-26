package com.gamespace.apigateway.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String username;
    private String passwordHash;
    private String nickname;  // 昵称
    private String bio;       // 个人简介
    private String avatar;    // 头像URL
    private Instant createdAt;
    private Instant updatedAt;
}
