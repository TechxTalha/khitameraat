package com.muhaimintech.boilerplate.userManagement.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.AccessProfileRequestDto;
import com.muhaimintech.boilerplate.userManagement.dto.AccessProfileResponseDto;
import com.muhaimintech.boilerplate.userManagement.model.AccessProfile;
import com.muhaimintech.boilerplate.userManagement.repository.AccessProfileRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccessProfileService {

    private final AccessProfileRepository accessProfileRepository;

    public AccessProfileService(AccessProfileRepository accessProfileRepository) {
        this.accessProfileRepository = accessProfileRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<AccessProfileResponseDto> getAllAccessProfiles(Pageable pageable) {
        return PagedResponse.from(
                accessProfileRepository.findAll(pageable).map(AccessProfileResponseDto::from)
        );
    }

    @Transactional(readOnly = true)
    public AccessProfileResponseDto getAccessProfileById(Integer id) {
        AccessProfile profile = accessProfileRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Access profile not found."));
        return AccessProfileResponseDto.from(profile);
    }

    @Transactional
    public AccessProfileResponseDto createAccessProfile(AccessProfileRequestDto request) {
        String name = request.name().trim();
        accessProfileRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Access profile with this name already exists.");
        });

        AccessProfile profile = new AccessProfile();
        profile.setName(name);
        return AccessProfileResponseDto.from(accessProfileRepository.save(profile));
    }

    @Transactional
    public AccessProfileResponseDto updateAccessProfile(Integer id, AccessProfileRequestDto request) {
        AccessProfile existing = accessProfileRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Access profile not found."));

        String name = request.name().trim();
        accessProfileRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Another access profile with this name already exists.");
                });

        existing.setName(name);
        return AccessProfileResponseDto.from(accessProfileRepository.save(existing));
    }

    @Transactional
    public void deleteAccessProfile(Integer id) {
        if (!accessProfileRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Access profile not found.");
        }
        accessProfileRepository.deleteById(id);
    }
}
