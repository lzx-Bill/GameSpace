package com.gamespace.games.common.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * 用户信息模型（只读，从 users 集合读取）
 */
@Data
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String username;
    private String passwordHash;
    private String nickname;
    private String bio;
    private String avatar;
    private Instant createdAt;
    private Instant updatedAt;
}
