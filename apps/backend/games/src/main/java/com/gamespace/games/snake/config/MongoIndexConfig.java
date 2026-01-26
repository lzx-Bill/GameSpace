package com.gamespace.games.snake.config;

import com.mongodb.client.MongoCollection;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

/**
 * MongoDB 索引初始化配置
 * 在应用启动时自动创建索引
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MongoIndexConfig implements CommandLineRunner {
    
    private final MongoTemplate mongoTemplate;
    
    @Override
    public void run(String... args) {
        createSnakeDetailsIndexes();
        log.info("MongoDB indexes for snake_details collection created successfully");
    }
    
    /**
     * 创建 snake_details 集合的索引
     */
    private void createSnakeDetailsIndexes() {
        MongoCollection<Document> collection = mongoTemplate.getCollection("snake_details");
        
        // 1. recordId 唯一索引（用于关联查询）
        collection.createIndex(
            new Document("recordId", 1),
            new com.mongodb.client.model.IndexOptions().unique(true)
        );
        log.info("Created unique index on snake_details.recordId");
        
        // 2. difficulty 索引（用于按难度统计）
        collection.createIndex(new Document("difficulty", 1));
        log.info("Created index on snake_details.difficulty");
        
        // 3. endReason 索引（用于分析游戏结束原因）
        collection.createIndex(new Document("endReason", 1));
        log.info("Created index on snake_details.endReason");
    }
}
