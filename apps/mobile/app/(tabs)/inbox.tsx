import { router } from "expo-router";
import { useEffect } from "react";
import { FlatList, View } from "react-native";

import { Empty, Failure, Row, ScreenTitle, SkeletonRows, useTabScreenPadding } from "@/components/kit";
import { listNotifications, markNotificationsRead } from "@/lib/api.gen";
import { dayTime } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { useLoad } from "@/lib/use-load";

export default function NoticesScreen() {
  const padding = useTabScreenPadding();
  const { reload: reloadMe } = useMe();
  const { data, loading, failed, reload } = useLoad(listNotifications);
  const items = data?.notifications ?? [];
  const unread = items.some((n) => !n.read);

  useEffect(() => {
    if (!unread) return;
    // Seen once they have been on screen; the badge follows.
    markNotificationsRead()
      .then(reloadMe)
      .catch(() => {});
  }, [unread, reloadMe]);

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
          <ScreenTitle>Notices</ScreenTitle>
          {failed && !data ? <Failure what="Notices could not be loaded." onRetry={reload} /> : null}
          {loading && !data ? <SkeletonRows /> : null}
        </View>
      }
      ListEmptyComponent={
        data ? <Empty line="Requests, decisions, messages and verification news will arrive here." /> : undefined
      }
      renderItem={({ item, index }) => (
        <Row
          title={item.title}
          last={index === items.length - 1}
          lines={[item.body || null, dayTime(item.createdAt)]}
          {...(item.requestId
            ? { onPress: () => router.push({ pathname: "/request/[id]", params: { id: item.requestId ?? "" } }) }
            : {})}
        />
      )}
    />
  );
}
