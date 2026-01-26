package com.gamespace.apigateway.security;

import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {
    private final String secret;
    private final long expiresMinutes;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiresMinutes}") long expiresMinutes) {
        this.secret = secret;
        this.expiresMinutes = expiresMinutes;
    }

    public String generateToken(String userId, String username) {
        long now = System.currentTimeMillis();
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Jwts.builder()
                .setSubject(userId)
                .claim("username", username)
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + expiresMinutes * 60_000))
            .signWith(Keys.hmacShaKeyFor(keyBytes), SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims parseToken(String token) {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Jwts.parser()
            .setSigningKey(Keys.hmacShaKeyFor(keyBytes))
                .parseClaimsJws(token)
                .getBody();
    }
}
