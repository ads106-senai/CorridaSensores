export interface Alternative {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  alternatives: Alternative[];
  explanation: string;
  topic?: string;
}

export enum CarType {
  HATCH = 'Fiat Argo',
  SEDAN = 'Chevrolet Onix Plus',
  SUV = 'Jeep Compass',
  PICKUP = 'Fiat Strada',
  LUXURY = 'Toyota Corolla'
}

export interface Player {
  id: string;
  name: string;
  carType: CarType;
  lapsCompleted: number;
  lastLapTime: number; // in seconds
  status: 'idle' | 'racing' | 'finished' | 'dnf';
  color: string;
}

export type GameState = 'lobby' | 'racing' | 'podium';

export interface GameEvent {
  type: 'JOIN' | 'START_GAME' | 'LAP_COMPLETE' | 'LAP_DNF' | 'UPDATE_PLAYERS';
  payload?: any;
}