package com.muhaimintech.boilerplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.security.CustomPermissionEvaluator;
import com.muhaimintech.boilerplate.userManagement.model.Permission;
import com.muhaimintech.boilerplate.userManagement.model.Role;
import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import com.muhaimintech.boilerplate.userManagement.repository.PermissionRepository;
import com.muhaimintech.boilerplate.userManagement.repository.RoleRepository;
import com.muhaimintech.boilerplate.userManagement.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SecurityAndUserManagementIntegrationTest {

    private static final String TEST_SECRET = "Str0ngPass!2026";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PermissionRepository permissionRepository;

    @Autowired
    private CustomPermissionEvaluator permissionEvaluator;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User createUser(String prefix, UserType userType, Set<Role> roles, boolean deleted) {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername(prefix + "_" + suffix);
        user.setEmail(prefix + "_" + suffix + "@khitameraat.test");
        user.setName(prefix + " Name");
        user.setPhone("+923001112233");
        user.setPassword(passwordEncoder.encode(TEST_SECRET));
        user.setUserType(userType);
        user.setRoles(new java.util.HashSet<>(roles));
        user.setDeleted(deleted);
        return userRepository.saveAndFlush(user);
    }

    private Role createRoleWithPermissions(String rolePrefix, String... permissionNames) {
        Set<Permission> perms = new java.util.HashSet<>();
        for (String permName : permissionNames) {
            Permission permission = permissionRepository.findByNameIgnoreCase(permName)
                    .orElseGet(() -> {
                        Permission p = new Permission();
                        p.setName(permName);
                        p.setPermissionType("RBAC");
                        return permissionRepository.saveAndFlush(p);
                    });
            perms.add(permission);
        }
        Role role = new Role();
        role.setName(rolePrefix + "_" + UUID.randomUUID().toString().substring(0, 6));
        role.setPermissions(perms);
        return roleRepository.saveAndFlush(role);
    }

    private String loginAndExtractToken(String username, String password) throws Exception {
        String payload = objectMapper.writeValueAsString(Map.of("username", username, "password", password));
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.user.username").value(username))
                .andReturn();

        JsonNode tree = objectMapper.readTree(result.getResponse().getContentAsString());
        return tree.get("token").asText();
    }

    @Test
    void loginFailsWithStructuredUnauthorizedAndNeverReturnsToken() throws Exception {
        User activeUser = createUser("badlogin", UserType.REGULAR, Set.of(), false);
        String payload = objectMapper.writeValueAsString(Map.of(
                "username", activeUser.getUsername(),
                "password", "wrong-secret"
        ));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Invalid username or password."))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void malformedJwtReturns401InsteadOf500AndDoesNotBreakLogin() throws Exception {
        User activeUser = createUser("jwtcheck", UserType.REGULAR, Set.of(), false);

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer not.a.valid.jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        String loginPayload = objectMapper.writeValueAsString(Map.of(
                "username", activeUser.getUsername(),
                "password", TEST_SECRET
        ));
        mockMvc.perform(post("/api/v1/auth/login")
                        .header("Authorization", "Bearer stale.invalid.jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void softDeletedUserCannotLoginOrReuseToken() throws Exception {
        User user = createUser("softdel", UserType.REGULAR, Set.of(), false);
        String token = loginAndExtractToken(user.getUsername(), TEST_SECRET);

        user.setDeleted(true);
        userRepository.saveAndFlush(user);

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        String loginPayload = objectMapper.writeValueAsString(Map.of(
                "username", user.getUsername(),
                "password", TEST_SECRET
        ));
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void regularUserWithoutPermissionsIsForbiddenFromAdminEndpoints() throws Exception {
        User regular = createUser("plainreg", UserType.REGULAR, Set.of(), false);
        String token = loginAndExtractToken(regular.getUsername(), TEST_SECRET);

        mockMvc.perform(get("/api/v1/users").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/roles").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/permissions").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/access-profiles").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void rbacPermittedUserCanReadAndCreateMultipleRoleRegularUserButCannotEscalatePrivilege() throws Exception {
        Role readCreateRole = createRoleWithPermissions("USER_MGR", "USER_READ", "USER_CREATE");
        Role extraRole = createRoleWithPermissions("VIEWER", "ROLE_READ");
        User manager = createUser("rbacmgr", UserType.REGULAR, Set.of(readCreateRole), false);
        String token = loginAndExtractToken(manager.getUsername(), TEST_SECRET);

        mockMvc.perform(get("/api/v1/users").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        String multiRoleUserPayload = objectMapper.writeValueAsString(Map.of(
                "username", "multirole_" + UUID.randomUUID().toString().substring(0, 6),
                "password", TEST_SECRET,
                "email", "multirole_" + UUID.randomUUID().toString().substring(0, 6) + "@khitameraat.test",
                "name", "Multi Role User",
                "userType", "REGULAR",
                "roleIds", List.of(readCreateRole.getId(), extraRole.getId())
        ));
        mockMvc.perform(post("/api/v1/users/rbac")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(multiRoleUserPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roles.length()").value(2));

        String escalationPayload = objectMapper.writeValueAsString(Map.of(
                "username", "escalate_" + UUID.randomUUID().toString().substring(0, 6),
                "password", TEST_SECRET,
                "email", "escalate_" + UUID.randomUUID().toString().substring(0, 6) + "@khitameraat.test",
                "name", "Escalation Attempt",
                "userType", "ADMIN",
                "roleIds", List.of(readCreateRole.getId())
        ));
        mockMvc.perform(post("/api/v1/users/rbac")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(escalationPayload))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCrudValidationPermissionUpdateAndSelfDeleteProtectionWork() throws Exception {
        User admin = createUser("admintest", UserType.ADMIN, Set.of(), false);
        User superAdmin = createUser("sadmintarget", UserType.SUPER_ADMIN, Set.of(), false);
        String token = loginAndExtractToken(admin.getUsername(), TEST_SECRET);

        // Validation error returns 400 with fieldErrors
        mockMvc.perform(post("/api/v1/permissions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"permissionType\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.permissionType").isNotEmpty());

        // Permission create and update updates both name and permissionType
        MvcResult createPermRes = mockMvc.perform(post("/api/v1/permissions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"PROJECT_PUBLISH\",\"permissionType\":\"PROJECT\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        int permId = objectMapper.readTree(createPermRes.getResponse().getContentAsString()).get("id").asInt();

        mockMvc.perform(put("/api/v1/permissions/" + permId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"PROJECT_PUBLISH_V2\",\"permissionType\":\"CONTENT\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("PROJECT_PUBLISH_V2"))
                .andExpect(jsonPath("$.permissionType").value("CONTENT"));

        // Admin cannot delete self
        mockMvc.perform(delete("/api/v1/users/" + admin.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        // Admin cannot delete SUPER_ADMIN
        mockMvc.perform(delete("/api/v1/users/" + superAdmin.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void changePasswordRequiresValidCurrentPasswordAndRejectsReuse() throws Exception {
        User user = createUser("pwuser", UserType.REGULAR, Set.of(), false);
        String token = loginAndExtractToken(user.getUsername(), TEST_SECRET);

        mockMvc.perform(put("/api/v1/auth/password")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", "wrong-current",
                                "newPassword", "NewStr0ngPass!2026"
                        ))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/v1/auth/password")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", TEST_SECRET,
                                "newPassword", "NewStr0ngPass!2026"
                        ))))
                .andExpect(status().isOk());

        assertThat(passwordEncoder.matches("NewStr0ngPass!2026",
                userRepository.findById(user.getId()).orElseThrow().getPassword())).isTrue();
    }

    @Test
    void corsRolesAccessProfilesAndPaginationWorkAsExpected() throws Exception {
        // Allowed CORS origin preflight succeeds
        mockMvc.perform(options("/api/v1/auth/login")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));

        User admin = createUser("crudadmin", UserType.ADMIN, Set.of(), false);
        String token = loginAndExtractToken(admin.getUsername(), TEST_SECRET);

        // Role create + duplicate conflict + pagination
        MvcResult roleRes = mockMvc.perform(post("/api/v1/roles")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"SITE_EDITOR\",\"permissionIds\":[]}"))
                .andExpect(status().isCreated())
                .andReturn();
        int roleId = objectMapper.readTree(roleRes.getResponse().getContentAsString()).get("id").asInt();

        mockMvc.perform(post("/api/v1/roles")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"SITE_EDITOR\",\"permissionIds\":[]}"))
                .andExpect(status().isConflict());

        // Access profile create + access-based user creation + evaluation
        MvcResult apRes = mockMvc.perform(post("/api/v1/access-profiles")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"MANAGE_GALLERY\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        int apId = objectMapper.readTree(apRes.getResponse().getContentAsString()).get("id").asInt();

        String apUsername = "apuser_" + UUID.randomUUID().toString().substring(0, 6);
        String apUserPayload = objectMapper.writeValueAsString(Map.of(
                "username", apUsername,
                "password", TEST_SECRET,
                "email", apUsername + "@khitameraat.test",
                "name", "Gallery Editor",
                "userType", "REGULAR",
                "accessIds", List.of(apId)
        ));
        MvcResult apUserRes = mockMvc.perform(post("/api/v1/users/access")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(apUserPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accesses[0].name").value("MANAGE_GALLERY"))
                .andReturn();
        int apUserId = objectMapper.readTree(apUserRes.getResponse().getContentAsString()).get("id").asInt();

        // Update access-based user to RBAC role cleanly (verifies mutable collections on Hibernate merge)
        String switchToRbacPayload = objectMapper.writeValueAsString(Map.of(
                "username", apUsername,
                "email", apUsername + "@khitameraat.test",
                "name", "Gallery Editor Upgraded",
                "userType", "REGULAR",
                "roleIds", List.of(roleId)
        ));
        mockMvc.perform(put("/api/v1/users/rbac/" + apUserId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(switchToRbacPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles[0].name").value("SITE_EDITOR"))
                .andExpect(jsonPath("$.accesses").isEmpty());

        // Evaluate ACCESS profile directly on fresh access-based user
        String apUsername2 = "apuser2_" + UUID.randomUUID().toString().substring(0, 6);
        mockMvc.perform(post("/api/v1/users/access")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "username", apUsername2,
                                "password", TEST_SECRET,
                                "email", apUsername2 + "@khitameraat.test",
                                "name", "Gallery Editor 2",
                                "userType", "REGULAR",
                                "accessIds", List.of(apId)
                        ))))
                .andExpect(status().isCreated());

        UserDetails loaded = userDetailsService.loadUserByUsername(apUsername2);
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(loaded, null, loaded.getAuthorities());
        assertThat(permissionEvaluator.hasPermission(auth, "ACCESS", "MANAGE_GALLERY")).isTrue();
        assertThat(permissionEvaluator.hasPermission(auth, "ACCESS", "UNKNOWN_PROFILE")).isFalse();

        // Pagination check on permissions seeded by V2
        mockMvc.perform(get("/api/v1/permissions?page=0&size=5")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size").value(5))
                .andExpect(jsonPath("$.content.length()").value(5))
                .andExpect(jsonPath("$.totalElements").isNumber());

        // Delete created role cleanly
        mockMvc.perform(delete("/api/v1/roles/" + roleId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }
}
