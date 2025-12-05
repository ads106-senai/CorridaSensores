import React, { useState, useEffect } from 'react';
import HostView from './components/HostView';
import PlayerView from './components/PlayerView';
import { Monitor, Smartphone } from 'lucide-react';

const App: React.FC = () => {
  const [role, setRole] = useState<'none' | 'host' | 'player'>('none');
  const [initialRoomId, setInitialRoomId] = useState<string>('');

  useEffect(() => {
    // Check for room parameter in URL
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setInitialRoomId(roomParam);
      setRole('player');
    }
  }, []);

  if (role === 'host') {
    return <HostView onBack={() => setRole('none')} />;
  }

  if (role === 'player') {
    return <PlayerView onBack={() => setRole('none')} initialRoomId={initialRoomId} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-black relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-yellow-600/20 to-transparent"></div>
      
      <div className="max-w-4xl w-full z-10 text-center">
        <h1 className="text-6xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4 race-font drop-shadow-lg">
          Corrida dos Sensores
        </h1>
        <p className="text-xl text-slate-400 mb-12 font-light">
          Simulador de Corrida Educacional - Sensores Industriais
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Host Button */}
          <button 
            onClick={() => setRole('host')}
            className="group relative bg-slate-800 hover:bg-slate-700 border border-slate-600 p-8 rounded-2xl transition-all hover:scale-105 hover:shadow-yellow-500/20 hover:shadow-2xl text-left"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-t-2xl"></div>
            <Monitor className="w-12 h-12 text-blue-400 mb-4 group-hover:rotate-6 transition-transform" />
            <h3 className="text-2xl font-bold text-white mb-2">Servidor / Telão</h3>
            <p className="text-slate-400 text-sm">Crie a sala e mostre a corrida na tela grande.</p>
          </button>

          {/* Player Button */}
          <button 
            onClick={() => setRole('player')}
            className="group relative bg-slate-800 hover:bg-slate-700 border border-slate-600 p-8 rounded-2xl transition-all hover:scale-105 hover:shadow-green-500/20 hover:shadow-2xl text-left"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-yellow-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-t-2xl"></div>
            <Smartphone className="w-12 h-12 text-green-400 mb-4 group-hover:-rotate-6 transition-transform" />
            <h3 className="text-2xl font-bold text-white mb-2">Piloto / Jogador</h3>
            <p className="text-slate-400 text-sm">Entre na corrida usando seu dispositivo para responder.</p>
          </button>
        </div>

        <div className="mt-16 text-slate-600 text-sm">
           Hospedado na Vercel? Compartilhe o link da sala gerado pelo servidor para conectar jogadores remotos.
        </div>
      </div>
    </div>
  );
};

export default App;