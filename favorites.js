// src/store/favorites.js
// ──────────────────────────────────────────────────────────
// Lightweight favorites store backed by AsyncStorage.
// Exposes a simple hook: useFavorites()
// ──────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@antithesis:favorites";

// In-memory cache so reads are instant after first load
let memCache = null;
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => fn([...memCache]));
}

async function loadFromStorage() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    memCache = raw ? JSON.parse(raw) : [];
  } catch {
    memCache = [];
  }
}

async function saveToStorage() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memCache));
  } catch {
    // silently fail — non-critical
  }
}

/**
 * Hook: returns [ favorites[], toggleFavorite(track), isFavorite(id) ]
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState(memCache ?? []);

  useEffect(() => {
    // Subscribe to cross-component updates
    listeners.add(setFavorites);

    // Load on first mount if cache is empty
    if (memCache === null) {
      loadFromStorage().then(() => {
        setFavorites([...memCache]);
        notify();
      });
    }

    return () => listeners.delete(setFavorites);
  }, []);

  const toggleFavorite = useCallback((track) => {
    const exists = memCache.some((t) => t.id === track.id);

    if (exists) {
      memCache = memCache.filter((t) => t.id !== track.id);
    } else {
      // Store only the fields we need to avoid large payloads
      memCache = [
        {
          id:         track.id,
          name:       track.name,
          artist:     track.artist,
          albumArt:   track.albumArt,
          previewUrl: track.previewUrl,
          spotifyUrl: track.spotifyUrl,
          savedAt:    Date.now(),
        },
        ...memCache,
      ];
    }

    saveToStorage();
    notify();
  }, []);

  const isFavorite = useCallback(
    (id) => (memCache ?? []).some((t) => t.id === id),
    [favorites] // re-evaluate when favorites change
  );

  return [favorites, toggleFavorite, isFavorite];
}
