import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CarType, GameEvent, Question, Player, GameState } from '../types';
import { CAR_TYPES_DATA } from '../constants';
import { sendEvent, initComms } from '../services/comms';
import { CheckCircle, XCircle, Timer, AlertTriangle } from 'lucide-react';

interface PlayerViewProps {
  onBack: () => void;
}

const PlayerView: React.FC<PlayerViewProps> = ({ onBack }) => {
  const [gameState, setGameState] = useState<GameState>('lobby');
  const [playerName, setPlayerName] = useState('');
  const [selectedCar, setSelectedCar] = useState<CarType>(CarType.HATCH);
  const [joined, setJoined] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // Game Play State
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [waitingForNext, setWaitingForNext] = useState(false); // Waiting for race start or cooldown
  const [startTime, setStartTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedAlt, setSelectedAlt] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  
  // Queue logic for re-asking questions
  const [questionQueue, setQuestionQueue] = useState<number[]>([]);

  // Refs
  // Fix: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout to avoid namespace errors
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initComms((event: GameEvent) => {
      if (event.type === 'START_GAME') {
        setQuestions(event.payload.questions);
        // Initialize queue: [0, 1, 2, ... 14]
        const initialQueue = event.payload.questions.map((_: any, i: number) => i);
        setQuestionQueue(initialQueue);
        setGameState('racing');
        startQuestion(initialQueue[0]);
      }
    });
  }, []);

  const handleJoin = () => {
    if (!playerName.trim()) return;
    const player: Player = {
      id: crypto.randomUUID(),
      name: playerName,
      carType: selectedCar,
      lapsCompleted: 0,
      lastLapTime: 0,
      status: 'idle',
      color: '#fff' // handled by host
    };
    sendEvent({ type: 'JOIN', payload: player });
    setJoined(true);
  };

  const startQuestion = (qIndex: number) => {
    setCurrentQIndex(qIndex);
    setWaitingForNext(false);
    setSelectedAlt(null);
    setFeedback(null);
    setStartTime(Date.now());
    setTimeLeft(60);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeOut = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    handleAnswer(null); // Treat as incorrect
  };

  const handleAnswer = (altId: string | null) => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    const currentQ = questions[currentQIndex];
    const isCorrect = altId ? currentQ.alternatives.find(a => a.id === altId)?.isCorrect : false;
    const responseTime = (Date.now() - startTime) / 1000;

    setSelectedAlt(altId);
    
    if (isCorrect) {
      setFeedback('correct');
      setFeedbackMsg(currentQ.explanation);
      
      // Calculate Lap Time Logic
      // "time to response above 40 seconds plus 40 seconds"
      // Interpretation: Lap Time = Math.max(0, responseTime - 40) + 40.
      // E.g. 5s answer -> 40s lap. 50s answer -> 50s lap.
      const lapTime = Math.max(0, responseTime - 40) + 40;
      
      sendEvent({ 
        type: 'LAP_COMPLETE', 
        payload: { playerId: playerName, time: lapTime } // sending Name as ID for simplicity in this demo
      });

      // Remove from queue
      const newQueue = questionQueue.slice(1);
      setQuestionQueue(newQueue);

      setTimeout(() => {
        if (newQueue.length > 0) {
          startQuestion(newQueue[0]);
        } else {
          setGameState('podium'); // Finished all questions
        }
      }, 3000); // 3s reading explanation

    } else {
      setFeedback('incorrect');
      setFeedbackMsg(currentQ.explanation);
      
      sendEvent({ type: 'LAP_DNF' });

      // Move current question to index + 2 (or end if fewer)
      // Current queue is [current, next, next+1, ...]
      // We want [next, next+1, current, ...]
      const current = questionQueue[0];
      const remainder = questionQueue.slice(1);
      let newQueue;
      if (remainder.length >= 2) {
         newQueue = [...remainder.slice(0, 2), current, ...remainder.slice(2)];
      } else {
         newQueue = [...remainder, current];
      }
      setQuestionQueue(newQueue);

      setTimeout(() => {
        startQuestion(newQueue[0]);
      }, 4000); // 4s penalty/reading
    }
  };

  if (!joined) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full glass-panel p-6 rounded-2xl shadow-2xl">
          <h2 className="text-3xl text-center text-yellow-400 mb-6 race-font">Inscrição Piloto</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 mb-2">Nome do Piloto</label>
              <input 
                type="text" 
                className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
                placeholder="Ex: Ayrton"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={12}
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2">Veículo</label>
              <div className="grid grid-cols-2 gap-2">
                {CAR_TYPES_DATA.map((car) => (
                  <button
                    key={car.id}
                    onClick={() => setSelectedCar(car.id as CarType)}
                    className={`p-3 rounded-lg border-2 text-sm font-bold transition-all ${
                      selectedCar === car.id 
                        ? 'border-yellow-500 bg-slate-700 text-yellow-500' 
                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {car.label}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleJoin}
              disabled={!playerName.trim()}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              ENTRAR NA CORRIDA
            </button>
            <button onClick={onBack} className="w-full text-slate-500 text-sm hover:text-white">Voltar ao Menu</button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="animate-pulse mb-8">
          <CarIcon className="w-24 h-24 text-yellow-500 mx-auto" />
        </div>
        <h2 className="text-4xl text-white font-bold mb-4 race-font">Aguardando Largada...</h2>
        <p className="text-slate-400 text-xl">Prepare-se, {playerName}!</p>
        <div className="mt-8 p-4 bg-slate-800 rounded-lg">
          <p className="text-sm text-slate-500">Olhe para a tela principal para ver a pista.</p>
        </div>
      </div>
    );
  }

  if (gameState === 'podium') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-5xl text-yellow-400 font-bold mb-6 race-font">Corrida Finalizada!</h2>
        <p className="text-white text-xl">Você completou todas as voltas.</p>
        <p className="text-slate-400 mt-4">Verifique sua posição no telão.</p>
        <button onClick={() => window.location.reload()} className="mt-8 bg-slate-700 px-6 py-3 rounded text-white">Sair</button>
      </div>
    );
  }

  const currentQ = questions[currentQIndex];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-2">
          <span className="text-yellow-500 font-bold text-xl">{playerName}</span>
        </div>
        <div className={`flex items-center space-x-2 px-4 py-2 rounded-full font-mono text-xl font-bold ${timeLeft < 10 ? 'bg-red-900 text-red-200' : 'bg-slate-800 text-white'}`}>
          <Timer className="w-5 h-5" />
          <span>{timeLeft}s</span>
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode='wait'>
        {currentQ && !feedback && (
          <motion.div 
            key="question"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col"
          >
            <div className="bg-slate-800 p-6 rounded-2xl shadow-lg mb-6 border border-slate-700">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Questão {15 - questionQueue.length + 1} de 15</span>
              <p className="text-xl text-white font-medium leading-relaxed">{currentQ.text}</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {currentQ.alternatives.map((alt) => (
                <button
                  key={alt.id}
                  onClick={() => handleAnswer(alt.id)}
                  className="bg-white hover:bg-slate-200 text-slate-900 p-4 rounded-xl text-left font-semibold shadow transition-colors active:scale-95"
                >
                  {alt.text}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {feedback && (
          <motion.div 
            key="feedback"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 ${feedback === 'correct' ? 'bg-green-900/50 border-green-500' : 'bg-red-900/50 border-red-500'}`}
          >
            {feedback === 'correct' ? (
              <CheckCircle className="w-24 h-24 text-green-500 mb-4" />
            ) : (
              <XCircle className="w-24 h-24 text-red-500 mb-4" />
            )}
            
            <h3 className="text-3xl font-bold text-white mb-2 race-font">
              {feedback === 'correct' ? 'ACERTOU!' : 'ERROU!'}
            </h3>
            
            <p className="text-center text-slate-300 text-lg mb-8">
              {feedbackMsg}
            </p>

            {feedback === 'correct' ? (
              <div className="bg-green-600 text-white px-6 py-2 rounded-full font-bold animate-bounce">
                Acelerando Carro...
              </div>
            ) : (
              <div className="bg-red-600 text-white px-6 py-2 rounded-full font-bold">
                Motor parou... +4s
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Simple Icon Component
const CarIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19 17h2c.6 0 1-.5 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1 0-1.8.7-2 1.6l-1 6c-.1.5.3 1 .8 1.1.1 0 .2 0 .2 0 .5 0 .9-.3 1-.8L4.6 12h1.9c-.3.8-1 1.4-1.9 1.6-.6.1-1.1.6-1.1 1.2V16c0 .6.4 1 1 1h2c0 1.7 1.3 3 3 3s3-1.3 3-3h3c0 1.7 1.3 3 3 3s3-1.3 3-3zm-9.5 1.5c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5zm8 0c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z" />
  </svg>
);

export default PlayerView;