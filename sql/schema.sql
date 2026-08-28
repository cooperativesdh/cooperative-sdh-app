-- Fichier: sql/schema.sql
-- Tables principales pour gestion des coopératives, membres, paiements, adhésions et décharges.

-- Activer les extensions utiles
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table cooperatives
CREATE TABLE IF NOT EXISTS cooperatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  code text UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Table terrains
CREATE TABLE IF NOT EXISTS terrains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  total_price numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Table members
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  member_number text,
  joined_at date,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

-- Table registrations
CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  form_data jsonb,
  file_url text,
  created_at timestamptz DEFAULT now()
);

-- Table payments
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  terrain_id uuid REFERENCES terrains(id),
  amount numeric NOT NULL CHECK (amount >= 0),
  payment_date date NOT NULL,
  payment_month int,
  payment_year int,
  method text,
  note text,
  created_by uuid,
  created_at timestamptz DEFAULT now()
);

-- Table discharges
CREATE TABLE IF NOT EXISTS discharges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  payment_id uuid REFERENCES payments(id) ON DELETE SET NULL,
  discharge_date timestamptz DEFAULT now(),
  pdf_url text,
  created_by uuid,
  metadata jsonb
);

-- Table admins
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  coop_id uuid REFERENCES cooperatives(id) ON DELETE CASCADE,
  role text DEFAULT 'coop_admin',
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, coop_id)
);

-- Table audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor uuid,
  coop_id uuid,
  action text,
  record jsonb,
  created_at timestamptz DEFAULT now()
);

-- Indexes utiles
CREATE INDEX IF NOT EXISTS idx_payments_coop_member ON payments(coop_id, member_id);
CREATE INDEX IF NOT EXISTS idx_members_coop ON members(coop_id);
