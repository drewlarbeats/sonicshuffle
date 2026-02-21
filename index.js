// app/index.js  — Home / Genre Search screen
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Pressable, ActivityIndicator, KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { colors, spacing, radius, font } from "../src/theme";

const SUGGESTIONS = [
  "pop","jazz","rock","metal","country","blues",
  "folk","edm","rnb","classical","soul","reggae","disco","funk",
];

export default function HomeScreen() {
  const [genres, setGenres] = useState(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const refs = [useRef(), useRef(), useRef()];
  const router  = useRouter();
  const insets  = useSafeAreaInsets();

  function setGenre(index, value) {
    const updated = [...genres];
    updated[index] = value;
    setGenres(updated);
  }

  function fillNextEmpty(val) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const i = genres.findIndex((g) => !g.trim());
    if (i !== -1) {
      setGenre(i, val);
      setTimeout(() => refs[i]?.current?.blur(), 50);
    } else {
      setGenre(0, val);
    }
  }

  async function handleSearch() {
    const filled = genres.filter((g) => g.trim());
    if (!filled.length) { setError("Enter at least one genre."); return; }

    setError(null);
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Navigate to results — it will fetch on its own
      router.push({ pathname: "/results", params: { genres: filled.join(",") } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.wordmark}>
            ANTI<Text style={styles.wordmarkAlt}>THESIS</Text>
          </Text>
          <Text style={styles.tagline}>Discover your musical opposite</Text>
        </View>

        {/* Genre inputs */}
        <View style={styles.inputGroup}>
          {genres.map((val, i) => (
            <View key={i} style={styles.inputWrap}>
              <Text style={styles.inputLabel}>
                Genre {i + 1}{i > 0 ? " (optional)" : ""}
              </Text>
              <TextInput
                ref={refs[i]}
                style={styles.input}
                value={val}
                onChangeText={(v) => setGenre(i, v)}
                placeholder={["e.g. pop", "e.g. jazz", "e.g. classical"][i]}
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType={i < 2 ? "next" : "search"}
                onSubmitEditing={() => {
                  if (i < 2) refs[i + 1]?.current?.focus();
                  else handleSearch();
                }}
              />
            </View>
          ))}
        </View>

        {/* Error */}
        {error && <Text style={styles.error}>{error}</Text>}

        {/* CTA button */}
        <TouchableOpacity onPress={handleSearch} disabled={loading} activeOpacity={0.85}>
          <LinearGradient
            colors={[colors.accent, colors.accentDim]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            {loading ? (
              <ActivityIndicator color={colors.bg} />
            ) : (
              <Text style={styles.buttonText}>FLIP IT</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Suggestion chips */}
        <Text style={styles.chipsLabel}>Quick picks</Text>
        <View style={styles.chips}>
          {SUGGESTIONS.map((g) => (
            <Pressable
              key={g}
              style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
              onPress={() => fillNextEmpty(g)}
            >
              <Text style={styles.chipText}>{g}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  wordmark: {
    fontSize: 52,
    fontWeight: font.bold,
    letterSpacing: 3,
    color: colors.text,
    lineHeight: 56,
  },
  wordmarkAlt: {
    color: colors.accent,
  },
  tagline: {
    color: colors.muted,
    fontSize: 13,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: spacing.xs,
  },

  // Inputs
  inputGroup: { gap: spacing.md, marginBottom: spacing.lg },
  inputWrap: {},
  inputLabel: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },

  error: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: spacing.sm,
  },

  // Button
  button: {
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  buttonText: {
    color: colors.bg,
    fontWeight: font.bold,
    fontSize: 17,
    letterSpacing: 2,
  },

  // Chips
  chipsLabel: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipPressed: {
    borderColor: colors.accent,
    backgroundColor: colors.accentFaint,
  },
  chipText: {
    color: colors.mutedBright,
    fontSize: 12,
  },
});
