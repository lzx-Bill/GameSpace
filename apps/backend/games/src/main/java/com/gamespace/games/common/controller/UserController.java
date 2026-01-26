package com.gamespace.games.common.controller;

import com.gamespace.games.common.dto.UpdateProfileRequest;
import com.gamespace.games.common.dto.UserProfileResponse;
import com.gamespace.games.common.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    
    private final UserService userService;
    
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getCurrentUserProfile(
        @RequestHeader("X-User-Id") String userId
    ) {
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }
    
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(
        @RequestHeader("X-User-Id") String userId,
        @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(userService.updateUserProfile(userId, request));
    }
    
    @GetMapping("/{userId}/profile")
    public ResponseEntity<UserProfileResponse> getUserProfile(@PathVariable String userId) {
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }
}
