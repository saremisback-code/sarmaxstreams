/// <reference types="youtube" />
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import type { Track } from '@/lib/youtube';

export type { Track };

interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  volume: number;
  progress: number;
  duration: number;
  currentTime: number;
  playerReady: boolean;
}

interface PlayerContextType extends PlayerState {
  play: (track: Track) => void;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  previous: () => void;
  setVolume: (v: number) => void;
  seekTo: (seconds: number) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  playerRef: React.MutableRefObject<YT.Player | null>;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: typeof YT;
  }
}

function safePlay(player: YT.Player | null) {
  try { if (player && typeof player.playVideo === 'function') player.playVideo(); } catch { /* ignore */ }
}

function safePause(player: YT.Player | null) {
  try { if (player && typeof player.pauseVideo === 'function') player.pauseVideo(); } catch { /* ignore */ }
}

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    queue: [],
    volume: 80,
    progress: 0,
    duration: 0,
    currentTime: 0,
    playerReady: false,
  });

  const playerRef = useRef<YT.Player | null>(null);
  const intervalRef = useRef<number | null>(null);
  const apiReady = useRef(false);
  const pendingVideoId = useRef<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (window.YT?.Player) { apiReady.current = true; return; }
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => {
      apiReady.current = true;
      if (pendingVideoId.current) {
        createPlayer(pendingVideoId.current);
        pendingVideoId.current = null;
      }
    };
  }, []);

  const startProgressTracking = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      try {
        const p = playerRef.current;
        if (p && typeof p.getCurrentTime === 'function') {
          const currentTime = p.getCurrentTime() || 0;
          const duration = p.getDuration() || 0;
          setState(prev => ({
            ...prev,
            currentTime,
            duration,
            progress: duration > 0 ? (currentTime / duration) * 100 : 0,
          }));
        }
      } catch { /* player not ready */ }
    }, 500);
  }, []);

  const createPlayer = useCallback((videoId: string) => {
    try {
      if (playerRef.current && typeof playerRef.current.loadVideoById === 'function') {
        playerRef.current.loadVideoById(videoId);
        setState(prev => ({ ...prev, playerReady: true }));
        return;
      }
    } catch { /* will create fresh */ }

    let container = document.getElementById('yt-player-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'yt-player-container';
      container.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;pointer-events:none;';
      document.body.appendChild(container);
    }
    const playerDiv = document.createElement('div');
    playerDiv.id = 'yt-player-' + Date.now();
    container.innerHTML = '';
    container.appendChild(playerDiv);

    setState(prev => ({ ...prev, playerReady: false }));

    playerRef.current = new window.YT.Player(playerDiv.id, {
      height: '1', width: '1', videoId,
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, rel: 0, origin: window.location.origin },
      events: {
        onReady: (event: YT.PlayerEvent) => {
          try {
            event.target.setVolume(stateRef.current.volume);
            event.target.playVideo();
            setState(prev => ({ ...prev, playerReady: true }));
            startProgressTracking();
          } catch { /* ignore */ }
        },
        onStateChange: (event: YT.OnStateChangeEvent) => {
          try {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setState(prev => ({ ...prev, isPlaying: true, playerReady: true }));
              startProgressTracking();
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              setState(prev => ({ ...prev, isPlaying: false }));
            } else if (event.data === window.YT.PlayerState.ENDED) {
              setState(prev => {
                if (prev.queue.length > 0) {
                  const [nextTrack, ...rest] = prev.queue;
                  setTimeout(() => createPlayer(nextTrack.id), 0);
                  return { ...prev, currentTrack: nextTrack, queue: rest, isPlaying: false };
                }
                return { ...prev, isPlaying: false, currentTime: 0, progress: 0 };
              });
            }
          } catch { /* ignore */ }
        },
        onError: () => {
          setState(prev => ({ ...prev, isPlaying: false }));
        },
      },
    });
  }, [startProgressTracking]);

  const play = useCallback((track: Track) => {
    setState(prev => ({ ...prev, currentTrack: track, isPlaying: false, currentTime: 0, progress: 0 }));
    if (!apiReady.current) { pendingVideoId.current = track.id; return; }
    createPlayer(track.id);
  }, [createPlayer]);

  const togglePlay = useCallback(() => {
    try {
      if (!playerRef.current) return;
      if (stateRef.current.isPlaying) safePause(playerRef.current);
      else safePlay(playerRef.current);
    } catch { /* ignore */ }
  }, []);

  const pause = useCallback(() => { safePause(playerRef.current); }, []);
  const resume = useCallback(() => { safePlay(playerRef.current); }, []);

  const next = useCallback(() => {
    setState(prev => {
      if (prev.queue.length > 0) {
        const [nextTrack, ...rest] = prev.queue;
        setTimeout(() => createPlayer(nextTrack.id), 0);
        return { ...prev, currentTrack: nextTrack, queue: rest, currentTime: 0, progress: 0 };
      }
      return prev;
    });
  }, [createPlayer]);

  const previous = useCallback(() => {
    try {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const t = playerRef.current.getCurrentTime() || 0;
        if (t > 3) playerRef.current.seekTo(0, true);
      }
    } catch { /* ignore */ }
  }, []);

  const setVolume = useCallback((v: number) => {
    setState(prev => ({ ...prev, volume: v }));
    try { playerRef.current?.setVolume(v); } catch { /* ignore */ }
  }, []);

  const seekTo = useCallback((seconds: number) => {
    try { playerRef.current?.seekTo(seconds, true); } catch { /* ignore */ }
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setState(prev => ({ ...prev, queue: [...prev.queue, track] }));
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState(prev => ({ ...prev, queue: prev.queue.filter((_, i) => i !== index) }));
  }, []);

  return (
    <PlayerContext.Provider value={{
      ...state, play, togglePlay, pause, resume, next, previous,
      setVolume, seekTo, addToQueue, removeFromQueue, playerRef,
    }}>
      {children}
    </PlayerContext.Provider>
  );
};
