import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { Choices, Failure, Field, FormScreen, Heading, Notice, SkeletonRows } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { createBook, deleteBook, getBook, updateBook } from "@/lib/api.gen";
import { bookStatus, splitList } from "@/lib/labels";
import { failureText, useLoad } from "@/lib/use-load";

type Status = Parameters<typeof createBook>[0]["status"];
const statuses = Object.entries(bookStatus).map(([value, label]) => ({ value: value as NonNullable<Status>, label }));

export default function EditBookScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useLoad(async () => (id ? getBook({ id }) : null), id ?? "");
  const [filled, setFilled] = useState(!id);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [genre, setGenre] = useState("");
  const [secondary, setSecondary] = useState("");
  const [language, setLanguage] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [audience, setAudience] = useState("");
  const [wordCount, setWordCount] = useState("");
  const [completion, setCompletion] = useState("");
  const [status, setStatus] = useState<NonNullable<Status>>("in_progress");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const book = existing.data;
    if (!book || filled) return;
    setTitle(book.title);
    setSubtitle(book.subtitle);
    setGenre(book.genre);
    setSecondary(book.secondaryGenres.join(", "));
    setLanguage(book.language);
    setShortDescription(book.shortDescription);
    setSynopsis(book.synopsis);
    setAudience(book.targetAudience);
    setWordCount(book.wordCount ? String(book.wordCount) : "");
    setCompletion(book.completionPercent === null ? "" : String(book.completionPercent));
    if (book.status !== "__unknown__") setStatus(book.status);
    setNotes(book.authorNotes);
    setFilled(true);
  }, [existing.data, filled]);

  if (id && !filled) {
    return (
      <FormScreen>
        {existing.failed ? <Failure what="This book could not be loaded." onRetry={existing.reload} /> : <SkeletonRows />}
      </FormScreen>
    );
  }

  const save = async () => {
    if (!title.trim()) {
      setProblem("Give the book a title.");
      return;
    }
    const count = Number(wordCount.replace(/[^\d]/g, "")) || 0;
    const percent = completion.trim() === "" ? null : Math.min(100, Math.max(0, Number(completion.replace(/[^\d]/g, "")) || 0));
    const fields = {
      title: title.trim(),
      subtitle,
      genre,
      secondaryGenres: splitList(secondary),
      language,
      shortDescription,
      synopsis,
      targetAudience: audience,
      wordCount: count,
      completionPercent: percent,
      status,
      authorNotes: notes,
    };
    setBusy(true);
    setProblem("");
    try {
      if (id) {
        await updateBook({ id, ...fields });
        router.back();
      } else {
        const book = await createBook(fields);
        router.replace({ pathname: "/book/[id]", params: { id: book.id } });
      }
    } catch (error) {
      setProblem(failureText(error, "The book could not be saved. Your text is still here."));
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await deleteBook({ id });
      router.dismissTo("/");
    } catch {
      setProblem("The book could not be deleted.");
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      <Field label="Title" value={title} onChangeText={setTitle} />
      <Field label="Subtitle" value={subtitle} onChangeText={setSubtitle} />
      <Field label="Genre" value={genre} onChangeText={setGenre} />
      <Field label="Other genres" value={secondary} onChangeText={setSecondary} hint="Separate with commas" />
      <Field label="Language" value={language} onChangeText={setLanguage} />
      <Field label="Short description" value={shortDescription} onChangeText={setShortDescription} multiline maxLength={600} />
      <Field label="Synopsis" value={synopsis} onChangeText={setSynopsis} multiline hint="Shown to verified publishers once the book is discoverable" />
      <Field label="Who it is for" value={audience} onChangeText={setAudience} />
      <Field label="Word count" value={wordCount} onChangeText={setWordCount} keyboardType="number-pad" />
      <Field label="Percent complete" value={completion} onChangeText={setCompletion} keyboardType="number-pad" hint="Optional" />
      <Heading>Where the manuscript stands</Heading>
      <Choices label="Manuscript status" options={statuses} value={status} onChange={setStatus} />
      <Field label="Notes to yourself" value={notes} onChangeText={setNotes} multiline hint="Never shown to anyone else" />
      {problem ? <Notice tone="problem">{problem}</Notice> : null}
      <Button className="min-h-[52px]" disabled={busy} onPress={save}>
        {busy ? "Saving…" : id ? "Save changes" : "Add book"}
      </Button>
      {id ? (
        confirmDelete ? (
          <View className="gap-stack pt-group">
            <Text className="text-[15px] leading-[21px] text-foreground">
              Deleting removes the listing, its manuscript material and every publisher's access for good.
            </Text>
            <Button className="bg-destructive active:bg-destructive/90" disabled={busy} onPress={remove}>
              Delete this book
            </Button>
            <Button variant="ghost" onPress={() => setConfirmDelete(false)}>
              Keep it
            </Button>
          </View>
        ) : (
          <Button variant="ghost" className="mt-group" onPress={() => setConfirmDelete(true)}>
            Delete book
          </Button>
        )
      ) : null}
    </FormScreen>
  );
}
