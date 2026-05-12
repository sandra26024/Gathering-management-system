package com.rwanda.gms.controller;

import com.rwanda.gms.dto.VendorDto;
import com.rwanda.gms.entity.Vendor;
import com.rwanda.gms.service.VendorService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/vendors")
public class VendorController {

    private final VendorService vendorService;

    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    @PostMapping
    public ResponseEntity<VendorDto.Response> create(@Valid @RequestBody VendorDto.CreateRequest request) {
        return ResponseEntity.ok(vendorService.create(request));
    }

    @GetMapping
    public ResponseEntity<Page<VendorDto.Response>> getAll(@RequestParam(required = false) String name,
                                                            @RequestParam(required = false) Vendor.VendorType type,
                                                            Pageable pageable) {
        if (name != null) return ResponseEntity.ok(vendorService.search(name, pageable));
        if (type != null) return ResponseEntity.ok(vendorService.getByType(type, pageable));
        return ResponseEntity.ok(vendorService.getAll(pageable));
    }

    @GetMapping("/{vendorId}")
    public ResponseEntity<VendorDto.Response> getById(@PathVariable UUID vendorId) {
        return ResponseEntity.ok(vendorService.getById(vendorId));
    }

    @PutMapping("/{vendorId}")
    public ResponseEntity<VendorDto.Response> update(@PathVariable UUID vendorId,
                                                      @Valid @RequestBody VendorDto.CreateRequest request) {
        return ResponseEntity.ok(vendorService.update(vendorId, request));
    }

    @DeleteMapping("/{vendorId}")
    public ResponseEntity<Void> delete(@PathVariable UUID vendorId) {
        vendorService.delete(vendorId);
        return ResponseEntity.noContent().build();
    }
}
