/**
 * useTitleMusic Hook
 * Manages background music for the title screen.
 */

import { useEffect, useRef, useState, useCallback } from 'react';

const TITLE_MUSIC_PATH = '/assets/audio/music/title_theme.mp3';
const DEFAULT_VOLUME = 0.3;

interface UseTitleMusicReturn {
  isPlaying: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  play: () => void;
  stop: () => void;
}

export function useTitleMusic(): UseTitleMusicReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Initialize audio element
  useEffect(() => {
    const audio = new Audio(TITLE_MUSIC_PATH);
    audio.loop = true;
    audio.volume = DEFAULT_VOLUME;
    audioRef.current = audio;

    // Auto-play on user interaction (to comply with browser autoplay policies)
    const handleInteraction = () => {
      if (audioRef.current && !isPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          // Autoplay blocked - wait for explicit user interaction
        });
      }
    };

    // Try to play immediately (may fail due to autoplay policy)
    handleInteraction();

    // Add event listeners for user interaction
    document.addEventListener('click', handleInteraction, { once: true });
    document.addEventListener('keydown', handleInteraction, { once: true });

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const play = useCallback(() => {
    if (audioRef.current && !isPlaying) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // Autoplay blocked
      });
    }
  }, [isPlaying]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      const newMuted = !isMuted;
      audioRef.current.muted = newMuted;
      setIsMuted(newMuted);
    }
  }, [isMuted]);

  return {
    isPlaying,
    isMuted,
    toggleMute,
    play,
    stop,
  };
}
