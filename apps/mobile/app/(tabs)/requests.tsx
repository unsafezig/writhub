import { router } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import { Empty, Failure, Mark, Row, ScreenTitle, SkeletonRows, useTabScreenPadding } from "@/components/kit";
import { SegmentedControl } from "@/components/native";
import { listRequests } from "@/lib/api.gen";
import { accessStatus, day, label, material } from "@/lib/labels";
import { useLoad } from "@/lib/use-load";

export default function RequestsScreen() {
  const padding = useTabScreenPadding();
  const { data, loading, failed, reload } = useLoad(listRequests);
  const [side, setSide] = useState<"incoming" | "outgoing">("incoming");
  const hasBoth = (data?.outgoing.length ?? 0) > 0;
  const shown = hasBoth ? side : "incoming";
  const items = data ? data[shown] : [];

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={items}
      keyExtractor={(item) => item.id}
      onRefresh={reload}
      refreshing={loading && data !== null}
      ListHeaderComponent={
        <View>
          <ScreenTitle>Requests</ScreenTitle>
          {hasBoth ? (
            <View className="pb-inset">
              <SegmentedControl
                options={[
                  { label: "For my books", value: "incoming" },
                  { label: "Sent by me", value: "outgoing" },
                ]}
                value={side}
                onChange={setSide}
              />
            </View>
          ) : null}
          {failed && !data ? <Failure what="Requests could not be loaded." onRetry={reload} /> : null}
          {loading && !data ? <SkeletonRows /> : null}
        </View>
      }
      ListEmptyComponent={
        data ? (
          <Empty
            line={
              shown === "incoming"
                ? "When a verified publisher asks to read one of your books, the request waits here for your decision."
                : "Requests you send to authors will be listed here."
            }
          />
        ) : undefined
      }
      renderItem={({ item, index }) => (
        <Row
          title={shown === "incoming" ? item.organization : item.bookTitle}
          last={index === items.length - 1}
          lines={[
            shown === "incoming" ? `${item.bookTitle} · ${label(material, item.material)}` : label(material, item.material),
            `Asked ${day(item.createdAt)}${item.expiresAt ? ` · reads until ${day(item.expiresAt)}` : ""}`,
          ]}
          onPress={() => router.push({ pathname: "/request/[id]", params: { id: item.id } })}
          trailing={
            <Mark
              symbol={item.status === "approved" ? "book" : item.status === "requested" ? "tray" : "lock"}
              strong={item.status === "requested" || item.status === "approved"}
            >
              {label(accessStatus, item.status)}
            </Mark>
          }
        />
      )}
    />
  );
}
