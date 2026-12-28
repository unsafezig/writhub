import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty, Failure, Mark, Notice, SkeletonRows } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { listVerifications, reviewVerification, type ListVerificationsOutput } from "@/lib/api.gen";
import { day, label, verification } from "@/lib/labels";
import { space } from "@/lib/theme";
import { failureText, useLoad } from "@/lib/use-load";

type Application = ListVerificationsOutput["applications"][number];
type Decision = "verified" | "rejected" | "suspended" | "revoked";

function ApplicationCard({ item, onDone }: { item: Application; onDone: () => Promise<void> }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const decide = async (decision: Decision) => {
    setBusy(true);
    setProblem("");
    try {
      await reviewVerification({ organizationId: item.organizationId, decision, ...(note.trim() ? { note: note.trim() } : {}) });
      setNote("");
      await onDone();
    } catch (error) {
      setProblem(failureText(error, "The decision could not be saved."));
    } finally {
      setBusy(false);
    }
  };
  const facts: [string, string][] = [
    ["Registration", item.registrationNumber],
    ["Country", item.country],
    ["Website", item.website],
    ["Email", item.businessEmail],
    ["Address", item.address],
    ["Contact", item.contactPerson],
    ["Activities", item.activities],
  ];
  return (
    <View className="border-b-hairline border-border pb-group pt-inset">
      <Text className="font-display text-[22px] leading-[28px] text-foreground">{item.legalName}</Text>
      <View className="flex-row gap-inset pb-item pt-inline">
        <Mark symbol="shield" strong={item.status === "pending"}>
          {label(verification, item.status)}
        </Mark>
        <Text className="text-[13px] leading-[18px] text-muted-foreground">Applied {day(item.appliedAt)}</Text>
      </View>
      {facts.map(([name, value]) => (
        <Text key={name} className="pb-inline text-[15px] leading-[21px] text-foreground">
          <Text className="text-[15px] text-muted-foreground">{name}: </Text>
          {value}
        </Text>
      ))}
      {item.decisionNote ? <Notice>{`Last note: ${item.decisionNote}`}</Notice> : null}
      <Input accessibilityLabel="Note for the applicant" placeholder="Note for the applicant (optional)" value={note} onChangeText={setNote} className="mt-item" />
      {problem ? <Notice tone="problem">{problem}</Notice> : null}
      <View className="flex-row flex-wrap gap-stack pt-item">
        {item.status !== "verified" ? (
          <Button disabled={busy} onPress={() => void decide("verified")}>
            Verify
          </Button>
        ) : null}
        {item.status === "pending" ? (
          <Button variant="tinted" disabled={busy} onPress={() => void decide("rejected")}>
            Reject
          </Button>
        ) : null}
        {item.status === "verified" ? (
          <Button variant="tinted" disabled={busy} onPress={() => void decide("suspended")}>
            Suspend
          </Button>
        ) : null}
        {item.status === "verified" || item.status === "suspended" ? (
          <Button variant="tinted" disabled={busy} onPress={() => void decide("revoked")}>
            Revoke
          </Button>
        ) : null}
      </View>
    </View>
  );
}

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const { data, loading, failed, status, reload } = useLoad(listVerifications);
  const items = data?.applications ?? [];
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        data={items}
        keyExtractor={(item) => item.organizationId}
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.pause }}
        ListHeaderComponent={
          failed && !data ? (
            <Failure what={status === 403 ? "This area is for Writhub administrators." : "Applications could not be loaded."} onRetry={reload} />
          ) : loading && !data ? (
            <SkeletonRows />
          ) : undefined
        }
        ListEmptyComponent={data ? <Empty line="No publisher has applied yet." /> : undefined}
        renderItem={({ item }) => <ApplicationCard item={item} onDone={reload} />}
      />
    </KeyboardAvoidingView>
  );
}
