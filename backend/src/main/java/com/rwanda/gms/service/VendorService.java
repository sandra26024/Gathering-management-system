package com.rwanda.gms.service;

import com.rwanda.gms.dto.VendorDto;
import com.rwanda.gms.entity.Vendor;
import com.rwanda.gms.repository.VendorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class VendorService {

    private final VendorRepository vendorRepository;

    public VendorService(VendorRepository vendorRepository) {
        this.vendorRepository = vendorRepository;
    }

    public VendorDto.Response create(VendorDto.CreateRequest request) {
        Vendor vendor = Vendor.builder()
                .vendorName(request.getVendorName())
                .vendorType(request.getVendorType())
                .contactPerson(request.getContactPerson())
                .email(request.getEmail())
                .phone(request.getPhone())
                .location(request.getLocation())
                .websiteUrl(request.getWebsiteUrl())
                .bankAccount(request.getBankAccount())
                .mobileMoney(request.getMobileMoney())
                .mobileMoneyType(request.getMobileMoneyType())
                .notes(request.getNotes())
                .build();
        return VendorDto.Response.from(vendorRepository.save(vendor));
    }

    public Page<VendorDto.Response> getAll(Pageable pageable) {
        return vendorRepository.findAll(pageable).map(VendorDto.Response::from);
    }

    public Page<VendorDto.Response> getByType(Vendor.VendorType type, Pageable pageable) {
        return vendorRepository.findByVendorType(type, pageable).map(VendorDto.Response::from);
    }

    public Page<VendorDto.Response> search(String name, Pageable pageable) {
        return vendorRepository.findByVendorNameContainingIgnoreCase(name, pageable).map(VendorDto.Response::from);
    }

    public VendorDto.Response getById(UUID vendorId) {
        return VendorDto.Response.from(findById(vendorId));
    }

    public VendorDto.Response update(UUID vendorId, VendorDto.CreateRequest request) {
        Vendor vendor = findById(vendorId);
        vendor.setVendorName(request.getVendorName());
        vendor.setVendorType(request.getVendorType());
        vendor.setContactPerson(request.getContactPerson());
        vendor.setEmail(request.getEmail());
        vendor.setPhone(request.getPhone());
        vendor.setLocation(request.getLocation());
        vendor.setWebsiteUrl(request.getWebsiteUrl());
        vendor.setNotes(request.getNotes());
        return VendorDto.Response.from(vendorRepository.save(vendor));
    }

    public void delete(UUID vendorId) {
        vendorRepository.delete(findById(vendorId));
    }

    private Vendor findById(UUID vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new IllegalArgumentException("Vendor not found: " + vendorId));
    }
}
