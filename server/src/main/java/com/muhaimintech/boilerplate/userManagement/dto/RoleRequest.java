package com.muhaimintech.boilerplate.userManagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;

public class RoleRequest {

    @NotBlank(message = "Role name is required.")
    @Size(max = 255, message = "Role name must not exceed 255 characters.")
    private String name;

    @NotNull(message = "permissionIds is required.")
    private Set<Integer> permissionIds;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Set<Integer> getPermissionIds() {
        return permissionIds;
    }

    public void setPermissionIds(Set<Integer> permissionIds) {
        this.permissionIds = permissionIds;
    }
}
