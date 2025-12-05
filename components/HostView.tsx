import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GameEvent, Player, Question, GameState } from '../types';
import { DEFAULT_QUESTIONS, CAR_COLORS } from '../constants';
import { initComms, sendEvent } from '../services/comms';
import { generateQuestions } from '../services/geminiService';
import { Play, Users, Trophy, Cpu, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface HostViewProps {
  onBack: () => void;
}

const HostView: React.FC<HostViewProps> = ({ onBack }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState>('lobby');
  const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTIONS);
  // Fix: Removed apiKey state
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    initComms((event: GameEvent) => {
      if (event.type === 'JOIN') {
        const newPlayer: Player = event.payload;
        setPlayers((prev) => {
            // Prevent duplicates (simple check by name for this demo, usually ID)
            if (prev.find(p => p.name === newPlayer.name)) return prev;
            return [...prev, { ...newPlayer, color: CAR_COLORS[prev.length % CAR_COLORS.length] }];
        });
      } else if (event.type === 'LAP_COMPLETE') {
        const { playerId, time } = event.payload;
        handlePlayerLap(playerId, time);
      } else if (event.type === 'LAP_DNF') {
         // Could play a crash sound or show a visual indicator
      }
    });
  }, []);

  const handlePlayerLap = (playerName: string, lapDuration: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.name === playerName) {
        // Trigger movement
        return {
           ...p, 
           lapsCompleted: p.lapsCompleted + 1,
           lastLapTime: lapDuration,
           status: 'racing' // ensures animation triggers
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

  const handleGenerateQuestions = async () => {
    // Fix: Removed apiKey check and passed param
    setIsLoadingAI(true);
    setAiError('');
    try {
      const newQuestions = await generateQuestions();
      setQuestions(newQuestions);
    } catch (e) {
      setAiError("Falha ao gerar com IA. Usando padrão.");
      setQuestions(DEFAULT_QUESTIONS);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Winning Condition Check
  useEffect(() => {
    if (gameState === 'racing') {
      const allFinished = players.length > 0 && players.every(p => p.lapsCompleted >= 15);
      // OR specifically if someone finishes 15 laps, they enter "finished" state.
      // For this race, let's visualize progress. 
      // If a player hits 15 laps, they are done.
    }
  }, [players, gameState]);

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
             <div className="glass-panel max-w-4xl w-full p-8 rounded-3xl shadow-2xl border-t-4 border-yellow-500">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h2 className="text-4xl font-bold mb-2 race-font">Grid de Largada</h2>
                        <p className="text-slate-400">Aguardando jogadores conectarem...</p>
                        <p className="text-xs text-slate-500 mt-1">Abra este site em outras abas para entrar como Jogador.</p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                         {/* Fix: Removed API Key input UI */}
                        <button 
                            onClick={handleGenerateQuestions}
                            disabled={isLoadingAI}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${isLoadingAI ? 'bg-slate-700 text-slate-500' : 'bg-purple-700 hover:bg-purple-600 text-white'}`}
                        >
                            <Cpu className="w-4 h-4" />
                            <span>{isLoadingAI ? 'Gerando...' : 'Gerar Perguntas com IA'}</span>
                        </button>
                        {aiError && <span className="text-red-500 text-xs">{aiError}</span>}
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-h-[400px] overflow-y-auto">
                    {players.map((p) => (
                        <div key={p.id} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 flex items-center space-x-3">
                            <div className="w-3 h-12 rounded-full" style={{ backgroundColor: p.color }}></div>
                            <div>
                                <div className="font-bold text-lg truncate">{p.name}</div>
                                <div className="text-xs text-slate-400 uppercase">{p.carType}</div>
                            </div>
                        </div>
                    ))}
                    {players.length === 0 && (
                        <div className="col-span-full text-center py-12 text-slate-600 italic">
                            Nenhum piloto conectado ainda.
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleStartGame}
                    disabled={players.length === 0}
                    className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold text-2xl py-6 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
                >
                    <div className="flex justify-center items-center space-x-3">
                        <Play className="w-8 h-8 fill-current" />
                        <span>INICIAR CORRIDA</span>
                    </div>
                </button>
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
    // 15 Laps total.
    // We visualize progress purely.
    // If player.lapsCompleted changes, we animate the car moving forward and looping back or continuous?
    // Let's do a continuous bar that fills up to 15 laps (100%).
    
    const progress = (player.lapsCompleted / 15) * 100;
    
    // Animation for the car movement based on the LAST lap time. 
    // Wait, the prompt implies visualizing the race. "Lap time... will be X".
    // This implies we should see the car completing a lap.
    // Design decision: Show a progress bar for "Total Race" and a smaller indicator for "Current Lap"?
    // Simpler: The car moves across the screen. Each "crossing" is a lap.
    
    // We use a key to restart animation? No, standard Framer motion.
    // We want the car to take `player.lastLapTime` seconds to cross the screen whenever `player.lapsCompleted` increases.
    
    // Issue: React state updates are instant. We need to trigger an animation sequence.
    // We can use a visual "target" position.
    
    // Let's interpret the requirement "Move their cars" simply: 
    // The track is 15 segments long. The car jumps to the next segment?
    // Or smoother: The car moves smoothly across the screen relative to total progress.
    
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
                    duration: player.lastLapTime > 0 ? 1 : 0.5, // Visual catchup speed, real speed simulated by wait times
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
        {/* Simple Side Profile Car */}
        <svg viewBox="0 0 100 50" className="w-full h-full drop-shadow-lg">
            <path d="M10,40 L90,40 L95,25 L75,10 L35,10 L15,25 Z" fill={color} />
            <circle cx="25" cy="40" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
            <circle cx="75" cy="40" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
            <path d="M40,15 L70,15 L85,25 L40,25 Z" fill="#222" opacity="0.5" />
        </svg>
        {/* Flame effect could go here */}
    </div>
);

export default HostView;