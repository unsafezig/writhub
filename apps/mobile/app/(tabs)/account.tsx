import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Notice, Row, ScreenTitle, useTabScreenPadding } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { deleteAccount } from "@/lib/api.gen";
import { label, verification } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { signOut } from "@/lib/supabase-auth";

export default function AccountScreen() {
  const padding = useTabScreenPadding();
  const { me } = useMe();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const status = me?.organization?.status ?? null;
  const isAdmin = me?.roles.includes("admin") ?? false;

  const remove = async () => {
    setBusy(true);
    setProblem("");
    try {
      await deleteAccount();
      await signOut();
    } catch {
      setProblem("Your account could not be deleted. Nothing was removed.");
      setBusy(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={padding}>
      <ScreenTitle detail={me?.profile.displayName ? undefined : "Add a display name so publishers know who wrote the book."}>
        {me?.profile.displayName || "Account"}
      </ScreenTitle>
      <Row title="Author profile" lines={["What publishers may see about you"]} onPress={() => router.push("/profile")} />
      <Row
        title="Publisher verification"
        lines={[status ? `${me?.organization?.name ?? ""} · ${label(verification, status)}` : "Apply to discover and request manuscripts"]}
        onPress={() => router.push("/publisher-apply")}
      />
      {isAdmin ? (
        <Row title="Verification review" lines={["Approve, reject or suspend publishers"]} onPress={() => router.push("/admin")} />
      ) : null}
      <Row title="Privacy" lines={["How Writhub handles your work"]} onPress={() => router.push("/privacy")} last />

      <View className="gap-stack pt-pause">
        <Button variant="tinted" onPress={() => void signOut()}>
          Sign out
        </Button>
        {confirming ? (
          <View className="gap-stack pt-inset">
            <Text className="text-[15px] leading-[21px] text-foreground">
              This removes your profile, books, manuscripts, requests and messages for good.
            </Text>
            {problem ? <Notice tone="problem">{problem}</Notice> : null}
            <Button className="bg-destructive active:bg-destructive/90" disabled={busy} onPress={remove}>
              {busy ? "Deleting…" : "Delete everything"}
            </Button>
            <Button variant="ghost" onPress={() => setConfirming(false)}>
              Keep my account
            </Button>
          </View>
        ) : (
          <Button variant="ghost" onPress={() => setConfirming(true)}>
            Delete account
          </Button>
        )}
      </View>
    </ScrollView>
  );
}
