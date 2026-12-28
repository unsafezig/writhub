import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type TextInputProps,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Padding for a tab screen's scroll content: the native tab bar insets iOS itself. */
export function useTabScreenPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group,
    paddingHorizontal: space.margin,
  };
}

export function ScreenTitle({ children, detail }: { children: string; detail?: string }) {
  return (
    <View className="pb-group">
      <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px] text-foreground">
        {children}
      </Text>
      {detail ? <Text className="mt-inline text-[15px] leading-[21px] text-muted-foreground">{detail}</Text> : null}
    </View>
  );
}

export function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="pb-item pt-group text-[17px] font-semibold text-foreground">
      {children}
    </Text>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading" className="gap-inset">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="gap-stack">
          <View className="h-[22px] w-2/3 rounded-control bg-muted" />
          <View className="h-[14px] w-1/2 rounded-control bg-muted" />
        </View>
      ))}
    </View>
  );
}

export function Failure({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View className="items-start gap-item py-group">
      <Text className="text-[17px] leading-[22px] text-foreground">{what}</Text>
      <Button variant="tinted" onPress={onRetry}>
        Try again
      </Button>
    </View>
  );
}

export function Empty({ line, action, onPress }: { line: string; action?: string; onPress?: () => void }) {
  return (
    <View className="items-start gap-item py-group">
      <Text className="font-display-italic text-[19px] leading-[26px] text-muted-foreground">{line}</Text>
      {action && onPress ? <Button onPress={onPress}>{action}</Button> : null}
    </View>
  );
}

export function Field({
  label,
  hint,
  className,
  ...props
}: TextInputProps & { label: string; hint?: string; className?: string }) {
  return (
    <View className="gap-inline pb-inset">
      <Text className="text-[15px] font-medium text-foreground">{label}</Text>
      <Input
        accessibilityLabel={label}
        className={cn(props.multiline ? "min-h-[120px] py-3" : "", className)}
        textAlignVertical={props.multiline ? "top" : "center"}
        {...props}
      />
      {hint ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{hint}</Text> : null}
    </View>
  );
}

export function Notice({ children, tone = "plain" }: { children: string; tone?: "plain" | "problem" }) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      className={cn("pb-item text-[15px] leading-[21px]", tone === "problem" ? "text-destructive" : "text-muted-foreground")}
    >
      {children}
    </Text>
  );
}

/** A small state mark: symbol and word in one tone. */
export function Mark({ symbol, children, strong }: { symbol: SFSymbol; children: string; strong?: boolean }) {
  const c = useThemeColors();
  return (
    <View className="flex-row items-center gap-inline">
      <SymbolView {...symbolProps(symbol)} size={15} tintColor={strong ? c.primary : c.mutedForeground} />
      <Text className={cn("text-[13px] leading-[18px]", strong ? "font-semibold text-primary" : "text-muted-foreground")}>
        {children}
      </Text>
    </View>
  );
}

export function Choices<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <View accessibilityLabel={label} className="flex-row flex-wrap gap-stack pb-inset">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={cn(
              "min-h-[44px] items-center justify-center rounded-control px-4",
              selected ? "bg-primary active:opacity-90" : "bg-secondary active:opacity-80",
            )}
          >
            <Text className={cn("text-[15px]", selected ? "font-semibold text-primary-foreground" : "text-foreground")}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One line of a list: the whole row is the target. */
export function Row({
  title,
  lines,
  onPress,
  trailing,
  serif,
  last,
}: {
  title: string;
  lines?: (string | null | undefined)[];
  onPress?: () => void;
  trailing?: ReactNode;
  serif?: boolean;
  last?: boolean;
}) {
  const body = (
    <View className={cn("min-h-[64px] justify-center gap-inline py-item", last ? "" : "border-b-hairline border-border")}>
      <Text className={cn("text-foreground", serif ? "font-display text-[22px] leading-[28px]" : "text-[17px] leading-[22px] font-medium")}>
        {title}
      </Text>
      {(lines ?? []).filter(Boolean).map((line, i) => (
        <Text key={i} className="text-[15px] leading-[21px] text-muted-foreground">
          {line}
        </Text>
      ))}
      {trailing ? <View className="pt-inline">{trailing}</View> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="active:opacity-70">
      {body}
    </Pressable>
  );
}

/** A pushed screen that holds text fields: the keyboard never covers the field in use. */
export function FormScreen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: space.margin,
          paddingTop: space.inset,
          paddingBottom: insets.bottom + space.pause,
        }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
