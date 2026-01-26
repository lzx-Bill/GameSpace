package com.gamespace.games.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

/**
 * MongoDB 审计配置
 */
@Configuration
@EnableMongoAuditing
public class MongoAuditingConfig {
}
