// src/hooks/usePlayer.js
// ──────────────────────────────────────────────────────────────
// Singleton audio player hook built on expo-av.
// Only one track plays at a time, globally across all screens.
// ──────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from "react";
import { Audio } from "expo-av";

// Shared singleton state so every screen sees the same player
let sharedSound = null;
let sharedTrack = null;
let sharedPlaying = false;
let sharedProgress = 0;
const playerListeners = new Set();

function broadcastPlayerState() {
  const state = {
    track:    sharedTrack,
    playing:  sharedPlaying,
    progress: sharedProgress,
  };
  playerListeners.forEach((fn) => fn(state));
}

export function usePlayer() {
  const [state, setState] = useState({
    track:    sharedTrack,
    playing:  sharedPlaying,
    progress: sharedProgress,
  });

  useEffect(() => {
    playerListeners.add(setState);
    return () => playerListeners.delete(setState);
  }, []);

  const play = useCallback(async (track) => {
    if (!track?.previewUrl) return;

    // Same track — toggle pause/play
    if (sharedTrack?.id === track.id && sharedSound) {
      if (sharedPlaying) {
        await sharedSound.pauseAsync();
        sharedPlaying = false;
      } else {
        await sharedSound.playAsync();
        sharedPlaying = true;
      }
      broadcastPlayerState();
      return;
    }

    // New track — unload previous
    if (sharedSound) {
      await sharedSound.unloadAsync();
      sharedSound = null;
    }

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { sound } = await Audio.Sound.createAsync(
        { uri: track.previewUrl },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;
          sharedPlaying  = status.isPlaying;
          sharedProgress = status.durationMillis
            ? status.positionMillis / status.durationMillis
            : 0;

          if (status.didJustFinish) {
            sharedPlaying  = false;
            sharedProgress = 0;
          }
          broadcastPlayerState();
        }
      );

      sharedSound   = sound;
      sharedTrack   = track;
      sharedPlaying = true;
      broadcastPlayerState();
    } catch (err) {
      console.error("[usePlayer] failed to load audio:", err.message);
    }
  }, []);

  const stop = useCallback(async () => {
    if (sharedSound) {
      await sharedSound.stopAsync();
      await sharedSound.unloadAsync();
      sharedSound   = null;
    }
    sharedTrack   = null;
    sharedPlaying = false;
    sharedProgress = 0;
    broadcastPlayerState();
  }, []);

  const pause = useCallback(async () => {
    if (sharedSound && sharedPlaying) {
      await sharedSound.pauseAsync();
      sharedPlaying = false;
      broadcastPlayerState();
    }
  }, []);

  return {
    track:    state.track,
    playing:  state.playing,
    progress: state.progress,
    play,
    stop,
    pause,
  };
}
