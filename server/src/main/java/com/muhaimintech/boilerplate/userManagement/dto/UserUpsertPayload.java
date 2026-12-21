package com.muhaimintech.boilerplate.userManagement.dto;

public interface UserUpsertPayload {
    String getUsername();
    String getPassword();
    String getEmail();
    String getPhone();
    String getName();
    String getUserType();
}
