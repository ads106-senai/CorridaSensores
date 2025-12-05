import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GameEvent, Player, Question, GameState } from '../types';
import { DEFAULT_QUESTIONS, CAR_COLORS } from '../constants';
import { initComms, sendEvent } from '../services/comms';
import { Play, Users, Trophy, Lock, Key, AlertTriangle, Share2 } from 'lucide-react';

interface HostViewProps {
  onBack: () => void;
}

const HostView: React.FC<HostViewProps> = ({ onBack }) => {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Game State
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState>('lobby');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [roomCode, setRoomCode] = useState<string>('');
  const [joinUrl, setJoinUrl] = useState<string>('');

  useEffect(() => {
    if (isAuthenticated) {
      // Initialize Host Comms
      initComms('host', (event: GameEvent) => {
        if (event.type === 'JOIN') {
          const newPlayer: Player = event.payload;
          setPlayers((prev) => {
              if (prev.find(p => p.name === newPlayer.name)) return prev;
              return [...prev, { ...newPlayer, color: CAR_COLORS[prev.length % CAR_COLORS.length] }];
          });
        } else if (event.type === 'LAP_COMPLETE') {
          const { playerId, time } = event.payload;
          handlePlayerLap(playerId, time);
        } else if (event.type === 'LAP_DNF') {
           // Could play a crash sound or show a visual indicator
        }
      }).then((code) => {
        setRoomCode(code);
        // Use the current origin (e.g., https://corrida-sensores.vercel.app)
        const url = `${window.location.origin}/?room=${code}`;
        setJoinUrl(url);
      });
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'senai') {
      setQuestions(DEFAULT_QUESTIONS);
      setIsAuthenticated(true);
    } else {
      setLoginError('Senha incorreta.');
    }
  };

  const handlePlayerLap = (playerName: string, lapDuration: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.name === playerName) {
        return {
           ...p, 
           lapsCompleted: p.lapsCompleted + 1,
           lastLapTime: lapDuration,
           status: 'racing'
        };
      }
      return p;
    }));
  };

  const handleStartGame = () => {
    if (players.length === 0) return;
    setGameState('racing');
    sendEvent({ type: 'START_GAME', payload: { questions } });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full glass-panel p-8 rounded-2xl shadow-2xl border border-slate-700">
          <div className="flex justify-center mb-6">
            <div className="bg-slate-800 p-4 rounded-full border border-slate-600">
              <Lock className="w-12 h-12 text-yellow-500" />
            </div>
          </div>
          <h2 className="text-3xl text-center text-white mb-2 race-font">Acesso Restrito</h2>
          <p className="text-center text-slate-400 mb-8">Digite a senha do servidor para carregar a corrida.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Key className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-all"
                placeholder="Senha de acesso"
              />
            </div>
            {loginError && (
              <div className="text-red-500 text-sm flex items-center space-x-2 bg-red-900/20 p-2 rounded">
                <AlertTriangle className="w-4 h-4" />
                <span>{loginError}</span>
              </div>
            )}
            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 text-white font-bold py-3 rounded-lg shadow-lg transform transition-all active:scale-95"
            >
              ACESSAR SERVIDOR
            </button>
            <button type="button" onClick={onBack} className="w-full text-slate-500 text-sm hover:text-white pt-2">Voltar</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white overflow-hidden flex flex-col">
      {/* Top Bar */}
      <div className="bg-slate-800 p-4 shadow-lg flex justify-between items-center z-10">
        <div className="flex items-center space-x-3">
            <Trophy className="text-yellow-500 w-8 h-8" />
            <h1 className="text-2xl race-font text-white uppercase tracking-wider">Corrida dos <span className="text-yellow-500">Sensores</span></h1>
        </div>
        <div className="flex items-center space-x-4">
            <div className="flex items-center bg-slate-700 px-4 py-2 rounded-lg">
                <Users className="w-5 h-5 mr-2 text-blue-400" />
                <span className="font-mono text-xl font-bold">{players.length}</span>
                <span className="text-sm text-slate-400 ml-2">Pilotos</span>
            </div>
            {gameState === 'lobby' && (
                <button onClick={onBack} className="text-sm text-slate-500 hover:text-white">Sair</button>
            )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        
        {/* LOBBY STATE */}
        {gameState === 'lobby' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
             <div className="glass-panel max-w-5xl w-full p-8 rounded-3xl shadow-2xl border-t-4 border-yellow-500 flex flex-col md:flex-row gap-8">
                
                {/* Left Side: Join Info */}
                <div className="md:w-1/3 flex flex-col items-center justify-center border-r border-slate-700 pr-8">
                    <h3 className="text-slate-400 uppercase tracking-widest text-sm font-bold mb-4">Entre na Corrida</h3>
                    {roomCode ? (
                        <>
                            <div className="bg-white p-2 rounded-lg mb-4">
                                {/* Use a simple public API for QR Code generation to avoid heavy libs */}
                                <img 
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(joinUrl)}`} 
                                    alt="QR Code" 
                                    className="w-40 h-40"
                                />
                            </div>
                            <div className="text-center mb-6">
                                <p className="text-slate-500 text-sm mb-1">Código da Sala</p>
                                <p className="text-4xl font-mono font-bold text-yellow-500 tracking-wider">{roomCode}</p>
                            </div>
                            <div className="text-center text-xs text-slate-600 break-all bg-slate-800 p-2 rounded w-full">
                                {joinUrl}
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-40">
                             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                        </div>
                    )}
                </div>

                {/* Right Side: Player List */}
                <div className="md:w-2/3 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-4xl font-bold mb-2 race-font">Grid de Largada</h2>
                            <p className="text-slate-400">Aguardando pilotos...</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-6 flex-1 overflow-y-auto min-h-[200px] content-start">
                        {players.map((p) => (
                            <div key={p.id} className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex items-center space-x-3">
                                <div className="w-2 h-10 rounded-full" style={{ backgroundColor: p.color }}></div>
                                <div className="min-w-0">
                                    <div className="font-bold text-base truncate">{p.name}</div>
                                    <div className="text-xs text-slate-400 uppercase">{p.carType}</div>
                                </div>
                            </div>
                        ))}
                        {players.length === 0 && (
                            <div className="col-span-full flex flex-col items-center justify-center h-full text-slate-600 italic">
                                <Share2 className="w-8 h-8 mb-2 opacity-50" />
                                <p>Escaneie o QR Code para entrar</p>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={handleStartGame}
                        disabled={players.length === 0}
                        className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold text-2xl py-5 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
                    >
                        <div className="flex justify-center items-center space-x-3">
                            <Play className="w-8 h-8 fill-current" />
                            <span>INICIAR CORRIDA</span>
                        </div>
                    </button>
                </div>
             </div>
          </div>
        )}

        {/* RACING STATE */}
        {gameState === 'racing' && (
             <div className="w-full h-full flex flex-col p-4 overflow-y-auto space-y-2">
                {players.map((player) => (
                    <RaceTrackRow key={player.id} player={player} />
                ))}
             </div>
        )}
      </div>
    </div>
  );
};

// Component for a single lane in the race
const RaceTrackRow: React.FC<{ player: Player }> = ({ player }) => {
    // 15 Laps total
    const progress = (player.lapsCompleted / 15) * 100;
    
    return (
        <div className="relative h-16 bg-slate-800/80 rounded-lg border-b-2 border-slate-700 flex items-center px-4 overflow-hidden">
             {/* Lane markings */}
             <div className="absolute inset-0 opacity-20 flex justify-between px-10">
                 {[...Array(15)].map((_, i) => (
                     <div key={i} className="w-0.5 h-full bg-slate-500" />
                 ))}
             </div>
             
             {/* Finish Line */}
             <div className="absolute right-0 h-full w-8 bg-[url('https://www.transparenttextures.com/patterns/checkered-pattern.png')] opacity-50 z-0"></div>

             {/* Player Name Label */}
             <div className="absolute left-2 top-1 z-20 text-xs font-bold text-white drop-shadow-md bg-black/50 px-2 rounded">
                {player.name} <span className="text-yellow-400">Lap {player.lapsCompleted}/15</span>
             </div>

             {/* The Car */}
             <motion.div
                className="absolute z-10 flex items-center"
                initial={{ left: '0%' }}
                animate={{ left: `${Math.min(progress, 95)}%` }}
                transition={{ 
                    duration: player.lastLapTime > 0 ? 1 : 0.5, 
                    ease: "easeInOut" 
                }}
             >
                 <CarSVG color={player.color} />
                 {player.lastLapTime > 0 && (
                     <motion.div 
                        initial={{ opacity: 1, y: 0 }}
                        animate={{ opacity: 0, y: -20 }}
                        key={player.lapsCompleted} // Re-renders on lap change
                        className="absolute -top-6 left-0 text-xs font-mono text-green-400 whitespace-nowrap"
                     >
                        Last: {player.lastLapTime.toFixed(1)}s
                     </motion.div>
                 )}
             </motion.div>
        </div>
    );
};

const CarSVG = ({ color }: { color: string }) => (
    <div className="relative w-16 h-8 transform -scale-x-100"> 
        <svg viewBox="0 0 100 50" className="w-full h-full drop-shadow-lg">
            <path d="M10,40 L90,40 L95,25 L75,10 L35,10 L15,25 Z" fill={color} />
            <circle cx="25" cy="40" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
            <circle cx="75" cy="40" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
            <path d="M40,15 L70,15 L85,25 L40,25 Z" fill="#222" opacity="0.5" />
        </svg>
    </div>
);

export default HostView;