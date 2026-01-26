package com.gamespace.apigateway.controller;

import com.gamespace.apigateway.dto.UpdateProfileRequest;
import com.gamespace.apigateway.dto.UserProfileResponse;
import com.gamespace.apigateway.service.UserService;
import com.gamespace.apigateway.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    
    private final UserService userService;
    
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getCurrentUserProfile() {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }
    
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(@RequestBody UpdateProfileRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(userService.updateUserProfile(userId, request));
    }
    
    @GetMapping("/{userId}/profile")
    public ResponseEntity<UserProfileResponse> getUserProfile(@PathVariable String userId) {
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }
}
