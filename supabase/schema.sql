-- ============================================================
-- Clube do Livro — Schema Supabase (Postgres)
--
-- Executar no SQL Editor do Supabase para criar as tabelas.
-- ============================================================

-- Tabela: participantes
CREATE TABLE IF NOT EXISTS participantes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefone TEXT,
  status TEXT NOT NULL DEFAULT 'Pendente'
    CHECK (status IN ('Ativo', 'Pendente', 'Cancelado', 'Isento')),
  data_criacao TIMESTAMPTZ DEFAULT NOW(),
  data_proxima_renovacao DATE,
  isento BOOLEAN DEFAULT FALSE,
  observacoes TEXT,
  cupom_aplicado TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela: assinaturas
CREATE TABLE IF NOT EXISTS assinaturas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participante_id UUID NOT NULL REFERENCES participantes(id) ON DELETE CASCADE,
  gateway_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('ativa', 'pendente', 'cancelada', 'falhou')),
  valor NUMERIC(10,2) NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela: cupons
CREATE TABLE IF NOT EXISTS cupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  tipo_desconto TEXT NOT NULL CHECK (tipo_desconto IN ('percentual', 'fixo')),
  valor NUMERIC(10,2) NOT NULL,
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela: configuracoes (nome do clube, valor da mensalidade, etc.)
CREATE TABLE IF NOT EXISTS configuracoes (
  id INTEGER DEFAULT 1 PRIMARY KEY,
  nome_clube TEXT NOT NULL DEFAULT 'Clube do Livro',
  valor_mensalidade NUMERIC(10,2) NOT NULL DEFAULT 49.90,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index para buscas frequentes
CREATE INDEX IF NOT EXISTS idx_participantes_status ON participantes(status);
CREATE INDEX IF NOT EXISTS idx_participantes_email ON participantes(email);
CREATE INDEX IF NOT EXISTS idx_assinaturas_participante ON assinaturas(participante_id);
CREATE INDEX IF NOT EXISTS idx_assinaturas_status ON assinaturas(status);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER participantes_updated_at BEFORE UPDATE ON participantes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER assinaturas_updated_at BEFORE UPDATE ON assinaturas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Insert configuração padrão
INSERT INTO configuracoes (id, nome_clube, valor_mensalidade)
VALUES (1, 'Clube da Leitura Editora Aurora', 49.90)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- RLS (Row Level Security) — ajustar conforme necessidade
-- ============================================================
ALTER TABLE participantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE assinaturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE cupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- Por enquanto, permitir acesso autenticado (ajustar em produção)
CREATE POLICY "Allow authenticated read" ON participantes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write" ON participantes FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON assinaturas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write" ON assinaturas FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON cupons FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write" ON cupons FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON configuracoes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write" ON configuracoes FOR ALL TO authenticated USING (true);
