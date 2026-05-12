-- V1__Initial_Schema.sql
-- Gathering Management System for Rwanda
-- Initial Database Schema

-- =============================================
-- ORGANIZER USERS
-- =============================================
CREATE TABLE organizer_users (
    organizer_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    password        VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'ORGANIZER',
    account_status  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    failed_attempts INT NOT NULL DEFAULT 0,
    email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    created_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_date    TIMESTAMP
);

-- =============================================
-- EVENTS
-- =============================================
CREATE TABLE events (
    event_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id        UUID NOT NULL REFERENCES organizer_users(organizer_id) ON DELETE CASCADE,
    event_name          VARCHAR(200) NOT NULL,
    description         TEXT,
    event_date          TIMESTAMP NOT NULL,
    event_end_date      TIMESTAMP,
    venue               VARCHAR(200),
    category            VARCHAR(50),
    budget_allocated    NUMERIC(15, 2) NOT NULL DEFAULT 0,
    current_expenses    NUMERIC(15, 2) NOT NULL DEFAULT 0,
    status              VARCHAR(20) NOT NULL DEFAULT 'PLANNING',
    visibility          VARCHAR(10) NOT NULL DEFAULT 'PRIVATE',
    banner_url          VARCHAR(500),
    created_date        TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_date        TIMESTAMP
);

-- =============================================
-- VENDORS
-- =============================================
CREATE TABLE vendors (
    vendor_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_name         VARCHAR(150) NOT NULL,
    vendor_type         VARCHAR(50),
    contact_person      VARCHAR(100),
    email               VARCHAR(150),
    phone               VARCHAR(20),
    location            VARCHAR(200),
    website_url         VARCHAR(300),
    bank_account        VARCHAR(100),
    mobile_money        VARCHAR(50),
    mobile_money_type   VARCHAR(20),
    rating              NUMERIC(2,1) DEFAULT 0,
    notes               TEXT,
    created_date        TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =============================================
-- EXPENSES
-- =============================================
CREATE TABLE expenses (
    expense_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id        UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    vendor_id       UUID REFERENCES vendors(vendor_id) ON DELETE SET NULL,
    category        VARCHAR(50) NOT NULL,
    vendor_name     VARCHAR(150),
    description     TEXT,
    amount          NUMERIC(15, 2) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    receipt_url     VARCHAR(500),
    expense_date    DATE NOT NULL,
    notes           TEXT,
    created_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_date    TIMESTAMP
);

-- =============================================
-- PARTICIPANTS
-- =============================================
CREATE TABLE participants (
    participant_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id            UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    name                VARCHAR(100) NOT NULL,
    email               VARCHAR(150),
    phone               VARCHAR(20),
    rsvp_status         VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    checkin_status      BOOLEAN NOT NULL DEFAULT FALSE,
    checkin_time        TIMESTAMP,
    contribution_amount NUMERIC(15, 2) DEFAULT 0,
    dietary_restrictions TEXT,
    notes               TEXT,
    tags                VARCHAR(200),
    added_date          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =============================================
-- TRANSACTIONS
-- =============================================
CREATE TABLE transactions (
    transaction_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id            UUID REFERENCES events(event_id) ON DELETE SET NULL,
    vendor_id           UUID REFERENCES vendors(vendor_id) ON DELETE SET NULL,
    expense_id          UUID REFERENCES expenses(expense_id) ON DELETE SET NULL,
    transaction_type    VARCHAR(30) NOT NULL,
    description         TEXT,
    amount              NUMERIC(15, 2) NOT NULL,
    payment_method      VARCHAR(30),
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    transaction_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    reference_number    VARCHAR(100)
);

-- =============================================
-- TASKS
-- =============================================
CREATE TABLE tasks (
    task_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id        UUID REFERENCES events(event_id) ON DELETE CASCADE,
    organizer_id    UUID REFERENCES organizer_users(organizer_id) ON DELETE SET NULL,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    assigned_to     UUID REFERENCES organizer_users(organizer_id) ON DELETE SET NULL,
    due_date        DATE,
    priority        VARCHAR(10) NOT NULL DEFAULT 'MEDIUM',
    status          VARCHAR(20) NOT NULL DEFAULT 'TODO',
    estimated_hours NUMERIC(5,1),
    created_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_date    TIMESTAMP
);

-- =============================================
-- TEAM MEMBERS
-- =============================================
CREATE TABLE team_members (
    member_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id    UUID NOT NULL REFERENCES organizer_users(organizer_id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    role            VARCHAR(30) NOT NULL DEFAULT 'VIEWER',
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    joined_date     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =============================================
-- NOTIFICATIONS
-- =============================================
CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id    UUID NOT NULL REFERENCES organizer_users(organizer_id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    message         TEXT NOT NULL,
    type            VARCHAR(30),
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_date    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_expenses_event ON expenses(event_id);
CREATE INDEX idx_expenses_status ON expenses(status);
CREATE INDEX idx_participants_event ON participants(event_id);
CREATE INDEX idx_participants_rsvp ON participants(rsvp_status);
CREATE INDEX idx_transactions_event ON transactions(event_id);
CREATE INDEX idx_tasks_event ON tasks(event_id);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_notifications_organizer ON notifications(organizer_id);
