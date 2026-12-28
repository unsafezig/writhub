import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Writhub's idea: a manuscript on an editor's desk. Paper ground, blue-black ink, the editor's blue pencil for
// every decision; titles in Newsreader, the face a book is set in.
export const palette = {
  light: {
    background: "#f6f3ec",
    foreground: "#1b1f2a",
    card: "#fffdf8",
    cardForeground: "#1b1f2a",
    primary: "#1f4e8c",
    primaryForeground: "#ffffff",
    secondary: "#e9e6de",
    secondaryForeground: "#1b1f2a",
    muted: "#e9e6de",
    mutedForeground: "#5a5e69",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#dedbd3",
    input: "#e9e6de",
  },
  dark: {
    background: "#13151b",
    foreground: "#ece8df",
    card: "#1c1f27",
    cardForeground: "#ece8df",
    primary: "#8fb4e8",
    primaryForeground: "#0e1420",
    secondary: "#272a33",
    secondaryForeground: "#ece8df",
    muted: "#272a33",
    mutedForeground: "#a4a8b3",
    destructive: "#ff6b5e",
    destructiveForeground: "#14060a",
    border: "#2e313a",
    input: "#272a33",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
