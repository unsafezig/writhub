import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Choices, Failure, Field, FormScreen, Heading, Mark, Notice, SkeletonRows } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getListing, requestAccess, setBookSaved } from "@/lib/api.gen";
import { accessStatus, bookStatus, day, label, words } from "@/lib/labels";
import { failureText, useLoad } from "@/lib/use-load";

export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: book, loading, failed, status, reload, setData } = useLoad(() => getListing({ id }), id);
  const [kind, setKind] = useState<"sample" | "full">("sample");
  const [interest, setInterest] = useState("");
  const [purpose, setPurpose] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (!book) {
    return (
      <FormScreen>
        {failed ? (
          <Failure
            what={status === 404 || status === 403 ? "This listing is not available to you." : "This listing could not be loaded."}
            onRetry={reload}
          />
        ) : loading ? (
          <SkeletonRows />
        ) : null}
      </FormScreen>
    );
  }

  const toggleSaved = async () => {
    const next = !book.saved;
    setData({ ...book, saved: next });
    try {
      await setBookSaved({ id, saved: next });
    } catch {
      setData({ ...book, saved: !next });
    }
  };

  const send = async () => {
    if (!interest.trim() || !purpose.trim()) {
      setProblem("Say why you are interested and what the reading is for.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await requestAccess({
        bookId: id,
        material: kind,
        interest: interest.trim(),
        purpose: purpose.trim(),
        ...(message.trim() ? { message: message.trim() } : {}),
      });
      await reload();
    } catch (error) {
      setProblem(failureText(error, "The request could not be sent. Your text is still here."));
    } finally {
      setBusy(false);
    }
  };

  const request = book.request;
  const canAsk = !request || request.status === "rejected" || request.status === "revoked" || request.status === "expired";
  const author = book.author;

  return (
    <FormScreen>
      <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px] text-foreground">
        {book.title}
      </Text>
      {book.subtitle ? (
        <Text className="pt-inline font-display-italic text-[19px] leading-[26px] text-muted-foreground">{book.subtitle}</Text>
      ) : null}
      <Text className="pt-stack text-[15px] leading-[21px] text-muted-foreground">
        {[author.displayName ? `by ${author.displayName}` : null, book.genre, ...book.secondaryGenres, book.language]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      <Text className="pb-item text-[15px] leading-[21px] text-muted-foreground">
        {[label(bookStatus, book.status), words(book.wordCount), book.completionPercent !== null ? `${book.completionPercent}% complete` : null]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      <Button variant="tinted" className="self-start" onPress={toggleSaved}>
        {book.saved ? "Saved" : "Save for later"}
      </Button>

      {book.shortDescription ? <Text className="pt-group text-[19px] leading-[28px] font-reading text-foreground">{book.shortDescription}</Text> : null}
      {book.synopsis ? (
        <View>
          <Heading>Synopsis</Heading>
          <Text className="font-reading text-[17px] leading-[26px] text-foreground">{book.synopsis}</Text>
        </View>
      ) : null}
      {book.targetAudience ? (
        <View>
          <Heading>Who it is for</Heading>
          <Text className="text-[17px] leading-[24px] text-foreground">{book.targetAudience}</Text>
        </View>
      ) : null}
      {author.bio || author.experience || author.publishedWorks || author.country ? (
        <View>
          <Heading>The author</Heading>
          {[author.bio, author.experience, author.publishedWorks, author.country, author.website].filter(Boolean).map((line, i) => (
            <Text key={i} className="pb-stack text-[17px] leading-[24px] text-foreground">
              {line}
            </Text>
          ))}
        </View>
      ) : null}

      <Heading>The manuscript</Heading>
      {request && !canAsk ? (
        <View className="gap-item">
          <Mark symbol={request.status === "approved" ? "book" : "tray"} strong>
            {label(accessStatus, request.status)}
          </Mark>
          {request.status === "approved" && request.versionId ? (
            <View className="gap-stack">
              <Text className="text-[15px] leading-[21px] text-muted-foreground">
                {request.expiresAt ? `The author has opened it to you until ${day(request.expiresAt)}.` : "The author has opened it to you."}
              </Text>
              <Button
                className="min-h-[52px]"
                onPress={() => router.push({ pathname: "/read/[versionId]", params: { versionId: request.versionId ?? "" } })}
              >
                Read the manuscript
              </Button>
              <Button variant="tinted" onPress={() => router.push({ pathname: "/thread/[requestId]", params: { requestId: request.id } })}>
                Message the author
              </Button>
            </View>
          ) : (
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              The author has your request. You will get a notice when they decide.
            </Text>
          )}
        </View>
      ) : (
        <View>
          {request ? <Notice>{`${label(accessStatus, request.status)}. You can ask again.`}</Notice> : null}
          <Notice>The manuscript stays closed until the author approves. Tell them what you would like to read and why.</Notice>
          <Choices
            label="Material"
            options={[
              { value: "sample", label: "Sample chapters" },
              { value: "full", label: "Full manuscript" },
            ]}
            value={kind}
            onChange={setKind}
          />
          <Field label="Why this book interests you" value={interest} onChangeText={setInterest} multiline />
          <Field label="What the reading is for" value={purpose} onChangeText={setPurpose} placeholder="Acquisition evaluation" />
          <Field label="Message to the author" value={message} onChangeText={setMessage} multiline hint="Optional" />
          {problem ? <Notice tone="problem">{problem}</Notice> : null}
          <Button className="min-h-[52px]" disabled={busy} onPress={send}>
            {busy ? "Sending…" : "Request manuscript access"}
          </Button>
        </View>
      )}
    </FormScreen>
  );
}
