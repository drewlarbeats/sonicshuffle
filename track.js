// app/track.js  — Track Detail + Full Player screen
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useState } from "react";
import {
  View, Text, Image, StyleSheet, TouchableOpacity,
  ActivityIndicator, ScrollView, Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { colors, spacing, radius, font, shadow } from "../src/theme";
import { getTrackPreview } from "../src/services/api";
import { usePlayer } from "../src/hooks/usePlayer";
import { useFavorites } from "../src/store/favorites";

function msToTime(ms) {
  if (!ms) return "--:--";
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function TrackScreen() {
  const { id }    = useLocalSearchParams();
  const [track, setTrack]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const { track: nowPlaying, playing, progress, play } = usePlayer();
  const [, toggleFavorite, isFavorite] = useFavorites();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();

  const isThisPlaying = nowPlaying?.id === id && playing;
  const isFav = track ? isFavorite(track.id) : false;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTrackPreview(id)
      .then(setTrack)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  function handlePlay() {
    if (!track) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    play(track);
  }

  function handleFav() {
    if (!track) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(track);
  }

  // ── Loading ───────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (error || !track) {
    return (
      <View style={styles.center}>
        <Ionicons name="warning-outline" size={40} color={colors.danger} />
        <Text style={styles.errorText}>{error ?? "Track not found."}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
    >
      {/* Blurred hero art + gradient */}
      <View style={styles.hero}>
        {track.albumArt?.large ? (
          <Image
            source={{ uri: track.albumArt.large }}
            style={styles.heroArt}
            blurRadius={18}
          />
        ) : (
          <View style={[styles.heroArt, { backgroundColor: colors.surfaceHigh }]} />
        )}
        <LinearGradient
          colors={["transparent", colors.bg]}
          style={StyleSheet.absoluteFill}
        />

        {/* Back button */}
        <TouchableOpacity
          style={[styles.backCircle, { top: insets.top + spacing.sm }]}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Album art (crisp, centred) */}
      <View style={styles.artWrap}>
        {track.albumArt?.large ? (
          <Image
            source={{ uri: track.albumArt.large }}
            style={[styles.art, isThisPlaying && shadow.accent]}
          />
        ) : (
          <View style={[styles.art, styles.artFallback]} />
        )}
      </View>

      {/* Track info */}
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.trackName}>{track.name}</Text>
            <Text style={styles.artist}>{track.artist}</Text>
            {track.album && (
              <Text style={styles.album}>{track.album} · {track.releaseDate?.slice(0, 4)}</Text>
            )}
          </View>
          <TouchableOpacity onPress={handleFav} hitSlop={10}>
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={26}
              color={isFav ? colors.accent : colors.muted}
            />
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        {isThisPlaying && (
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>
                {msToTime((track.durationMs ?? 30000) * progress)}
              </Text>
              <Text style={styles.timeText}>0:30</Text>
            </View>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          {track.previewUrl ? (
            <TouchableOpacity style={styles.playBtn} onPress={handlePlay} activeOpacity={0.8}>
              <Ionicons
                name={isThisPlaying ? "pause" : "play"}
                size={30}
                color={colors.bg}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.noPreviewBox}>
              <Text style={styles.noPreviewText}>No 30s preview available</Text>
            </View>
          )}

          {track.spotifyUrl && (
            <TouchableOpacity
              style={styles.spotifyBtn}
              onPress={() => Linking.openURL(track.spotifyUrl)}
            >
              <Ionicons name="open-outline" size={16} color={colors.accent} />
              <Text style={styles.spotifyBtnText}>Open in Spotify</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Meta chips */}
        <View style={styles.meta}>
          {track.explicit && (
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>EXPLICIT</Text>
            </View>
          )}
          {track.popularity != null && (
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>POPULARITY {track.popularity}</Text>
            </View>
          )}
          {track.durationMs && (
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>{msToTime(track.durationMs)}</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },

  center: {
    flex: 1, backgroundColor: colors.bg,
    alignItems: "center", justifyContent: "center",
    padding: spacing.xl, gap: spacing.md,
  },
  errorText: { color: colors.danger, textAlign: "center" },
  backBtn: {
    paddingVertical: 10, paddingHorizontal: spacing.lg,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
  },
  backBtnText: { color: colors.text },

  hero: {
    height: 280,
    position: "relative",
  },
  heroArt: {
    ...StyleSheet.absoluteFillObject,
    width: "100%", height: "100%",
  },
  backCircle: {
    position: "absolute",
    left: spacing.md,
    width: 38, height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center", justifyContent: "center",
  },

  artWrap: {
    alignItems: "center",
    marginTop: -80,
    marginBottom: spacing.lg,
  },
  art: {
    width: 200, height: 200,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  artFallback: { backgroundColor: colors.surfaceHigh },

  info: {
    paddingHorizontal: spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  trackName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: font.bold,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  artist: {
    color: colors.textSoft,
    fontSize: 15,
  },
  album: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },

  progressWrap: { marginBottom: spacing.lg },
  progressTrack: {
    height: 3, backgroundColor: colors.border, borderRadius: 3,
  },
  progressFill: {
    height: "100%", backgroundColor: colors.accent, borderRadius: 3,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  timeText: { color: colors.muted, fontSize: 11 },

  controls: {
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  playBtn: {
    width: 72, height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.accent,
  },
  noPreviewBox: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
  },
  noPreviewText: { color: colors.muted, fontSize: 13 },
  spotifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.accentDim,
    borderRadius: radius.pill,
  },
  spotifyBtnText: { color: colors.accent, fontSize: 13 },

  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  metaChip: {
    paddingVertical: 4, paddingHorizontal: spacing.sm,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaChipText: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 0.8,
  },
});
