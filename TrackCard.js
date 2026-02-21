// src/components/TrackCard.js
// ─────────────────────────────────────────────────────────────
// Displays album art, track name, artist, and play/favorite
// controls. Highlights when the track is currently playing.
// ─────────────────────────────────────────────────────────────

import React, { memo } from "react";
import {
  View, Text, Image, TouchableOpacity, StyleSheet, Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { colors, radius, spacing, shadow } from "../theme";
import { usePlayer } from "../hooks/usePlayer";
import { useFavorites } from "../store/favorites";

const CARD_WIDTH = 160;

function TrackCard({ track, onPress, style }) {
  const { track: nowPlaying, playing, play } = usePlayer();
  const [, toggleFavorite, isFavorite] = useFavorites();

  const isThisPlaying = nowPlaying?.id === track.id && playing;
  const isFav         = isFavorite(track.id);

  function handlePlay() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onPress) { onPress(track); return; }
    play(track);
  }

  function handleFav() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(track);
  }

  return (
    <Pressable
      style={[styles.card, isThisPlaying && styles.cardActive, style]}
      onPress={handlePlay}
    >
      {/* Album art */}
      <View style={styles.artWrap}>
        {track.albumArt ? (
          <Image source={{ uri: track.albumArt }} style={styles.art} />
        ) : (
          <View style={[styles.art, styles.artFallback]} />
        )}

        {/* Play overlay */}
        <View style={[styles.playOverlay, isThisPlaying && styles.playOverlayActive]}>
          <Ionicons
            name={isThisPlaying ? "pause" : track.previewUrl ? "play" : "open-outline"}
            size={22}
            color={colors.bg}
          />
        </View>
      </View>

      {/* Info row */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{track.name}</Text>
        <Text style={styles.artist} numberOfLines={1}>{track.artist}</Text>

        {/* Bottom row: no-preview badge + fav button */}
        <View style={styles.bottom}>
          {!track.previewUrl && (
            <Text style={styles.noPreview}>no preview</Text>
          )}
          <TouchableOpacity onPress={handleFav} style={styles.favBtn} hitSlop={8}>
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={15}
              color={isFav ? colors.accent : colors.muted}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    ...shadow.card,
  },
  cardActive: {
    borderColor: colors.accent,
    ...shadow.accent,
  },
  artWrap: {
    width: "100%",
    aspectRatio: 1,
    position: "relative",
  },
  art: {
    width: "100%",
    height: "100%",
  },
  artFallback: {
    backgroundColor: colors.surfaceHigh,
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0,
  },
  playOverlayActive: {
    opacity: 1,
  },
  info: {
    padding: spacing.sm,
  },
  name: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 2,
  },
  artist: {
    color: colors.muted,
    fontSize: 11,
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  noPreview: {
    color: colors.muted,
    fontSize: 9,
    opacity: 0.6,
  },
  favBtn: {
    marginLeft: "auto",
  },
});

export default memo(TrackCard);
