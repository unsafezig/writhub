import { Link } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field, Notice } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { signIn, signUp } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async () => {
    const address = email.trim();
    if (!address || password.length < 8) {
      setProblem("Enter your email and a password of at least 8 characters.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      if (mode === "in") await signIn(address, password);
      else {
        await signUp(address, password);
        setSent(true);
      }
    } catch {
      setProblem(
        mode === "in"
          ? "That email and password did not match. If you just signed up, confirm your email first."
          : "We could not create the account. Check the email address, or sign in if you already have one.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: space.margin,
          paddingTop: insets.top + space.pause,
          paddingBottom: insets.bottom + space.group,
        }}
      >
        <Text accessibilityRole="header" className="font-display text-[52px] leading-[60px] text-foreground">
          Writhub
        </Text>
        <Text className="pb-pause pt-stack font-display-italic text-[19px] leading-[27px] text-muted-foreground">
          Authors create the work. Publishers request access. Authors decide who reads it.
        </Text>

        {sent ? (
          <View className="gap-item">
            <Text className="text-[17px] leading-[24px] text-foreground">
              We sent a confirmation link to {email.trim()}. Open it, then come back here and sign in.
            </Text>
            <Button
              variant="tinted"
              onPress={() => {
                setSent(false);
                setMode("in");
              }}
            >
              Back to sign in
            </Button>
          </View>
        ) : (
          <View>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType={mode === "in" ? "password" : "newPassword"}
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              onSubmitEditing={submit}
            />
            {problem ? <Notice tone="problem">{problem}</Notice> : null}
            <Button onPress={submit} disabled={busy} className="min-h-[52px]">
              {busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}
            </Button>
            <Button
              variant="ghost"
              className="mt-stack"
              onPress={() => {
                setMode(mode === "in" ? "up" : "in");
                setProblem("");
              }}
            >
              {mode === "in" ? "New here? Create an account" : "I already have an account"}
            </Button>
          </View>
        )}
        <Link href="/privacy" className="mt-group min-h-[44px] text-center text-[15px] text-muted-foreground">
          How Writhub handles your work
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
