package com.rwanda.gms.dto;

import com.rwanda.gms.entity.Vendor;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class VendorDto {

    public static class CreateRequest {
        @NotBlank private String vendorName;
        private Vendor.VendorType vendorType;
        private String contactPerson;
        private String email;
        private String phone;
        private String location;
        private String websiteUrl;
        private String bankAccount;
        private String mobileMoney;
        private Vendor.MobileMoneyType mobileMoneyType;
        private String notes;

        public String getVendorName() { return vendorName; }
        public Vendor.VendorType getVendorType() { return vendorType; }
        public String getContactPerson() { return contactPerson; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public String getLocation() { return location; }
        public String getWebsiteUrl() { return websiteUrl; }
        public String getBankAccount() { return bankAccount; }
        public String getMobileMoney() { return mobileMoney; }
        public Vendor.MobileMoneyType getMobileMoneyType() { return mobileMoneyType; }
        public String getNotes() { return notes; }

        public void setVendorName(String v) { this.vendorName = v; }
        public void setVendorType(Vendor.VendorType v) { this.vendorType = v; }
        public void setContactPerson(String v) { this.contactPerson = v; }
        public void setEmail(String v) { this.email = v; }
        public void setPhone(String v) { this.phone = v; }
        public void setLocation(String v) { this.location = v; }
        public void setWebsiteUrl(String v) { this.websiteUrl = v; }
        public void setBankAccount(String v) { this.bankAccount = v; }
        public void setMobileMoney(String v) { this.mobileMoney = v; }
        public void setMobileMoneyType(Vendor.MobileMoneyType v) { this.mobileMoneyType = v; }
        public void setNotes(String v) { this.notes = v; }
    }

    public static class Response {
        private UUID vendorId;
        private String vendorName;
        private Vendor.VendorType vendorType;
        private String contactPerson;
        private String email;
        private String phone;
        private String location;
        private String websiteUrl;
        private BigDecimal rating;
        private String notes;
        private LocalDateTime createdDate;

        public UUID getVendorId() { return vendorId; }
        public String getVendorName() { return vendorName; }
        public Vendor.VendorType getVendorType() { return vendorType; }
        public String getContactPerson() { return contactPerson; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public String getLocation() { return location; }
        public String getWebsiteUrl() { return websiteUrl; }
        public BigDecimal getRating() { return rating; }
        public String getNotes() { return notes; }
        public LocalDateTime getCreatedDate() { return createdDate; }

        public static Response from(Vendor v) {
            Response r = new Response();
            r.vendorId = v.getVendorId();
            r.vendorName = v.getVendorName();
            r.vendorType = v.getVendorType();
            r.contactPerson = v.getContactPerson();
            r.email = v.getEmail();
            r.phone = v.getPhone();
            r.location = v.getLocation();
            r.websiteUrl = v.getWebsiteUrl();
            r.rating = v.getRating();
            r.notes = v.getNotes();
            r.createdDate = v.getCreatedDate();
            return r;
        }
    }
}
