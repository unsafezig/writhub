import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";

import { Empty, Failure, Mark, Row, ScreenTitle, SkeletonRows, useTabScreenPadding } from "@/components/kit";
import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { discoverBooks } from "@/lib/api.gen";
import { bookStatus, label, verification, words } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { useLoad } from "@/lib/use-load";

function useDebounced(value: string): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), 350);
    return () => clearTimeout(timer);
  }, [value]);
  return settled;
}

function Standing() {
  const padding = useTabScreenPadding();
  const { me, failed, reload } = useMe();
  const status = me?.organization?.status ?? null;
  const canApply = status === null || status === "rejected" || status === "revoked";
  const line =
    status === "pending"
      ? "Your application is with the Writhub team. Listings open once an administrator has verified your organization."
      : status === "suspended"
        ? "Your organization is suspended, so listings and manuscripts are closed."
        : status === "rejected" || status === "revoked"
          ? "Your organization is not verified at the moment. You can send a new application."
          : "Only verified publishers can discover books here. Verification is done by a Writhub administrator, not by email alone.";
  return (
    <View className="flex-1 bg-background" style={padding}>
      <ScreenTitle>Discover</ScreenTitle>
      {!me ? (
        failed ? (
          <Failure what="Your account could not be loaded." onRetry={reload} />
        ) : (
          <SkeletonRows count={2} />
        )
      ) : (
        <View className="gap-inset">
          {status ? <Mark symbol="shield">{label(verification, status)}</Mark> : null}
          <Text className="text-[17px] leading-[25px] text-foreground">{line}</Text>
          {me.organization?.decisionNote ? (
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              Note from the reviewer: {me.organization.decisionNote}
            </Text>
          ) : null}
          {canApply ? (
            <Button className="min-h-[52px]" onPress={() => router.push("/publisher-apply")}>
              Apply as a publisher
            </Button>
          ) : null}
        </View>
      )}
    </View>
  );
}

function Listings() {
  const padding = useTabScreenPadding();
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const [scope, setScope] = useState<"all" | "saved">("all");
  const query = useDebounced(`${q}|${genre}|${language}`);
  const { data, loading, failed, reload } = useLoad(() => {
    const [title = "", g = "", l = ""] = query.split("|");
    return discoverBooks({
      ...(title.trim() ? { q: title.trim() } : {}),
      ...(g.trim() ? { genre: g.trim() } : {}),
      ...(l.trim() ? { language: l.trim() } : {}),
      ...(scope === "saved" ? { savedOnly: true } : {}),
    });
  }, `${query}|${scope}`);
  const books = data?.books ?? [];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={padding}
        data={books}
        keyExtractor={(book) => book.id}
        ListHeaderComponent={
          <View className="pb-item">
            <ScreenTitle>Discover</ScreenTitle>
            <Input accessibilityLabel="Search titles" placeholder="Search titles" value={q} onChangeText={setQ} returnKeyType="search" />
            <View className="flex-row gap-stack pt-stack">
              <Input accessibilityLabel="Genre" placeholder="Genre" value={genre} onChangeText={setGenre} className="flex-1" />
              <Input accessibilityLabel="Language" placeholder="Language" value={language} onChangeText={setLanguage} className="flex-1" />
            </View>
            <View className="pt-inset">
              <SegmentedControl
                options={[
                  { label: "All listings", value: "all" },
                  { label: "Saved", value: "saved" },
                ]}
                value={scope}
                onChange={setScope}
              />
            </View>
            {failed && !data ? <Failure what="Listings could not be loaded." onRetry={reload} /> : null}
            {loading && !data ? (
              <View className="pt-group">
                <SkeletonRows />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          data ? (
            <Empty
              line={scope === "saved" ? "Books you save will be kept here." : "No listings match yet. Authors choose when a book becomes discoverable."}
            />
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <Row
            serif
            title={item.title}
            last={index === books.length - 1}
            lines={[
              [item.genre, item.language].filter(Boolean).join(" · ") || null,
              item.shortDescription || null,
              `${label(bookStatus, item.status)} · ${words(item.wordCount)}`,
            ]}
            onPress={() => router.push({ pathname: "/listing/[id]", params: { id: item.id } })}
            trailing={item.saved ? <Mark symbol="bookmark" strong>Saved</Mark> : undefined}
          />
        )}
      />
    </KeyboardAvoidingView>
  );
}

export default function DiscoverScreen() {
  const { me } = useMe();
  return me?.organization?.status === "verified" ? <Listings /> : <Standing />;
}
