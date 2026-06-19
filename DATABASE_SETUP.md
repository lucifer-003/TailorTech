# TailorTech Database Schema - Setup Guide

## Overview

The database schema includes 12 production-ready tables with:
- Complete data model for an on-demand tailoring platform
- Row Level Security (RLS) for data privacy
- Proper relationships and constraints
- Automatic timestamp management
- Performance indexes

## Tables Created

| Table | Purpose | Key Features |
|-------|---------|--------------|
| `profiles` | User accounts (customers, tailors, admins) | RLS, tailor ratings, verification |
| `measurements` | Customer body measurements | Validation, garment-specific data |
| `appointments` | Booking system | Status tracking, location types |
| `orders` | Tailoring jobs | Service types, pricing, payment |
| `order_items` | Line items in orders | Quantities, pricing |
| `reviews` | Customer ratings & feedback | Verified reviews, aspect ratings |
| `payments` | Payment transactions | Multiple methods, refund tracking |
| `notifications` | System alerts to users | Read status, categorized |
| `messages` | Chat between users | File attachments, read tracking |
| `ai_interactions` | AI recommendations | Gemini API tracking |
| `audit_log` | System event tracking | Admin only |
| `settings` | User preferences | Key-value store |

## How to Run the SQL Schema in Supabase

### Step 1: Open Supabase SQL Editor

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in to your account
3. Select your **TailorTech** project
4. Click **SQL Editor** in the left sidebar
5. Click **New Query**

### Step 2: Copy and Paste the SQL

1. Open the file: `C:\Data\Daaman\TailorTech\sql\tailortech_schema.sql`
2. **Select all** the SQL code (Ctrl+A)
3. **Copy** (Ctrl+C)
4. In Supabase SQL Editor, **Paste** (Ctrl+V) into the query box

### Step 3: Execute the SQL

1. Click the **▶ Run** button (or press Ctrl+Enter)
2. **Wait** for the query to complete (usually 10-30 seconds)
3. You should see: **✓ Query succeeded**

### Step 4: Verify Tables Were Created

1. Go to **Table Editor** in Supabase
2. You should see all 12 tables listed:
   - `profiles`
   - `measurements`
   - `appointments`
   - `orders`
   - `order_items`
   - `reviews`
   - `payments`
   - `notifications`
   - `messages`
   - `ai_interactions`
   - `audit_log`
   - `settings`

### Step 5: Verify RLS is Enabled

1. Click on any table (e.g., `profiles`)
2. Go to **RLS** tab
3. Verify that **RLS is enabled** (toggle should be ON)
4. Check that policies are listed

---

## Database Schema Details

### 1. PROFILES TABLE

Stores user account information, linked to Supabase Auth.

```sql
-- Key fields
id (UUID, Primary Key, Foreign Key to auth.users)
email (Unique)
name (Required)
phone (10-digit format)
role (customer | tailor | admin)
is_tailor (boolean)
tailor_rating (numeric, 0-5)
is_active (boolean)
created_at / updated_at (automatic timestamps)
```

**RLS Policies:**
- Users can view their own profile
- Public tailor profiles are visible to everyone
- Users can only update their own profile

---

### 2. MEASUREMENTS TABLE

Stores customer body measurements for accurate tailoring.

```sql
-- Key fields
id (UUID, Primary Key)
customer_id (Foreign Key to profiles)
chest, waist, hip, shoulder, sleeve_length, inseam (numeric, cm)
garment_type (string)
fit_preference (string)
notes (text)
created_at / updated_at
```

**RLS Policies:**
- Customers can view their own measurements
- Tailors can view measurements only for their customers
- Only customers can insert/update measurements

---

### 3. APPOINTMENTS TABLE

Booking system for in-person or virtual consultations.

```sql
-- Key fields
id (UUID, Primary Key)
customer_id, tailor_id (Foreign Keys)
appointment_date (date)
appointment_time (time)
location_type (home | shop | virtual)
status (scheduled | confirmed | completed | cancelled)
duration_minutes (default: 60)
created_at / updated_at
```

**RLS Policies:**
- Customers can view their own appointments
- Tailors can view their own appointments
- Both can update their respective appointments

---

### 4. ORDERS TABLE

Main transaction table for tailoring jobs.

```sql
-- Key fields
id (UUID, Primary Key)
customer_id, tailor_id (Foreign Keys)
service_type (alteration | stitching | repair | custom | wedding)
garment_type, garment_color, garment_material
base_price (numeric)
discount_percentage
final_price (auto-calculated)
payment_status (pending | partial | completed | refunded)
status (received | accepted | in-progress | ready | delivered | completed | cancelled)
estimated_delivery_date, actual_delivery_date
order_date (default: today)
created_at / updated_at
```

**RLS Policies:**
- Customers can view/update their own orders
- Tailors can view/update their orders
- Only customers can insert orders

---

### 5. ORDER_ITEMS TABLE

Line items within orders (e.g., alteration types, quantities).

```sql
-- Key fields
id (UUID, Primary Key)
order_id (Foreign Key)
description (required)
quantity (default: 1)
unit_price (numeric)
line_total (auto-calculated)
created_at / updated_at
```

---

### 6. REVIEWS TABLE

Customer ratings and reviews for tailors.

```sql
-- Key fields
id (UUID, Primary Key)
customer_id, tailor_id, order_id (Foreign Keys)
rating (1-5, required)
title, comment (text)
quality_rating, timeliness_rating, communication_rating (1-5)
is_verified (boolean)
created_at / updated_at
```

**Constraints:**
- One review per order (unique constraint)

---

### 7. PAYMENTS TABLE

Payment transaction tracking.

```sql
-- Key fields
id (UUID, Primary Key)
order_id, customer_id (Foreign Keys)
amount (numeric, required)
payment_method (card | upi | bank_transfer | cash)
transaction_id (string)
status (pending | processing | completed | failed | refunded)
refund_amount, refund_reason
created_at / completed_at / refunded_at
```

---

### 8. NOTIFICATIONS TABLE

System alerts and notifications to users.

```sql
-- Key fields
id (UUID, Primary Key)
user_id (Foreign Key)
type (order_update | appointment | review | message | promotion | system)
title, message (required)
related_id, related_type
is_read (boolean, default: false)
read_at (nullable, auto-set when read)
created_at / updated_at
```

---

### 9. MESSAGES TABLE

Chat between customers and tailors.

```sql
-- Key fields
id (UUID, Primary Key)
sender_id, recipient_id, order_id (Foreign Keys)
content (required)
message_type (text | image | file)
attachment_url, attachment_name
is_read (boolean, default: false)
read_at (nullable)
created_at / updated_at
```

---

### 10. AI_INTERACTIONS TABLE

Tracks AI recommendations (Google Gemini).

```sql
-- Key fields
id (UUID, Primary Key)
user_id (Foreign Key)
interaction_type (style_recommendation | measurement_analysis | garment_suggestion)
user_input, ai_response (text)
model_used (string)
tokens_used (integer)
created_at / updated_at
```

---

### 11. AUDIT_LOG TABLE

Administrative audit trail (admin only).

```sql
-- Key fields
id (UUID, Primary Key)
user_id (nullable, Foreign Key)
action (string)
entity_type, entity_id (string, UUID)
changes (JSONB, tracks what changed)
ip_address, user_agent
created_at
```

---

### 12. SETTINGS TABLE

User preferences and system settings.

```sql
-- Key fields
id (UUID, Primary Key)
user_id (nullable, Foreign Key)
setting_key (string)
setting_value (JSONB)
is_public (boolean)
created_at / updated_at
```

---

## Security Features

### Row Level Security (RLS)

All 12 tables have RLS enabled with policies:

- **Customers** can only access their own data (orders, appointments, measurements, etc.)
- **Tailors** can only access data from customers they work with
- **Public data** (tailor profiles, reviews) is visible to everyone
- **Admin functions** (audit logs) require admin role

### Data Validation

- Phone numbers: 10-digit format validation
- Prices: Non-negative, decimal precision
- Ratings: 1-5 scale
- Dates: Future dates for appointments
- Enums: Check constraints for specific values

### Data Integrity

- Foreign key constraints with cascade deletes
- Unique constraints (email, one review per order)
- Generated columns for auto-calculation (totals, discounts)
- Automatic timestamp updates via triggers

---

## Indexes for Performance

All tables have indexes on:
- Primary lookup fields (user_id, customer_id, tailor_id)
- Filter fields (status, role, is_active)
- Date fields (created_at, appointment_date)
- Common queries (conversations, ratings)

---

## Automatic Features

### Timestamps

Every table has `created_at` and `updated_at`:
- `created_at`: Set once at creation, never changes
- `updated_at`: Automatically updated on any row change

Triggers automatically manage these—no manual updates needed.

### Generated Columns

Some fields are auto-calculated:
- `discount_amount` = `base_price * discount_percentage / 100`
- `final_price` = `base_price - discount_amount`
- `line_total` = `quantity * unit_price`

---

## Next Steps After Schema Creation

1. **Verify tables exist** in Supabase Table Editor
2. **Test RLS policies** by logging in as different users
3. **Backend ready** - Application can now connect and query
4. **Frontend signup** - Users can create accounts and have profiles auto-created
5. **Start Phase 2** - Landing page and tailor discovery

---

## Troubleshooting

### "Query failed" error

- Check the entire SQL file is selected (should be ~810 lines)
- Ensure you're pasting the complete file
- Check Supabase project is active

### "Table already exists" error

- Tables were already created (safe to ignore)
- Or try dropping tables first: `DROP TABLE IF EXISTS table_name CASCADE;`

### RLS policies not working

- Verify RLS is enabled in Table Editor → RLS tab
- Check that service role has appropriate permissions
- Ensure `auth.uid()` is returning the correct user ID

### Column not found errors

- All required columns are defined in the schema
- Check that you're using correct column names
- If custom columns are added, update queries accordingly

---

## File Location

```
C:\Data\Daaman\TailorTech\sql\tailortech_schema.sql
```

**Size:** ~810 lines of SQL

**Execution Time:** ~10-30 seconds

**Tables:** 12

**Policies:** 35+ RLS policies

**Indexes:** 40+ for performance

---

## Summary Checklist

- ✅ SQL file created: `sql/tailortech_schema.sql`
- ✅ 12 tables with complete schema
- ✅ RLS enabled and policies configured
- ✅ Indexes for common queries
- ✅ Automatic timestamp management
- ✅ Data validation constraints
- ✅ Foreign key relationships
- ✅ Ready for production use

**Status:** Database schema is complete and production-ready!
