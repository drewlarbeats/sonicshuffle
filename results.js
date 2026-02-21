// app/results.js  — Antithesis Results screen
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, FlatList, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius, font } from "../src/theme";
import { searchAntithesis } from "../src/services/api";
import TrackCard from "../src/components/TrackCard";

export default function ResultsScreen() {
  const { genres }   = useLocalSearchParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const router  = useRouter();
  const insets  = useSafeAreaInsets();

  const fetch = useCallback(async () => {
    if (!genres) return;
    setLoading(true);
    setError(null);
    try {
      const genreList = genres.split(",").filter(Boolean);
      const data = await searchAntithesis(genreList, 6);
      setResults(data.results ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [genres]);

  useEffect(() => { fetch(); }, [fetch]);

  function openTrack(track) {
    router.push({ pathname: "/track", params: { id: track.id } });
  }

  // ── Empty / loading / error states ───────────────────────────
  if (!genres) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Nothing to show</Text>
        <Text style={styles.emptyBody}>
          Go to Search and enter some genres first.
        </Text>
        <TouchableOpacity onPress={() => router.push("/")} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go to Search</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
        <Text style={styles.loadingText}>Finding your antithesis…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="warning-outline" size={40} color={colors.danger} />
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorBody}>{error}</Text>
        <TouchableOpacity onPress={fetch} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={fetch}
          tintColor={colors.accent}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Antithesis</Text>
        <Text style={styles.subtitle}>
          {genres.split(",").filter(Boolean).join(" · ")}
        </Text>
      </View>

      {/* Result groups */}
      {results.map((group) => (
        <View key={group.originalInput} style={styles.group}>
          {/* Group header: original → opposite */}
          <View style={styles.groupHeader}>
            <Text style={styles.inputLabel}>{group.originalInput}</Text>
            <Ionicons
              name="swap-horizontal"
              size={14}
              color={colors.accent}
              style={{ marginHorizontal: spacing.xs }}
            />
            <Text style={styles.oppositeLabel}>{group.antithesisGenre}</Text>
          </View>

          {/* Horizontal scroll of track cards */}
          <FlatList
            data={group.tracks}
            keyExtractor={(t) => t.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardRow}
            ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
            renderItem={({ item }) => (
              <TrackCard track={item} onPress={openTrack} />
            )}
          />
        </View>
      ))}

      {results.length === 0 && !loading && (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptyBody}>Try a different genre combination.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xxl },

  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.md,
  },

  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.accent,
    fontSize: 32,
    fontWeight: font.bold,
    letterSpacing: 2,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 4,
  },

  group: { marginBottom: spacing.xl },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  inputLabel: {
    color: colors.mutedBright,
    fontSize: 14,
    fontWeight: font.medium,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  oppositeLabel: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: font.medium,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  cardRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },

  loadingText: {
    color: colors.muted,
    marginTop: spacing.md,
    fontSize: 14,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: font.medium,
  },
  emptyBody: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
  },
  errorTitle: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: font.medium,
  },
  errorBody: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
  },
  backBtn: {
    marginTop: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.accentFaint,
    borderRadius: radius.md,
  },
  backBtnText: { color: colors.accent, fontWeight: font.medium },
  retryBtn: {
    marginTop: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  retryText: { color: colors.text },
});
