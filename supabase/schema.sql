-- SQL para criar a estrutura inicial do banco de dados no Supabase

-- 1. Tabela de Facções
CREATE TABLE factions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL -- 'red', 'blue', etc.
);

-- Adiciona as facções iniciais (e uma neutra)
INSERT INTO factions (name, color) VALUES
  ('Neutra', 'gray'),
  ('Vermelha', 'red'),
  ('Azul', 'blue');

-- 2. Tabela de Territórios
CREATE TABLE territories (
  id TEXT PRIMARY KEY, -- Hash do domínio (ex: sha256('youtube.com'))
  name TEXT NOT NULL, -- O nome do domínio real, para exibição
  faction_id UUID NOT NULL REFERENCES factions(id),
  hp INTEGER NOT NULL DEFAULT 100,
  max_hp INTEGER NOT NULL DEFAULT 100,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Habilita o Realtime para a tabela de territórios
ALTER TABLE territories REPLICA IDENTITY FULL;
-- supabase publications add table territories; -- This command needs to be run in supabase dashboard or cli

-- 3. Tabela de Jogadores (Exemplo)
CREATE TABLE players (
  id UUID PRIMARY KEY REFERENCES auth.users(id), -- Linka com o usuário do Supabase Auth
  faction_id UUID REFERENCES factions(id),
  xp INTEGER DEFAULT 0
);

-- 4. Funções RPC (Remote Procedure Call)
-- A lógica de ataque/fortificação será implementada aqui para segurança

-- Função para buscar dados de um território ou criá-lo se não existir
CREATE OR REPLACE FUNCTION get_or_create_territory(territory_id TEXT, territory_name TEXT)
RETURNS TABLE (
  id TEXT,
  name TEXT,
  faction_id UUID,
  hp INTEGER,
  max_hp INTEGER,
  faction_name TEXT,
  faction_color TEXT
) AS $$
BEGIN
  -- Tenta inserir um novo território. Se ele já existir, não faz nada.
  INSERT INTO territories (id, name, faction_id)
  VALUES (territory_id, territory_name, (SELECT f.id FROM factions f WHERE f.name = 'Neutra'))
  ON CONFLICT (id) DO NOTHING;

  -- Retorna os dados do território (o que já existia ou o que foi acabado de criar)
  RETURN QUERY
  SELECT
    t.id,
    t.name,
    t.faction_id,
    t.hp,
    t.max_hp,
    f.name as faction_name,
    f.color as faction_color
  FROM territories t
  JOIN factions f ON t.faction_id = f.id
  WHERE t.id = territory_id;
END;
$$ LANGUAGE plpgsql;


-- NOTA: As políticas de segurança (Row Level Security) são cruciais e
-- precisam ser configuradas no painel do Supabase para garantir que
-- os jogadores só possam realizar ações permitidas.
