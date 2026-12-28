import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Failure, SkeletonRows } from "@/components/kit";
import { Text } from "@/components/ui/Text";
import { readManuscript } from "@/lib/api.gen";
import { day, dayTime, label, material } from "@/lib/labels";
import { space } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Block = { key: string; text: string; mark: boolean };

export default function ReaderScreen() {
  const { versionId } = useLocalSearchParams<{ versionId: string }>();
  const insets = useSafeAreaInsets();
  const { data, loading, failed, status, reload } = useLoad(() => readManuscript({ versionId }), versionId);

  // The reader's name returns between passages, so any capture of the page names who was reading.
  const stamp = data?.reader ? `${data.reader} · ${dayTime(data.accessedAt)}` : null;
  const blocks = useMemo<Block[]>(() => {
    if (!data) return [];
    const paragraphs = data.content.split(/\n\s*\n|\n/).filter((p) => p.trim());
    const out: Block[] = [];
    paragraphs.forEach((text, i) => {
      if (stamp && i > 0 && i % 8 === 0) out.push({ key: `m${i}`, text: stamp, mark: true });
      out.push({ key: `p${i}`, text, mark: false });
    });
    return out;
  }, [data, stamp]);

  return (
    <View className="flex-1 bg-background">
      <FlatList
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        data={blocks}
        keyExtractor={(block) => block.key}
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        ListHeaderComponent={
          data ? (
            <View className="pb-group">
              <Text accessibilityRole="header" className="font-display text-[28px] leading-[36px] text-foreground">
                {data.title}
              </Text>
              <Text className="pt-inline text-[15px] leading-[21px] text-muted-foreground">
                {data.label} · {label(material, data.kind)}
              </Text>
              {data.reader ? (
                <View className="mt-inset rounded-control bg-secondary p-inset">
                  <Text className="text-[15px] font-semibold leading-[21px] text-foreground">Reading as {data.reader}</Text>
                  <Text className="text-[13px] leading-[18px] text-muted-foreground">
                    Opened {dayTime(data.accessedAt)}
                    {data.expiresAt ? ` · open until ${day(data.expiresAt)}` : ""}. The author sees each time you open this text. It is
                    shared for your evaluation only.
                  </Text>
                </View>
              ) : null}
            </View>
          ) : failed ? (
            <Failure
              what={
                status === 403 || status === 404
                  ? "You do not have access to this manuscript. It may have ended or been withdrawn."
                  : "The manuscript could not be loaded."
              }
              onRetry={reload}
            />
          ) : loading ? (
            <SkeletonRows count={6} />
          ) : undefined
        }
        renderItem={({ item }) =>
          item.mark ? (
            <Text selectable={false} className="py-item text-center text-[13px] leading-[18px] text-muted-foreground">
              {item.text}
            </Text>
          ) : (
            <Text selectable={false} className="pb-inset font-reading text-[19px] leading-[30px] text-foreground">
              {item.text}
            </Text>
          )
        }
      />
    </View>
  );
}
