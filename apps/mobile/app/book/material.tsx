import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { Choices, Field, FormScreen, Notice } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { addManuscriptVersion } from "@/lib/api.gen";
import { failureText } from "@/lib/use-load";

export default function AddMaterialScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<"sample" | "full">("sample");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const save = async () => {
    if (!label.trim() || !content.trim()) {
      setProblem("Name the material and paste its text.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await addManuscriptVersion({ id: bookId, label: label.trim(), kind, content });
      router.back();
    } catch (error) {
      setProblem(failureText(error, "The material could not be saved. Your text is still here."));
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      <Notice>
        Material is private. A publisher reads it only after you approve their request and choose this exact version; adding a
        newer version never widens anyone's access.
      </Notice>
      <Choices
        label="Kind of material"
        options={[
          { value: "sample", label: "Sample chapters" },
          { value: "full", label: "Full manuscript" },
        ]}
        value={kind}
        onChange={setKind}
      />
      <Field label="Name" value={label} onChangeText={setLabel} placeholder="First three chapters" />
      <Field label="Text" value={content} onChangeText={setContent} multiline className="min-h-[260px]" hint="Paste the text here" />
      {problem ? <Notice tone="problem">{problem}</Notice> : null}
      <Button className="min-h-[52px]" disabled={busy} onPress={save}>
        {busy ? "Saving…" : "Save material"}
      </Button>
    </FormScreen>
  );
}
