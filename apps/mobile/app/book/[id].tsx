import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty, Failure, Heading, Notice, Row, SkeletonRows } from "@/components/kit";
import { HeaderActions, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { getBook, revokePermission, updateBook } from "@/lib/api.gen";
import { bookStatus, day, dayTime, label, material, words } from "@/lib/labels";
import { space } from "@/lib/theme";
import { failureText, useLoad } from "@/lib/use-load";

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { data: book, loading, failed, reload, setData } = useLoad(() => getBook({ id }), id);
  const [problem, setProblem] = useState("");

  const setDiscoverable = async (on: boolean) => {
    if (!book) return;
    const before = book;
    setProblem("");
    setData({ ...book, visibility: on ? "discoverable" : "private" });
    try {
      await updateBook({ id, visibility: on ? "discoverable" : "private" });
      if (!on) await reload();
    } catch (error) {
      setData(before);
      setProblem(failureText(error, "Visibility could not be changed."));
    }
  };

  const withdraw = async (permissionId: string, organization: string) => {
    setProblem("");
    try {
      await revokePermission({ id: permissionId });
      toast.show({ message: `${organization} can no longer read this book` });
      await reload();
    } catch (error) {
      setProblem(failureText(error, "Access could not be withdrawn."));
    }
  };

  const versionName = (versionId: string) => book?.versions.find((v) => v.id === versionId)?.label ?? "Removed material";
  const active = book?.readers.filter((r) => r.active) ?? [];
  const past = book?.readers.filter((r) => !r.active) ?? [];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
    >
      {book ? (
        <HeaderActions actions={[{ icon: "pencil", label: "Edit listing", onPress: () => router.push({ pathname: "/book/edit", params: { id } }) }]} />
      ) : null}
      {!book ? (
        failed ? (
          <Failure what="This book could not be loaded." onRetry={reload} />
        ) : loading ? (
          <SkeletonRows />
        ) : null
      ) : (
        <View>
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px] text-foreground">
            {book.title}
          </Text>
          {book.subtitle ? (
            <Text className="pt-inline font-display-italic text-[19px] leading-[26px] text-muted-foreground">{book.subtitle}</Text>
          ) : null}
          <Text className="pb-group pt-stack text-[15px] leading-[21px] text-muted-foreground">
            {[book.genre, book.language, label(bookStatus, book.status), words(book.wordCount)].filter(Boolean).join(" · ")}
          </Text>

          <Toggle
            label="Discoverable"
            detail={
              book.visibility === "discoverable"
                ? "Verified publishers can see the listing, never the manuscript"
                : "Private: only you can see this book"
            }
            value={book.visibility === "discoverable"}
            onChange={setDiscoverable}
          />
          {book.visibility === "discoverable" && active.length > 0 ? (
            <Notice>Making the book private ends every publisher's access at once.</Notice>
          ) : null}
          {problem ? <Notice tone="problem">{problem}</Notice> : null}

          <Heading>Who can read it now</Heading>
          {active.length === 0 ? (
            <Empty line="No publisher can read this manuscript." />
          ) : (
            active.map((reader, i) => (
              <View key={reader.permissionId}>
                <Row
                  title={reader.organization}
                  lines={[
                    `${versionName(reader.versionId)} · ${reader.purpose}`,
                    reader.expiresAt ? `Since ${day(reader.grantedAt)}, until ${day(reader.expiresAt)}` : `Since ${day(reader.grantedAt)}, no end date`,
                  ]}
                  last
                />
                <Button
                  variant="tinted"
                  className={i === active.length - 1 ? "self-start" : "mb-inset self-start"}
                  onPress={() => void withdraw(reader.permissionId, reader.organization)}
                >
                  Withdraw access
                </Button>
              </View>
            ))
          )}

          <Heading>Manuscript material</Heading>
          {book.versions.length === 0 ? (
            <Empty line="Add sample chapters or the full manuscript. Nothing is shared until you approve a request." />
          ) : (
            book.versions.map((version, i) => (
              <Row
                key={version.id}
                title={version.label}
                lines={[`${label(material, version.kind)} · ${words(version.wordCount)} · added ${day(version.createdAt)}`]}
                onPress={() => router.push({ pathname: "/read/[versionId]", params: { versionId: version.id } })}
                last={i === book.versions.length - 1}
              />
            ))
          )}
          <Button variant="tinted" className="mt-item self-start" onPress={() => router.push({ pathname: "/book/material", params: { bookId: id } })}>
            Add material
          </Button>

          <Heading>Reading record</Heading>
          {book.activity.length === 0 ? (
            <Empty line="Each time a publisher opens your work, it is written down here." />
          ) : (
            book.activity.map((entry, i) => (
              <Row
                key={entry.id}
                title={entry.organization}
                lines={[`Opened ${versionName(entry.versionId)} · ${dayTime(entry.at)}`]}
                last={i === book.activity.length - 1}
              />
            ))
          )}

          {past.length > 0 ? (
            <View>
              <Heading>Earlier access</Heading>
              {past.map((reader, i) => (
                <Row
                  key={reader.permissionId}
                  title={reader.organization}
                  lines={[`${versionName(reader.versionId)} · granted ${day(reader.grantedAt)}, now closed`]}
                  last={i === past.length - 1}
                />
              ))}
            </View>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}
