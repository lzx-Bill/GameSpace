package com.gamespace.games.common.util;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import java.util.List;

import org.junit.After;
import org.junit.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

public class SecurityUtilsTest {
    @After
    public void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    public void readsOnlyAuthenticatedPrincipal() {
        assertNull(SecurityUtils.getCurrentUserId());

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("user-42", null, List.of()));

        assertEquals("user-42", SecurityUtils.getCurrentUserId());
    }
}
