package com.muhaimintech.boilerplate.security;

import com.muhaimintech.boilerplate.userManagement.model.AccessProfile;
import com.muhaimintech.boilerplate.userManagement.model.Permission;
import com.muhaimintech.boilerplate.userManagement.model.Role;
import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Authenticated Spring Security principal backed by an active {@link User}.
 */
public class AuthenticatedUserPrincipal implements UserDetails {

    private final Integer id;
    private final String username;
    private final String password;
    private final String email;
    private final String name;
    private final UserType userType;
    private final boolean enabled;
    private final Set<String> rbacPermissions;
    private final Set<String> accessProfiles;
    private final Collection<? extends GrantedAuthority> authorities;

    private AuthenticatedUserPrincipal(
            Integer id,
            String username,
            String password,
            String email,
            String name,
            UserType userType,
            boolean enabled,
            Set<String> rbacPermissions,
            Set<String> accessProfiles,
            Collection<? extends GrantedAuthority> authorities
    ) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.email = email;
        this.name = name;
        this.userType = userType;
        this.enabled = enabled;
        this.rbacPermissions = rbacPermissions;
        this.accessProfiles = accessProfiles;
        this.authorities = authorities;
    }

    public static AuthenticatedUserPrincipal fromUser(User user) {
        UserType resolvedType = user.getUserType() != null ? user.getUserType() : UserType.REGULAR;
        Set<GrantedAuthority> granted = new HashSet<>();
        granted.add(new SimpleGrantedAuthority("ROLE_" + resolvedType.name()));

        Set<String> rbacPerms = new HashSet<>();
        if (user.getRoles() != null) {
            for (Role role : user.getRoles()) {
                if (role.getName() != null && !role.getName().isBlank()) {
                    granted.add(new SimpleGrantedAuthority("ROLE_" + role.getName().trim().toUpperCase(Locale.ROOT)));
                }
                if (role.getPermissions() != null) {
                    for (Permission permission : role.getPermissions()) {
                        if (permission.getName() != null && !permission.getName().isBlank()) {
                            String normalized = permission.getName().trim().toUpperCase(Locale.ROOT);
                            rbacPerms.add(normalized);
                            granted.add(new SimpleGrantedAuthority(normalized));
                        }
                    }
                }
            }
        }

        Set<String> accesses = user.getAccesses() == null
                ? Collections.emptySet()
                : user.getAccesses().stream()
                .map(AccessProfile::getName)
                .filter(n -> n != null && !n.isBlank())
                .map(n -> n.trim().toUpperCase(Locale.ROOT))
                .collect(Collectors.toUnmodifiableSet());

        for (String access : accesses) {
            granted.add(new SimpleGrantedAuthority("ACCESS_" + access));
        }

        return new AuthenticatedUserPrincipal(
                user.getId(),
                user.getUsername(),
                user.getPassword(),
                user.getEmail(),
                user.getName(),
                resolvedType,
                !user.isDeleted(),
                Collections.unmodifiableSet(rbacPerms),
                accesses,
                Collections.unmodifiableSet(granted)
        );
    }

    public Integer getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getName() {
        return name;
    }

    public UserType getUserType() {
        return userType;
    }

    public boolean hasRbacPermission(String permission) {
        return permission != null && rbacPermissions.contains(permission.trim().toUpperCase(Locale.ROOT));
    }

    public boolean hasAccessProfile(String accessName) {
        return accessName != null && accessProfiles.contains(accessName.trim().toUpperCase(Locale.ROOT));
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
