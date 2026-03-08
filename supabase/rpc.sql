-- SQL para criar as Funções RPC (Remote Procedure Call) no Supabase

-- 1. Ataque Rápido (Ping)
CREATE OR REPLACE FUNCTION quick_attack(p_territory_id TEXT)
RETURNS void AS $$
DECLARE
  current_hp INT;
  current_faction_id UUID;
  neutral_faction_id UUID;
BEGIN
  -- Obtém o HP e facção atuais do território
  SELECT hp, faction_id INTO current_hp, current_faction_id
  FROM territories
  WHERE id = p_territory_id;

  -- Obtém o ID da facção Neutra
  SELECT id INTO neutral_faction_id FROM factions WHERE name = 'Neutra';

  -- Se o território já for neutro, não faz nada
  IF current_faction_id = neutral_faction_id THEN
    RETURN;
  END IF;

  -- Calcula o novo HP
  current_hp := current_hp - 1;

  -- Se o HP chegar a 0, torna o território neutro
  IF current_hp <= 0 THEN
    UPDATE territories
    SET hp = 0, faction_id = neutral_faction_id, updated_at = now()
    WHERE id = p_territory_id;
  ELSE
    UPDATE territories
    SET hp = current_hp, updated_at = now()
    WHERE id = p_territory_id;
  END IF;
END;
$$ LANGUAGE plpgsql;


-- 2. Ataque Crítico (Overload)
CREATE OR REPLACE FUNCTION critical_attack(p_territory_id TEXT)
RETURNS void AS $$
DECLARE
  current_hp INT;
  current_faction_id UUID;
  neutral_faction_id UUID;
BEGIN
  SELECT hp, faction_id INTO current_hp, current_faction_id
  FROM territories
  WHERE id = p_territory_id;

  SELECT id INTO neutral_faction_id FROM factions WHERE name = 'Neutra';

  IF current_faction_id = neutral_faction_id THEN
    RETURN;
  END IF;

  current_hp := current_hp - 10; -- Dano maior

  IF current_hp <= 0 THEN
    UPDATE territories
    SET hp = 0, faction_id = neutral_faction_id, updated_at = now()
    WHERE id = p_territory_id;
  ELSE
    UPDATE territories
    SET hp = current_hp, updated_at = now()
    WHERE id = p_territory_id;
  END IF;
END;
$$ LANGUAGE plpgsql;


-- 3. Fortificar
-- Requer que o jogador seja da mesma facção do território
CREATE OR REPLACE FUNCTION fortify(p_territory_id TEXT, p_player_id UUID)
RETURNS void AS $$
DECLARE
  territory_faction UUID;
  player_faction UUID;
BEGIN
  -- Verifica a facção do território
  SELECT faction_id INTO territory_faction FROM territories WHERE id = p_territory_id;

  -- Verifica a facção do jogador
  SELECT faction_id INTO player_faction FROM players WHERE id = p_player_id;

  -- Só permite fortificar se as facções forem as mesmas e não for neutra
  IF territory_faction = player_faction AND territory_faction != (SELECT id FROM factions WHERE name = 'Neutra') THEN
    UPDATE territories
    SET hp = LEAST(max_hp, hp + 5), updated_at = now() -- LEAST previne que o HP passe do máximo
    WHERE id = p_territory_id;
  END IF;
END;
$$ LANGUAGE plpgsql;


-- 4. Reivindicar Território Neutro
CREATE OR REPLACE FUNCTION claim_territory(p_territory_id TEXT, p_player_id UUID)
RETURNS void AS $$
DECLARE
  territory_faction UUID;
  player_faction UUID;
BEGIN
  SELECT faction_id INTO territory_faction FROM territories WHERE id = p_territory_id;
  SELECT faction_id INTO player_faction FROM players WHERE id = p_player_id;

  -- Permite reivindicar apenas se o território for Neutro e o jogador tiver uma facção
  IF territory_faction = (SELECT id FROM factions WHERE name = 'Neutra') AND player_faction IS NOT NULL THEN
    UPDATE territories
    SET 
      hp = 50, -- Define um HP inicial para o território conquistado
      max_hp = 100,
      faction_id = player_faction,
      updated_at = now()
    WHERE id = p_territory_id;
  END IF;
END;
$$ LANGUAGE plpgsql;
