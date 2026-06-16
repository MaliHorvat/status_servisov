-- ============================================================
-- Service Status Tracker – Supabase SQL (poženi v SQL Editorju)
-- ============================================================

-- Razširitev za UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela popravil
CREATE TABLE IF NOT EXISTS repairs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  public_id TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  item_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Sprejeto',
  price NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT repairs_status_check CHECK (
    status IN (
      'Sprejeto',
      'Pregledano',
      'Čakanje na dele',
      'V delu',
      'Pripravljeno za prevzem'
    )
  )
);

-- Samodejno posodabljanje updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_repairs_updated_at ON repairs;
CREATE TRIGGER update_repairs_updated_at
  BEFORE UPDATE ON repairs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Indeks za hitro iskanje po public_id
CREATE INDEX IF NOT EXISTS idx_repairs_public_id ON repairs(public_id);

-- RLS (za MVP uporabljamo service role na strežniku)
ALTER TABLE repairs ENABLE ROW LEVEL SECURITY;

-- Politika: anonimni uporabniki lahko berejo (za javno sledenje prek klienta)
CREATE POLICY "Javno branje popravil"
  ON repairs FOR SELECT
  USING (true);

-- Politika: polni dostop prek service role (API na strežniku)
CREATE POLICY "Service role polni dostop"
  ON repairs FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
