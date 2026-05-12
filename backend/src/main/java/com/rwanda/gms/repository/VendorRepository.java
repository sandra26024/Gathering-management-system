package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface VendorRepository extends JpaRepository<Vendor, UUID> {
    Page<Vendor> findByVendorType(Vendor.VendorType type, Pageable pageable);
    Page<Vendor> findByVendorNameContainingIgnoreCase(String name, Pageable pageable);
}
