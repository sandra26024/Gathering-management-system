package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "vendors")
public class Vendor {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "vendor_id")
    private UUID vendorId;

    @Column(name = "vendor_name", nullable = false, length = 150)
    private String vendorName;

    @Column(name = "vendor_type", length = 50)
    @Enumerated(EnumType.STRING)
    private VendorType vendorType;

    @Column(name = "contact_person", length = 100)
    private String contactPerson;

    @Column(length = 150)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(length = 200)
    private String location;

    @Column(name = "website_url", length = 300)
    private String websiteUrl;

    @Column(name = "bank_account", length = 100)
    private String bankAccount;

    @Column(name = "mobile_money", length = 50)
    private String mobileMoney;

    @Column(name = "mobile_money_type", length = 20)
    @Enumerated(EnumType.STRING)
    private MobileMoneyType mobileMoneyType;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    // Getters
    public UUID getVendorId() { return vendorId; }
    public String getVendorName() { return vendorName; }
    public VendorType getVendorType() { return vendorType; }
    public String getContactPerson() { return contactPerson; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getLocation() { return location; }
    public String getWebsiteUrl() { return websiteUrl; }
    public String getBankAccount() { return bankAccount; }
    public String getMobileMoney() { return mobileMoney; }
    public MobileMoneyType getMobileMoneyType() { return mobileMoneyType; }
    public BigDecimal getRating() { return rating; }
    public String getNotes() { return notes; }
    public LocalDateTime getCreatedDate() { return createdDate; }

    // Setters
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }
    public void setVendorType(VendorType vendorType) { this.vendorType = vendorType; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setLocation(String location) { this.location = location; }
    public void setWebsiteUrl(String websiteUrl) { this.websiteUrl = websiteUrl; }
    public void setBankAccount(String bankAccount) { this.bankAccount = bankAccount; }
    public void setMobileMoney(String mobileMoney) { this.mobileMoney = mobileMoney; }
    public void setMobileMoneyType(MobileMoneyType mobileMoneyType) { this.mobileMoneyType = mobileMoneyType; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public void setNotes(String notes) { this.notes = notes; }

    // Builder
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Vendor v = new Vendor();
        public Builder vendorName(String val) { v.vendorName = val; return this; }
        public Builder vendorType(VendorType val) { v.vendorType = val; return this; }
        public Builder contactPerson(String val) { v.contactPerson = val; return this; }
        public Builder email(String val) { v.email = val; return this; }
        public Builder phone(String val) { v.phone = val; return this; }
        public Builder location(String val) { v.location = val; return this; }
        public Builder websiteUrl(String val) { v.websiteUrl = val; return this; }
        public Builder bankAccount(String val) { v.bankAccount = val; return this; }
        public Builder mobileMoney(String val) { v.mobileMoney = val; return this; }
        public Builder mobileMoneyType(MobileMoneyType val) { v.mobileMoneyType = val; return this; }
        public Builder notes(String val) { v.notes = val; return this; }
        public Vendor build() { return v; }
    }

    public enum VendorType { CATERING, VENUE, DECORATION, TRANSPORT, ENTERTAINMENT, PHOTOGRAPHY, SECURITY, EQUIPMENT, OTHER }
    public enum MobileMoneyType { MTN, AIRTEL }
}
