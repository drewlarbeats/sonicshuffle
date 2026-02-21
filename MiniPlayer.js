// src/components/MiniPlayer.js
// ─────────────────────────────────────────────────────────────
// Sticky now-playing bar that floats above the tab bar.
// Visible whenever a track is loaded. Tapping opens TrackDetail.
// ─────────────────────────────────────────────────────────────

import React from "react";
import {
  View, Text, Image, TouchableOpacity, StyleSheet, Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, spacing, radius, shadow } from "../theme";
import { usePlayer } from "../hooks/usePlayer";

export default function MiniPlayer() {
  const { track, playing, progress, play, stop } = usePlayer();
  const router = useRouter();

  if (!track) return null;

  return (
    <Pressable
      style={styles.container}
      onPress={() => router.push({ pathname: "/track", params: { id: track.id } })}
    >
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Content row */}
      <View style={styles.row}>
        {track.albumArt ? (
          <Image source={{ uri: track.albumArt }} style={styles.art} />
        ) : (
          <View style={[styles.art, styles.artFallback]} />
        )}

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{track.name}</Text>
          <Text style={styles.artist} numberOfLines={1}>{track.artist}</Text>
        </View>

        <TouchableOpacity onPress={() => play(track)} style={styles.btn} hitSlop={8}>
          <Ionicons
            name={playing ? "pause-circle" : "play-circle"}
            size={36}
            color={colors.accent}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={stop} style={styles.btn} hitSlop={8}>
          <Ionicons name="close" size={22} color={colors.muted} />
        </TouchableOpacity>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.card,
  },
  progressTrack: {
    height: 2,
    backgroundColor: colors.border,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.accent,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  art: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
  },
  artFallback: {
    backgroundColor: colors.surfaceHigh,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
  },
  artist: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  btn: {
    padding: 2,
  },
});
