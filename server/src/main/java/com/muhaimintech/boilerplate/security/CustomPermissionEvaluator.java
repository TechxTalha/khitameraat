package com.muhaimintech.boilerplate.security;

import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import com.muhaimintech.boilerplate.userManagement.repository.UserRepository;
import org.springframework.security.access.PermissionEvaluator;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.io.Serializable;

@Service
public class CustomPermissionEvaluator implements PermissionEvaluator {

    private final UserRepository userRepository;

    public CustomPermissionEvaluator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public boolean hasPermission(Authentication authentication, Object accessType, Object permission) {
        if (authentication == null || !authentication.isAuthenticated() || !(accessType instanceof String type)) {
            return false;
        }
        String perm = String.valueOf(permission);
        Object principal = authentication.getPrincipal();

        if (principal instanceof AuthenticatedUserPrincipal authUser) {
            return evaluatePrincipal(authUser, type, perm);
        }

        // Fallback for mock/test UserDetails principals
        if (principal instanceof org.springframework.security.core.userdetails.UserDetails userDetails) {
            User user = userRepository.findByUsernameAndIsDeletedFalse(userDetails.getUsername()).orElse(null);
            if (user == null || user.isDeleted()) {
                return false;
            }
            return evaluatePrincipal(AuthenticatedUserPrincipal.fromUser(user), type, perm);
        }

        return false;
    }

    private boolean evaluatePrincipal(AuthenticatedUserPrincipal authUser, String type, String permission) {
        if (!authUser.isEnabled()) {
            return false;
        }
        if (authUser.getUserType() == UserType.ADMIN || authUser.getUserType() == UserType.SUPER_ADMIN) {
            return true;
        }
        if ("ACCESS".equalsIgnoreCase(type)) {
            return authUser.hasAccessProfile(permission);
        }
        if ("RBAC".equalsIgnoreCase(type)) {
            return authUser.hasRbacPermission(permission);
        }
        return false;
    }

    @Override
    public boolean hasPermission(Authentication authentication, Serializable targetId, String targetType, Object permission) {
        return false;
    }
}
