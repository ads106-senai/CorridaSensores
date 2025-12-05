import { Peer, DataConnection } from 'peerjs';
import { GameEvent } from '../types';

let peer: Peer | null = null;
let connections: DataConnection[] = []; // For Host: list of connected players
let hostConn: DataConnection | null = null; // For Client: connection to host

// Prefix to avoid collisions on public PeerJS server
const APP_PREFIX = 'corrida-sensores-v1-';

export const initComms = async (
  role: 'host' | 'player',
  onMessage: (event: GameEvent) => void,
  roomId?: string
): Promise<string> => {
  // Cleanup previous session
  closeComms();

  return new Promise((resolve, reject) => {
    if (role === 'host') {
      // Generate a random 4-character room code
      const code = Math.random().toString(36).substring(2, 6).toUpperCase();
      const peerId = `${APP_PREFIX}${code}`;
      
      peer = new Peer(peerId);

      peer.on('open', (id) => {
        console.log('Host initialized with ID:', id);
        resolve(code); // Return just the simple code to the UI
      });

      peer.on('connection', (conn) => {
        connections.push(conn);
        conn.on('data', (data: any) => {
          onMessage(data as GameEvent);
        });
        conn.on('close', () => {
          connections = connections.filter(c => c !== conn);
        });
      });

      peer.on('error', (err) => {
        console.error('Peer error:', err);
        // If ID taken (rare with random), retry logic could go here
      });

    } else {
      // Player Role
      if (!roomId) {
        reject('Room ID required for player');
        return;
      }

      peer = new Peer(); // Client gets auto-generated ID

      peer.on('open', () => {
        const hostId = `${APP_PREFIX}${roomId.toUpperCase()}`;
        console.log('Connecting to host:', hostId);
        
        const conn = peer!.connect(hostId);
        
        conn.on('open', () => {
          hostConn = conn;
          resolve(roomId); // Connected!
        });

        conn.on('data', (data: any) => {
          onMessage(data as GameEvent);
        });

        conn.on('error', (err) => {
          console.error('Connection error:', err);
          reject(err);
        });
      });

      peer.on('error', (err) => reject(err));
    }
  });
};

export const sendEvent = (event: GameEvent) => {
  // Broadcast to all (Host sending to players)
  if (connections.length > 0) {
    connections.forEach(conn => {
      if (conn.open) conn.send(event);
    });
  }
  
  // Send to Host (Player sending to host)
  if (hostConn && hostConn.open) {
    hostConn.send(event);
  }
};

export const closeComms = () => {
  if (peer) {
    peer.destroy();
    peer = null;
  }
  connections = [];
  hostConn = null;
};