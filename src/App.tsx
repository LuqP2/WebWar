import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import SequenceMinigame from './components/SequenceMinigame';
import { isBlacklisted } from './lib/blacklist';
import './App.css';
import { User } from '@supabase/supabase-js';

type Faction = {
  name: string;
  color: 'gray' | 'red' | 'blue';
};

const FACTIONS: { [key: string]: Faction } = {
  Neutra: { name: 'Neutra', color: 'gray' },
  Vermelha: { name: 'Vermelha', color: 'red' },
  Azul: { name: 'Azul', color: 'blue' },
};

const hashDomain = async (domain: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(domain);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const CRITICAL_ATTACK_COOLDOWN = 30;

function App() {
  const [user, setUser] = useState<User | null>(null);
  // TODO: Implement player faction fetching
  const [playerFaction] = useState<Faction | null>(FACTIONS.Azul);
  const [currentUrl, setCurrentUrl] = useState('Detectando...');
  const [territory, setTerritory] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isMinigameVisible, setMinigameVisible] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isSafeZone, setSafeZone] = useState(false);

  const fetchTerritoryData = useCallback(async (url: string) => {
    if (!url || url === 'Página inválida' || isBlacklisted(url)) {
      setSafeZone(isBlacklisted(url));
      return;
    }
    setSafeZone(false);
    setLoading(true);
    const territoryId = await hashDomain(url);
    const { data, error } = await supabase.rpc('get_or_create_territory', {
      territory_id: territoryId,
      territory_name: url,
    });
    if (error) {
      console.error('Error fetching territory data:', error);
    } else if (data && data.length > 0) {
      const territoryData = data[0];
      setTerritory({
        ...territoryData,
        faction: FACTIONS[territoryData.faction_name as keyof typeof FACTIONS],
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      try {
        if (typeof chrome !== 'undefined' && chrome.tabs) {
          const tabs = await new Promise<chrome.tabs.Tab[]>((resolve, reject) => {
            chrome.tabs.query({ active: true, currentWindow: true }, (result) => {
              const err = chrome.runtime.lastError;
              if (err) {
                reject(err);
                return;
              }
              resolve(result);
            });
          });
          const url = new URL(tabs[0]?.url || '').hostname;
          setCurrentUrl(url);
          fetchTerritoryData(url);
        } else {
          const url = window.location.hostname || 'localhost-dev';
          setCurrentUrl(url);
          fetchTerritoryData(url);
        }
      } catch (e) {
        setCurrentUrl('Página inválida');
      }
    };
    init();
  }, [fetchTerritoryData]);

  useEffect(() => {
    if (!territory || !currentUrl || isSafeZone) return;

    const channel = supabase
      .channel(`territory-${territory.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'territories', filter: `id=eq.${territory.id}` },
        () => { fetchTerritoryData(currentUrl) }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel) };
  }, [territory, currentUrl, fetchTerritoryData, isSafeZone]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleAction = async (rpc_name: string, params: object) => {
    if (loading) return;
    setLoading(true);
    const { error } = await supabase.rpc(rpc_name, params);
    if (error) console.error(`Error on ${rpc_name}:`, error.message);
    setLoading(false);
  };

  const handleMinigameSuccess = () => {
    setMinigameVisible(false);
    handleAction('critical_attack', { p_territory_id: territory.id });
  };

  const handleMinigameFailure = () => {
    setMinigameVisible(false);
    setCooldown(CRITICAL_ATTACK_COOLDOWN);
  };
  
  if (isSafeZone) {
    return (
      <div className="w-full h-screen bg-gray-900 text-white p-4 flex flex-col items-center justify-center text-center font-mono">
        <h1 className="text-2xl font-bold text-blue-400">Zona Segura</h1>
        <p className="text-sm text-gray-400 mt-2">Este site é um território protegido e não pode ser atacado.</p>
        <p className="text-sm text-gray-500 mt-1">({currentUrl})</p>
      </div>
    )
  }

  if (!territory) {
    return <div className="w-full h-screen bg-gray-900 text-white p-4 flex items-center justify-center font-mono">Carregando território...</div>
  }

  const isPlayerOwner = playerFaction && territory.faction.name === playerFaction.name;
  const isNeutral = territory.faction.name === 'Neutra';

  const borderColor = `border-${territory.faction.color}-500`;
  const bgColor = `bg-${territory.faction.color}-600`;
  const hpBarColor = `bg-${territory.faction.color}-500`;

  return (
    <div className={`w-full h-screen bg-gray-900 text-white p-4 flex flex-col font-mono border-l-4 ${borderColor}`}>
      {isMinigameVisible && <SequenceMinigame onSuccess={handleMinigameSuccess} onFailure={handleMinigameFailure} onClose={() => setMinigameVisible(false)} />}
      <header className="mb-4">
        <h1 className="text-2xl font-bold text-green-400">WebWar</h1>
        <p className="text-sm text-gray-400">Território: <span className="text-green-300 truncate">{currentUrl}</span></p>
      </header>

      <div className="flex-grow">
        <div className="bg-gray-800 p-3 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold">Facção Dominante:</h3>
            <span className={`px-2 py-1 text-sm font-bold rounded ${bgColor}`}>{territory.faction.name}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
            <div className={`h-4 rounded-full ${hpBarColor}`} style={{ width: `${(territory.hp / territory.max_hp) * 100}%` }}></div>
          </div>
          <div className="text-right text-sm font-bold">{territory.hp} / {territory.max_hp} HP</div>
        </div>
      </div>

      <footer className="flex flex-col gap-2">
        {isNeutral && playerFaction && (
          <button onClick={() => handleAction('claim_territory', { p_territory_id: territory.id, p_player_id: user?.id })} disabled={loading} className="w-full bg-purple-500 hover:bg-purple-600 font-bold py-2 px-4 rounded">
            Reivindicar Território
          </button>
        )}
        <button onClick={() => handleAction('quick_attack', { p_territory_id: territory.id })} disabled={loading || isNeutral} className="w-full bg-green-500 hover:bg-green-600 font-bold py-2 px-4 rounded disabled:bg-gray-500">
          Ataque Rápido
        </button>
        <button onClick={() => setMinigameVisible(true)} disabled={loading || cooldown > 0 || isNeutral} className="w-full bg-yellow-500 hover:bg-yellow-600 font-bold py-2 px-4 rounded disabled:bg-gray-500">
          {cooldown > 0 ? `Em Cooldown (${cooldown}s)` : 'Ataque Crítico'}
        </button>
        <button onClick={() => handleAction('fortify', { p_territory_id: territory.id, p_player_id: user?.id })} disabled={loading || !isPlayerOwner} className="w-full bg-blue-500 hover:bg-blue-600 font-bold py-2 px-4 rounded disabled:bg-gray-500">
          Fortificar
        </button>
      </footer>
    </div>
  );
}

export default App;
