import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty, Failure, Notice, SkeletonRows } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { listMessages, sendMessage } from "@/lib/api.gen";
import { dayTime } from "@/lib/labels";
import { space } from "@/lib/theme";
import { failureText, useLoad } from "@/lib/use-load";
import { cn } from "@/lib/utils";

export default function ThreadScreen() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const insets = useSafeAreaInsets();
  const { data, loading, failed, reload } = useLoad(() => listMessages({ requestId }), requestId);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const messages = data?.messages ?? [];

  const send = async () => {
    const body = draft.trim();
    if (!body) return;
    setBusy(true);
    setProblem("");
    try {
      await sendMessage({ requestId, body });
      setDraft("");
      await reload();
    } catch (error) {
      setProblem(failureText(error, "The message could not be sent. Your text is still here."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}>
      <View className="flex-1 bg-background">
        <FlatList
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          data={messages}
          keyExtractor={(message) => message.id}
          contentContainerStyle={{ paddingHorizontal: space.margin, paddingVertical: space.inset, gap: space.item }}
          ListHeaderComponent={
            failed && !data ? <Failure what="Messages could not be loaded." onRetry={reload} /> : loading && !data ? <SkeletonRows /> : undefined
          }
          ListEmptyComponent={data ? <Empty line="Messages about this book stay between you two. Email addresses are never shown." /> : undefined}
          renderItem={({ item }) => (
            <View className={cn("max-w-[85%] rounded-card px-inset py-item", item.mine ? "self-end bg-primary" : "self-start bg-secondary")}>
              <Text className={cn("text-[17px] leading-[24px]", item.mine ? "text-primary-foreground" : "text-foreground")}>{item.body}</Text>
              <Text className={cn("pt-inline text-[13px]", item.mine ? "text-primary-foreground" : "text-muted-foreground")}>{dayTime(item.createdAt)}</Text>
            </View>
          )}
        />
        <View className="bg-background px-margin pt-stack" style={{ paddingBottom: insets.bottom + space.stack }}>
          {problem ? <Notice tone="problem">{problem}</Notice> : null}
          <View className="flex-row items-end gap-stack">
            <Input accessibilityLabel="Message" placeholder="Write a message" value={draft} onChangeText={setDraft} multiline className="max-h-[140px] flex-1" />
            <Button disabled={busy || !draft.trim()} onPress={send}>
              Send
            </Button>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
