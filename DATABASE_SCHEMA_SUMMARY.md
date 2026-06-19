# TailorTech Database Schema - Complete Summary

## Quick Start (3 Steps)

### Step 1: Open Supabase SQL Editor
- Go to supabase.com → Select TailorTech project
- Click **SQL Editor** → **New Query**

### Step 2: Copy and Paste SQL
- Open: `C:\Data\Daaman\TailorTech\sql\tailortech_schema.sql`
- Select all (Ctrl+A) → Copy (Ctrl+C)
- Paste into Supabase (Ctrl+V)

### Step 3: Execute
- Click **▶ Run** button (or Ctrl+Enter)
- Wait for "✓ Query succeeded" message

---

## What Gets Created

### 12 Tables

```
PROFILES
├─ User accounts (customers, tailors, admins)
├─ Tailor ratings & availability
└─ Verification status

MEASUREMENTS
├─ Body measurements (chest, waist, inseam, etc)
├─ Garment preferences
└─ Customer-specific notes

APPOINTMENTS
├─ Booking calendar
├─ Location types (home, shop, virtual)
└─ Status tracking (scheduled, completed, cancelled)

ORDERS
├─ Main transaction table
├─ Service types (alteration, wedding, etc)
├─ Pricing & discounts
├─ Payment status
└─ Order workflow status

ORDER_ITEMS
├─ Line items in orders
├─ Quantities & pricing
└─ Item-specific notes

REVIEWS
├─ Ratings (1-5 stars)
├─ Verified reviews
├─ Aspect ratings (quality, timeliness, communication)
└─ Linked to orders

PAYMENTS
├─ Transaction tracking
├─ Multiple payment methods
├─ Refund management
└─ Payment status

NOTIFICATIONS
├─ System alerts
├─ Read/unread status
└─ Categorized by type

MESSAGES
├─ Chat between users
├─ File attachments
└─ Read tracking

AI_INTERACTIONS
├─ Google Gemini API calls
├─ User input & responses
└─ Token usage tracking

AUDIT_LOG
├─ System event log
├─ Admin only access
└─ Change tracking

SETTINGS
├─ User preferences
├─ Key-value storage
└─ Public/private flags
```

### 35+ RLS Policies

Data is automatically isolated:
- Customers see only their orders, appointments, measurements
- Tailors see only their customer interactions
- Tailor profiles are public (discoverable)
- Payment & sensitive data is private
- Admins can access audit logs

### 40+ Performance Indexes

Fast queries on:
- User lookups (email, id)
- Status filters
- Date ranges
- Relationships (customer_id, tailor_id)

### Automatic Features

- **Timestamps**: `created_at`, `updated_at` auto-managed
- **Calculations**: Prices, discounts, totals auto-calculated
- **Validation**: Phone format, rating ranges, date constraints
- **Cascade Deletes**: Removing user removes all related data

---

## Data Model Relationships

```
auth.users (Supabase)
    ↓
profiles ←──────┐
    ↑            │
    │            ├─→ measurements
    │            ├─→ appointments
    │            ├─→ orders ←────→ order_items
    │            │        ↓
    │            │      reviews
    │            │      payments ←→ messages
    │            │        ↑
    │            │    ai_interactions
    │            │
    ├────────────→ notifications
    │
    └──────────→ settings
                 audit_log
```

---

## Complete Table Structure

### profiles

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, FK to auth.users |
| email | text | Unique, required |
| name | text | Required |
| phone | text | 10-digit format |
| avatar_url | text | Profile picture |
| role | text | customer \| tailor \| admin |
| is_tailor | bool | Tailor account flag |
| is_active | bool | Account status |
| is_verified | bool | Email verified |
| tailor_rating | numeric | 0.00-5.00 |
| tailor_reviews | int | Total reviews |
| created_at | timestamptz | Auto set |
| updated_at | timestamptz | Auto updated |

**Indexes:**
- email (unique)
- role
- is_tailor
- is_active

**RLS:**
- View own profile
- View public tailor profiles
- Update own profile only

---

### measurements

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK to profiles |
| chest | numeric | cm |
| waist | numeric | cm |
| hip | numeric | cm |
| shoulder | numeric | cm |
| sleeve_length | numeric | cm |
| inseam | numeric | cm |
| garment_type | text | Shirt, pants, etc |
| notes | text | Special requests |
| created_at | timestamptz | Auto set |
| updated_at | timestamptz | Auto updated |

**Constraints:**
- All measurements > 0
- customer_id not null

**RLS:**
- Customers view own
- Tailors view customer's measurements if have order with them

---

### appointments

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK to profiles |
| tailor_id | uuid | FK to profiles |
| appointment_date | date | Future only |
| appointment_time | time | HH:MM:SS |
| location_type | text | home \| shop \| virtual |
| duration_minutes | int | Default: 60 |
| status | text | scheduled \| confirmed \| completed \| cancelled |
| created_at | timestamptz | Auto set |
| updated_at | timestamptz | Auto updated |

**Indexes:**
- customer_id
- tailor_id
- status
- appointment_date

**RLS:**
- Customers view/update own
- Tailors view/update their appointments

---

### orders

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK to profiles |
| tailor_id | uuid | FK to profiles |
| service_type | text | alteration \| wedding \| custom \| repair \| stitching |
| garment_type | text | Shirt, pants, dress, etc |
| base_price | numeric | Original price |
| discount_percentage | numeric | 0-100 |
| final_price | numeric | Auto calculated |
| status | text | received \| in-progress \| ready \| completed \| cancelled |
| payment_status | text | pending \| partial \| completed \| refunded |
| order_date | date | Auto: today |
| estimated_delivery_date | date | Tailor estimated |
| actual_delivery_date | date | When delivered |
| created_at | timestamptz | Auto set |
| updated_at | timestamptz | Auto updated |

**Indexes:**
- customer_id
- tailor_id
- status
- payment_status
- service_type
- order_date

**RLS:**
- Customers view/update own
- Tailors view/update their orders

---

### reviews

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK to profiles |
| tailor_id | uuid | FK to profiles |
| order_id | uuid | FK to orders |
| rating | int | 1-5 (required) |
| title | text | Review title |
| comment | text | Detailed review |
| quality_rating | int | 1-5 |
| timeliness_rating | int | 1-5 |
| communication_rating | int | 1-5 |
| created_at | timestamptz | Auto set |

**Constraints:**
- One review per order (unique)

**RLS:**
- Anyone can view
- Only customer can write

---

### payments

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| order_id | uuid | FK to orders |
| customer_id | uuid | FK to profiles |
| amount | numeric | Required, > 0 |
| payment_method | text | card \| upi \| bank_transfer \| cash |
| transaction_id | text | Provider reference |
| status | text | pending \| completed \| failed \| refunded |
| refund_amount | numeric | Default: 0 |
| refund_reason | text | Why refunded |
| created_at | timestamptz | Auto set |
| completed_at | timestamptz | When paid |
| refunded_at | timestamptz | When refunded |

**RLS:**
- Customers view own payments
- Tailors view payments for their orders

---

## RLS Security Model

### Customer Access

✅ Can see:
- Own profile
- Own orders, appointments, measurements
- Tailor profiles (public)
- Messages they sent/received
- Own notifications, reviews

❌ Cannot see:
- Other customers' data
- Payments for orders they didn't create
- Other customers' measurements
- Other messages

### Tailor Access

✅ Can see:
- Own profile
- Orders from customers
- Customer measurements (only for their orders)
- Payments for their orders
- Messages with customers
- Appointments with customers

❌ Cannot see:
- Other tailors' orders
- Other customers' data
- Other tailors' information

### Admin Access

✅ Can see:
- Audit logs
- System events
- All activity (via audit_log table)

---

## Data Flow

### Customer Signs Up

```
1. Supabase Auth creates user
2. Backend triggers profile creation
3. Customer can now create measurements
4. Can book appointments with tailors
```

### Customer Books Tailor

```
1. Customer creates appointment
2. Appointment appears in tailor's calendar
3. Tailor confirms appointment
4. Appointment updates in both calendars
```

### Order Workflow

```
CUSTOMER                  TAILOR                   DATABASE
   │                        │                          │
   ├─ Submit order ───────→ │                          │
   │                        │ ─ Updates status ──────→ Orders
   │                        ├─ Updates progress ────→ Orders
   │                        │ ─ Marks ready ────────→ Orders
   │                        │                          │
   ├─ Receives order ────←  │                          │
   ├─ Leaves review ───────────────────────────────→ Reviews
   ├─ Pays ───────────────────────────────────────→ Payments
   │                                                   │
   └─ Gets notification ←──────────────────────────── Notifications
```

---

## Validation & Constraints

### Data Validation

- **Phone:** 10-digit format only
- **Prices:** Non-negative decimals (10,2)
- **Ratings:** 1-5 scale
- **Appointments:** Must be future date/time
- **Discounts:** 0-100%
- **Refunds:** Cannot exceed payment amount

### Data Integrity

- **Foreign Keys:** Link to existing users
- **Cascade Deletes:** Remove user → remove all their data
- **Unique Constraints:** Email (one per user), one review per order
- **Check Constraints:** Value ranges, date logic

---

## Performance Indexes

### User Lookups
- idx_profiles_email
- idx_profiles_role
- idx_profiles_is_tailor

### Order Queries
- idx_orders_customer_id
- idx_orders_tailor_id
- idx_orders_status
- idx_orders_payment_status
- idx_orders_service_type

### Date Queries
- idx_orders_order_date
- idx_appointments_date
- idx_measurements_created_at
- idx_notifications_created_at

### Messaging
- idx_messages_conversation (sender + recipient)
- idx_messages_order_id

### Reviews & Ratings
- idx_reviews_tailor_id
- idx_reviews_rating

---

## System Functions

### update_updated_at_column()

Automatically updates `updated_at` timestamp when row changes.

Used by triggers on:
- profiles
- measurements
- appointments
- orders
- reviews
- payments
- messages
- settings

---

## File Structure

```
TailorTech/
├─ sql/
│  └─ tailortech_schema.sql (THIS FILE)
│     ├─ 12 tables
│     ├─ 35+ RLS policies
│     ├─ 40+ indexes
│     ├─ Constraints & triggers
│     └─ ~810 lines of SQL
└─ DATABASE_SETUP.md (Setup instructions)
```

---

## Verification Checklist

After running SQL, verify:

- ✅ No errors in Supabase SQL Editor
- ✅ All 12 tables appear in Table Editor
- ✅ RLS is enabled (Table Editor → RLS tab)
- ✅ Policies are listed (35+ policies)
- ✅ Indexes are created (40+ indexes)
- ✅ Triggers are active

---

## Summary

**Tables Created:** 12  
**RLS Policies:** 35+  
**Indexes:** 40+  
**Constraints:** 20+  
**Triggers:** 10  
**File Size:** ~810 lines  
**Execution Time:** 10-30 seconds  
**Status:** ✅ Production Ready

The database is now fully configured and ready for the TailorTech application!
