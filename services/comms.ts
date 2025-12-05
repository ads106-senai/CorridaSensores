import { GameEvent } from '../types';

const CHANNEL_NAME = 'senna_race_game_channel_v1';
let channel: BroadcastChannel | null = null;
let messageHandler: ((event: GameEvent) => void) | null = null;

export const initComms = (handler: (event: GameEvent) => void) => {
  if (channel) {
    channel.close();
  }
  channel = new BroadcastChannel(CHANNEL_NAME);
  messageHandler = handler;

  channel.onmessage = (ev) => {
    if (messageHandler && ev.data) {
      messageHandler(ev.data as GameEvent);
    }
  };
};

export const sendEvent = (event: GameEvent) => {
  if (channel) {
    channel.postMessage(event);
  }
};

export const closeComms = () => {
  if (channel) {
    channel.close();
    channel = null;
  }
};