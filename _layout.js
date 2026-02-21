// app/_layout.js
// ─────────────────────────────────────────────────────────────
// Root layout: tab navigator + persistent MiniPlayer bar.
// ─────────────────────────────────────────────────────────────

import React from "react";
import { View, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import MiniPlayer from "../src/components/MiniPlayer";
import { colors } from "../src/theme";

function TabIcon({ name, focused }) {
  return (
    <Ionicons
      name={focused ? name : `${name}-outline`}
      size={22}
      color={focused ? colors.accent : colors.muted}
    />
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <View style={styles.root}>
          <Tabs
            screenOptions={{
              headerShown:          false,
              tabBarStyle:          styles.tabBar,
              tabBarActiveTintColor: colors.accent,
              tabBarInactiveTintColor: colors.muted,
              tabBarLabelStyle:     styles.tabLabel,
              tabBarBackground:     () => <View style={styles.tabBg} />,
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                title: "Search",
                tabBarIcon: ({ focused }) => (
                  <TabIcon name="search" focused={focused} />
                ),
              }}
            />
            <Tabs.Screen
              name="results"
              options={{
                title: "Results",
                tabBarIcon: ({ focused }) => (
                  <TabIcon name="musical-notes" focused={focused} />
                ),
              }}
            />
            <Tabs.Screen
              name="favorites"
              options={{
                title: "Saved",
                tabBarIcon: ({ focused }) => (
                  <TabIcon name="heart" focused={focused} />
                ),
              }}
            />
            {/* Hidden modal screens (not shown in tab bar) */}
            <Tabs.Screen
              name="track"
              options={{ href: null }}
            />
          </Tabs>

          {/* MiniPlayer sits above the tab bar */}
          <MiniPlayer />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  tabBar: {
    backgroundColor: "transparent",
    borderTopColor:  colors.border,
    borderTopWidth:  1,
    elevation: 0,
    height: 60,
    paddingBottom: 8,
  },
  tabBg: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
