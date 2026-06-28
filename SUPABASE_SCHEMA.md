# Supabase Schema for Marketplace Platform

## Core tables

### profiles
- `id uuid` PK, auth UID
- `username text` UNIQUE NOT NULL
- `display_name text` NOT NULL
- `avatar_url text`
- `role text` NOT NULL DEFAULT 'user' -- `user`, `moderator`, `admin`
- `rating numeric(2,1)` NOT NULL DEFAULT 0
- `trust_score integer` NOT NULL DEFAULT 50
- `bio text`
- `location text`
- `world_id_verified boolean` NOT NULL DEFAULT false
- `is_suspended boolean` NOT NULL DEFAULT false
- `created_at timestamp with time zone` DEFAULT now()
- `updated_at timestamp with time zone` DEFAULT now()

Indexes:
- `idx_profiles_role`
- `idx_profiles_username`
- `idx_profiles_world_id_verified`

RLS policies:
- SELECT: allow self and public selection when `is_suspended = false`
- UPDATE: allow self and moderators/admins only
- DELETE: allow admins only

### listings
- `id uuid` PK
- `seller_id uuid` REFERENCES profiles(id) NOT NULL
- `title text` NOT NULL
- `description text` NOT NULL
- `price numeric(12,2)` NOT NULL CHECK (price > 0)
- `category text` NOT NULL
- `location text` NOT NULL
- `images jsonb` NOT NULL DEFAULT '[]'::jsonb
- `status text` NOT NULL DEFAULT 'active' -- `active`, `hidden`, `removed`
- `metadata jsonb` NOT NULL DEFAULT '{}'::jsonb
- `created_at timestamp with time zone` DEFAULT now()
- `updated_at timestamp with time zone` DEFAULT now()
- `reported_count integer` NOT NULL DEFAULT 0
- `is_flagged boolean` NOT NULL DEFAULT false

Indexes:
- `idx_listings_status`
- `idx_listings_category`
- `idx_listings_location`
- `idx_listings_created_at`
- `idx_listings_seller_id`

RLS policies:
- SELECT: public read only if `status = 'active'` or the user is seller/moderator/admin
- INSERT: authenticated users only, enforce seller_id = auth.uid
- UPDATE: seller, moderator, admin only
- DELETE: admin only

### conversations
- `id uuid` PK
- `listing_id uuid` REFERENCES listings(id) NOT NULL
- `buyer_id uuid` REFERENCES profiles(id) NOT NULL
- `seller_id uuid` REFERENCES profiles(id) NOT NULL
- `last_message text`
- `last_activity timestamp with time zone` DEFAULT now()
- `unread_count integer` NOT NULL DEFAULT 0
- `status text` NOT NULL DEFAULT 'active' -- `active`, `archived`
- `created_at timestamp with time zone` DEFAULT now()
- `updated_at timestamp with time zone` DEFAULT now()

Indexes:
- `idx_conversations_buyer_id`
- `idx_conversations_seller_id`
- `idx_conversations_listing_id`

RLS policies:
- SELECT: only buyer, seller, moderators/admins
- INSERT: buyer or seller only, require valid listing membership
- UPDATE: participants and moderators/admins

### messages
- `id uuid` PK
- `conversation_id uuid` REFERENCES conversations(id) NOT NULL
- `sender_id uuid` REFERENCES profiles(id) NOT NULL
- `content text` NOT NULL
- `metadata jsonb` NOT NULL DEFAULT '{}'::jsonb
- `read boolean` NOT NULL DEFAULT false
- `created_at timestamp with time zone` DEFAULT now()

Indexes:
- `idx_messages_conversation_id`
- `idx_messages_sender_id`

RLS policies:
- SELECT: only participants and moderators/admins
- INSERT: only participants
- UPDATE/DELETE: only moderators/admins

### reports
- `id uuid` PK
- `reporter_id uuid` REFERENCES profiles(id) NOT NULL
- `target_type text` NOT NULL -- `listing`, `user`, `message`
- `target_id uuid` NOT NULL
- `reason text` NOT NULL
- `details text`
- `status text` NOT NULL DEFAULT 'pending' -- `pending`, `dismissed`, `actioned`
- `created_at timestamp with time zone` DEFAULT now()

Indexes:
- `idx_reports_reporter_id`
- `idx_reports_target_type_id`
- `idx_reports_status`

RLS policies:
- SELECT: reporter, moderators, admins
- INSERT: authenticated users only
- UPDATE: moderators/admins only

### world_id_verifications
- `id uuid` PK
- `profile_id uuid` REFERENCES profiles(id) UNIQUE NOT NULL
- `nullifier_hash text` UNIQUE NOT NULL
- `verification_time timestamp with time zone` DEFAULT now()
- `action text` NOT NULL

Indexes:
- `idx_world_id_verifications_profile_id`
- `idx_world_id_verifications_nullifier_hash`

RLS policies:
- SELECT: profile self, moderators/admins
- INSERT: server-only via edge function or secure API route
- UPDATE/DELETE: admins only

## Storage
- Bucket `listing-images`
- Public access controlled by signed URLs where appropriate
- Upload validation at backend before saving metadata
- Use filename sanitization and dedicated per-listing folder
- Storage policy: only service role can write; public read via CDN or signed URLs

## Anti-spam / moderation
- `profiles.trust_score` and `reported_count` for heuristic gating
- `listings.metadata` stores `warning_flags`, `spam_score`, `source`
- Rate limits:
  - listing creation: 5 per hour per user, 20 per day
  - messages: 10 per minute per user, 100 per day
  - report submissions: 20 per day
- Captcha / World ID required for first listing or high-risk account
- `world_id_verifications.nullifier_hash` prevents replay / Sybil
- Admin queue uses `reports.status` and `listings.is_flagged`

## Recommended RLS policy snippets

```sql
-- enable row level security
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read active listings" ON listings
FOR SELECT USING (
  status = 'active'
);

CREATE POLICY "seller or moderator read listing" ON listings
FOR SELECT USING (
  auth.uid() = seller_id OR auth.role() IN ('moderator', 'admin')
);

CREATE POLICY "authenticated insert listing" ON listings
FOR INSERT WITH CHECK (
  auth.uid() = seller_id
);

CREATE POLICY "seller update listing" ON listings
FOR UPDATE USING (
  auth.uid() = seller_id OR auth.role() IN ('moderator', 'admin')
);

CREATE POLICY "admin delete listing" ON listings
FOR DELETE USING (
  auth.role() = 'admin'
);
```

## Notes
- All client input must be validated server-side in API route or edge function.
- Never rely on `localStorage` for security or canonical state.
- Use Supabase Auth session and RLS for row-level access control.
- Use `world_id_verifications` to enforce one verified account per real human identity.
- Keep moderation capabilities separate from user-facing flows.
- Keep Web3 layer as an abstraction only until actual wallet flows are implemented.
