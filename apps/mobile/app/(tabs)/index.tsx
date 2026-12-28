import { router } from "expo-router";
import { FlatList, Pressable, View } from "react-native";

import { Empty, Failure, Mark, Row, ScreenTitle, SkeletonRows, useTabScreenPadding } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { listMyBooks } from "@/lib/api.gen";
import { bookStatus, label, words } from "@/lib/labels";
import { useLoad } from "@/lib/use-load";

export default function DeskScreen() {
  const padding = useTabScreenPadding();
  const { data, loading, failed, reload } = useLoad(listMyBooks);
  const books = data?.books ?? [];
  const waiting = books.reduce((sum, book) => sum + book.pendingRequests, 0);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={books}
      keyExtractor={(book) => book.id}
      onRefresh={reload}
      refreshing={loading && data !== null}
      ListHeaderComponent={
        <View>
          <ScreenTitle>Desk</ScreenTitle>
          {waiting > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate("/requests")}
              className="mb-group min-h-[52px] justify-center rounded-control bg-primary px-inset active:opacity-90"
            >
              <Text className="text-[17px] font-semibold text-primary-foreground">
                {waiting === 1 ? "1 publisher is waiting for your answer" : `${waiting} publishers are waiting for your answer`}
              </Text>
            </Pressable>
          ) : null}
          {failed && !data ? <Failure what="Your books could not be loaded." onRetry={reload} /> : null}
          {loading && !data ? <SkeletonRows /> : null}
        </View>
      }
      ListEmptyComponent={
        data ? (
          <Empty
            line="Your books will rest here, private until you say otherwise."
            action="Add your first book"
            onPress={() => router.push("/book/edit")}
          />
        ) : undefined
      }
      renderItem={({ item, index }) => (
        <Row
          serif
          title={item.title}
          last={index === books.length - 1}
          lines={[`${label(bookStatus, item.status)} · ${words(item.wordCount)}`]}
          onPress={() => router.push({ pathname: "/book/[id]", params: { id: item.id } })}
          trailing={
            <View className="flex-row flex-wrap gap-inset">
              {item.visibility === "discoverable" ? (
                <Mark symbol="eye" strong>
                  Discoverable
                </Mark>
              ) : (
                <Mark symbol="lock">Private</Mark>
              )}
              {item.activeReaders > 0 ? (
                <Mark symbol="book" strong>
                  {item.activeReaders === 1 ? "1 publisher can read" : `${item.activeReaders} publishers can read`}
                </Mark>
              ) : null}
            </View>
          }
        />
      )}
      ListFooterComponent={
        books.length > 0 ? (
          <Button variant="tinted" className="mt-group" onPress={() => router.push("/book/edit")}>
            Add a book
          </Button>
        ) : undefined
      }
    />
  );
}
