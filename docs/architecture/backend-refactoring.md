# 后端重构说明

## 重构内容

将原来的 **每个游戏一个独立 Maven 模块** 的设计改为 **所有游戏统一放在一个 `games` 模块** 的设计。

## 重构前的结构

```
apps/backend/
├── pom.xml
├── api-gateway/
├── game-core/
├── shared/
└── games/
    └── snake/              # 独立的 Maven 模块
        ├── pom.xml
        └── src/main/java/com/gamespace/snake/
```

**问题**：
- 每个游戏都要创建独立的 Maven 模块
- 父 pom.xml 需要逐个添加 `<module>`
- 依赖管理复杂
- 构建时间增加

## 重构后的结构

```
apps/backend/
├── pom.xml               # 父 POM，包含 games 模块
├── api-gateway/
├── game-core/
├── shared/
└── games/                # 统一的游戏模块
    ├── pom.xml          # 游戏模块 POM
    └── src/main/java/com/gamespace/games/
        ├── snake/       # 贪吃蛇游戏（子包）
        │   ├── controller/
        │   ├── service/
        │   ├── repository/
        │   ├── model/
        │   └── dto/
        └── [future-game]/  # 未来的游戏
```

**优势**：
- ✅ 所有游戏共享一个 Maven 模块
- ✅ 添加新游戏只需创建新包，无需修改 pom.xml
- ✅ 依赖管理统一，只在 games/pom.xml 中定义
- ✅ 构建更快，减少模块数量
- ✅ 游戏间可以共享代码（在 games 模块内）

## 包命名规范

所有游戏按以下结构组织：

```
com.gamespace.games.{game-name}/
├── controller/      # REST 控制器
├── service/         # 业务逻辑
├── repository/      # 数据访问
├── model/          # 实体模型
└── dto/            # 数据传输对象
```

示例：
- `com.gamespace.games.snake.*` - 贪吃蛇
- `com.gamespace.games.tetris.*` - 俄罗斯方块（未来）
- `com.gamespace.games.puzzle.*` - 拼图游戏（未来）

## Maven 配置

### 父 POM (apps/backend/pom.xml)

```xml
<modules>
  <module>api-gateway</module>
  <module>game-core</module>
  <module>shared</module>
  <module>games</module>  <!-- 统一的游戏模块 -->
</modules>
```

### Games 模块 POM (apps/backend/games/pom.xml)

```xml
<parent>
  <groupId>com.gamespace</groupId>
  <artifactId>backend</artifactId>
  <version>0.0.1-SNAPSHOT</version>
</parent>

<artifactId>games</artifactId>
<packaging>jar</packaging>

<dependencies>
  <dependency>
    <groupId>com.gamespace</groupId>
    <artifactId>game-core</artifactId>
  </dependency>
  <dependency>
    <groupId>com.gamespace</groupId>
    <artifactId>shared</artifactId>
  </dependency>
  <!-- Spring Boot 依赖 -->
</dependencies>
```

## 添加新游戏流程

### 旧方式（重构前）
1. 创建 `apps/backend/games/{game-name}/` 目录
2. 创建 `pom.xml` 配置 Maven 模块
3. 在父 `pom.xml` 添加 `<module>games/{game-name}</module>`
4. 创建 Java 代码
5. 配置依赖关系

### 新方式（重构后）
1. 创建 `apps/backend/games/src/main/java/com/gamespace/games/{game-name}/` 包
2. 创建 Java 代码（controller, service, model, dto, repository）
3. **完成！无需修改任何 POM 文件**

## 文档更新

已更新以下文档以反映新结构：
- [docs/games/snake/README.md](../../games/snake/README.md)
- [docs/games/snake/DEVELOPMENT_SUMMARY.md](../../games/snake/DEVELOPMENT_SUMMARY.md)

## 代码示例

### 控制器示例

```java
package com.gamespace.games.snake.controller;

@RestController
@RequestMapping("/api/games/snake")
public class SnakeGameController {
    // ...
}
```

### 服务示例

```java
package com.gamespace.games.snake.service;

@Service
public class SnakeGameService {
    // ...
}
```

## 注意事项

1. **包名规范**：所有游戏必须使用 `com.gamespace.games.{game-name}` 作为根包
2. **依赖注入**：所有游戏的 Bean 都在同一个模块中，可以相互注入
3. **MongoDB 集合**：每个游戏使用独立的集合名（如 `snake_details`）
4. **API 路径**：统一使用 `/api/games/{game-name}/` 前缀

## 迁移清单

- [x] 创建统一的 `games` 模块
- [x] 迁移 `snake` 游戏代码到新包结构
- [x] 更新父 `pom.xml`
- [x] 删除旧的 `games/snake` 独立模块
- [x] 更新相关文档

---

**重构完成时间**：2026-01-26  
**重构原因**：简化项目结构，降低维护成本
