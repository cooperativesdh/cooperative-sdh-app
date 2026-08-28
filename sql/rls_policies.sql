-- Fichier: sql/rls_policies.sql

-- Activer RLS pour les tables sensibles
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE discharges ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE terrains ENABLE ROW LEVEL SECURITY;
ALTER TABLE cooperatives ENABLE ROW LEVEL SECURITY;

-- Policy pour payments: seuls les admins de la même coop peuvent SELECT/INSERT/UPDATE/DELETE
CREATE POLICY "payments_coop_admins" ON payments
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admins a
       WHERE a.user_id = auth.uid() AND a.coop_id = payments.coop_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admins a
       WHERE a.user_id = auth.uid() AND a.coop_id = payments.coop_id
    )
  );

-- Policy pour members: admins de la meme coop ou le membre (self)
CREATE POLICY "members_coop_admins_or_self" ON members
  FOR ALL
  USING (
    (
      EXISTS (
        SELECT 1 FROM admins a WHERE a.user_id = auth.uid() AND a.coop_id = members.coop_id
      )
    ) OR (auth.uid() IS NOT NULL AND members.id::text = auth.uid()::text)
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admins a WHERE a.user_id = auth.uid() AND a.coop_id = members.coop_id
    )
  );

-- Policy pour discharges: seuls admins de la même coop
CREATE POLICY "discharges_coop_admins" ON discharges
  FOR ALL
  USING (
    EXISTS (SELECT 1 FROM admins a WHERE a.user_id = auth.uid() AND a.coop_id = discharges.coop_id)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM admins a WHERE a.user_id = auth.uid() AND a.coop_id = discharges.coop_id)
  );
