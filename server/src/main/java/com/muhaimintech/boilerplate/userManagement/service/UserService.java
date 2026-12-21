package com.muhaimintech.boilerplate.userManagement.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.security.AuthenticatedUserPrincipal;
import com.muhaimintech.boilerplate.userManagement.dto.ChangePasswordDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserRequestAPDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserRequestRBACDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserResponseDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserUpsertPayload;
import com.muhaimintech.boilerplate.userManagement.model.AccessProfile;
import com.muhaimintech.boilerplate.userManagement.model.Role;
import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import com.muhaimintech.boilerplate.userManagement.repository.AccessProfileRepository;
import com.muhaimintech.boilerplate.userManagement.repository.RoleRepository;
import com.muhaimintech.boilerplate.userManagement.repository.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Set;

@Service
public class UserService {

    private static final int MIN_PASSWORD_LENGTH = 8;

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AccessProfileRepository accessProfileRepository;

    public UserService(
            PasswordEncoder passwordEncoder,
            UserRepository userRepository,
            RoleRepository roleRepository,
            AccessProfileRepository accessProfileRepository
    ) {
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.accessProfileRepository = accessProfileRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserResponseDto> getAllUsers(Pageable pageable) {
        return PagedResponse.from(
                userRepository.findAllByIsDeletedFalse(pageable).map(UserResponseDto::from)
        );
    }

    @Transactional(readOnly = true)
    public UserResponseDto getUserById(Integer id) {
        User user = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        return UserResponseDto.from(user);
    }

    @Transactional(readOnly = true)
    public UserResponseDto getByUsername(String username) {
        User user = userRepository.findByUsernameAndIsDeletedFalse(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        return UserResponseDto.from(user);
    }

    @Transactional
    public void deleteUser(Integer id, String callerUsername) {
        User target = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if (callerUsername != null && callerUsername.equalsIgnoreCase(target.getUsername())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot delete your own account.");
        }

        assertCallerCanManage(target.getUserType());

        target.setDeleted(true);
        userRepository.save(target);
    }

    @Transactional
    public UserResponseDto createRoleBasedUser(UserRequestRBACDto request) {
        Set<Role> roles = resolveRoles(request.getRoleIds());

        User user = new User();
        applyUserPayload(user, request, true);
        user.setRoles(roles);
        user.setAccesses(new HashSet<>());
        user.setDeleted(false);

        return UserResponseDto.from(userRepository.save(user));
    }

    @Transactional
    public UserResponseDto updateRoleBasedUser(Integer id, UserRequestRBACDto request) {
        User existing = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        Set<Role> roles = resolveRoles(request.getRoleIds());
        applyUserPayload(existing, request, false);
        existing.setRoles(roles);
        existing.setAccesses(new HashSet<>());

        return UserResponseDto.from(userRepository.save(existing));
    }

    @Transactional
    public UserResponseDto createAccessBasedUser(UserRequestAPDto request) {
        Set<AccessProfile> accesses = resolveAccessProfiles(request.getAccessIds());

        User user = new User();
        applyUserPayload(user, request, true);
        user.setRoles(new HashSet<>());
        user.setAccesses(accesses);
        user.setDeleted(false);

        return UserResponseDto.from(userRepository.save(user));
    }

    @Transactional
    public UserResponseDto updateAccessBasedUser(Integer id, UserRequestAPDto request) {
        User existing = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        Set<AccessProfile> accesses = resolveAccessProfiles(request.getAccessIds());
        applyUserPayload(existing, request, false);
        existing.setRoles(new HashSet<>());
        existing.setAccesses(accesses);

        return UserResponseDto.from(userRepository.save(existing));
    }

    @Transactional
    public void changePassword(String username, ChangePasswordDto request) {
        User user = userRepository.findByUsernameAndIsDeletedFalse(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must differ from current password.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private void applyUserPayload(User user, UserUpsertPayload request, boolean isCreate) {
        String username = request.getUsername().trim();
        String email = request.getEmail().trim();

        if (isCreate) {
            validateUniqueForCreate(email, username);
            validatePassword(request.getPassword(), true);
        } else {
            assertCallerCanManage(user.getUserType());
            validateUniqueForUpdate(email, username, user.getId());
            validatePassword(request.getPassword(), false);
        }

        UserType targetType = (request.getUserType() == null || request.getUserType().isBlank())
                ? (isCreate ? UserType.REGULAR : user.getUserType())
                : UserType.fromValue(request.getUserType());
        assertCallerCanManage(targetType);

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        user.setUsername(username);
        user.setEmail(email);
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setName(request.getName().trim());
        user.setUserType(targetType);
    }

    private void validatePassword(String rawPassword, boolean required) {
        if (rawPassword == null || rawPassword.isBlank()) {
            if (required) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is required.");
            }
            return;
        }
        if (rawPassword.length() < MIN_PASSWORD_LENGTH) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must be at least " + MIN_PASSWORD_LENGTH + " characters."
            );
        }
    }

    private Set<Role> resolveRoles(Set<Integer> roleIds) {
        Set<Role> roles = new HashSet<>(roleRepository.findAllById(roleIds));
        if (roles.size() != roleIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more role IDs are invalid.");
        }
        return roles;
    }

    private Set<AccessProfile> resolveAccessProfiles(Set<Integer> accessIds) {
        Set<AccessProfile> accesses = new HashSet<>(accessProfileRepository.findAllById(accessIds));
        if (accesses.size() != accessIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more access profile IDs are invalid.");
        }
        return accesses;
    }

    private void validateUniqueForCreate(String email, String username) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use.");
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already in use.");
        }
    }

    private void validateUniqueForUpdate(String email, String username, Integer userId) {
        userRepository.findByEmailIgnoreCase(email)
                .filter(u -> !u.getId().equals(userId))
                .ifPresent(u -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use.");
                });

        userRepository.findByUsernameIgnoreCase(username)
                .filter(u -> !u.getId().equals(userId))
                .ifPresent(u -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already in use.");
                });
    }

    private void assertCallerCanManage(UserType targetType) {
        if (targetType == null || targetType == UserType.REGULAR) {
            return;
        }
        UserType callerType = resolveCallerUserType();
        if (targetType == UserType.SUPER_ADMIN && callerType != UserType.SUPER_ADMIN) {
            throw new AccessDeniedException("Only SUPER_ADMIN can manage SUPER_ADMIN accounts.");
        }
        if (targetType == UserType.ADMIN && callerType != UserType.ADMIN && callerType != UserType.SUPER_ADMIN) {
            throw new AccessDeniedException("Only ADMIN or SUPER_ADMIN can manage ADMIN accounts.");
        }
    }

    private UserType resolveCallerUserType() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return UserType.REGULAR;
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof AuthenticatedUserPrincipal authUser) {
            return authUser.getUserType();
        }
        return userRepository.findByUsernameAndIsDeletedFalse(auth.getName())
                .map(User::getUserType)
                .orElse(UserType.REGULAR);
    }
}
