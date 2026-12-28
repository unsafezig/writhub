import { router } from "expo-router";
import { useEffect, useState } from "react";

import { Field, FormScreen, Heading, Notice, SkeletonRows } from "@/components/kit";
import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { updateProfile } from "@/lib/api.gen";
import { splitList } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { failureText } from "@/lib/use-load";

type PublicField = NonNullable<Parameters<typeof updateProfile>[0]>["publicFields"] extends (infer F)[] | undefined ? F : never;

const visibility: { field: PublicField; label: string }[] = [
  { field: "display_name", label: "Display name" },
  { field: "bio", label: "Biography" },
  { field: "country", label: "Country" },
  { field: "languages", label: "Writing languages" },
  { field: "genres", label: "Preferred genres" },
  { field: "experience", label: "Writing experience" },
  { field: "published_works", label: "Published works" },
  { field: "website", label: "Website" },
];

export default function ProfileScreen() {
  const { me, reload } = useMe();
  const [filled, setFilled] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("");
  const [languages, setLanguages] = useState("");
  const [genres, setGenres] = useState("");
  const [experience, setExperience] = useState("");
  const [publishedWorks, setPublishedWorks] = useState("");
  const [website, setWebsite] = useState("");
  const [shown, setShown] = useState<PublicField[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!me || filled) return;
    const p = me.profile;
    setDisplayName(p.displayName);
    setBio(p.bio);
    setCountry(p.country);
    setLanguages(p.languages.join(", "));
    setGenres(p.genres.join(", "));
    setExperience(p.experience);
    setPublishedWorks(p.publishedWorks);
    setWebsite(p.website);
    setShown(visibility.map((v) => v.field).filter((field) => p.publicFields.includes(field)));
    setFilled(true);
  }, [me, filled]);

  if (!filled) {
    return (
      <FormScreen>
        <SkeletonRows />
      </FormScreen>
    );
  }

  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      await updateProfile({
        displayName,
        bio,
        country,
        languages: splitList(languages),
        genres: splitList(genres),
        experience,
        publishedWorks,
        website,
        publicFields: shown,
      });
      await reload();
      router.back();
    } catch (error) {
      setProblem(failureText(error, "Your profile could not be saved. Your text is still here."));
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      <Field label="Display name" value={displayName} onChangeText={setDisplayName} textContentType="name" />
      <Field label="Biography" value={bio} onChangeText={setBio} multiline />
      <Field label="Country" value={country} onChangeText={setCountry} textContentType="countryName" />
      <Field label="Writing languages" value={languages} onChangeText={setLanguages} hint="Separate with commas" />
      <Field label="Preferred genres" value={genres} onChangeText={setGenres} hint="Separate with commas" />
      <Field label="Writing experience" value={experience} onChangeText={setExperience} multiline />
      <Field label="Published works" value={publishedWorks} onChangeText={setPublishedWorks} multiline />
      <Field label="Website" value={website} onChangeText={setWebsite} autoCapitalize="none" keyboardType="url" />
      <Heading>What verified publishers may see</Heading>
      <Notice>Your email address is never shown.</Notice>
      {visibility.map((item) => (
        <Toggle
          key={item.field}
          label={item.label}
          value={shown.includes(item.field)}
          onChange={(on) => setShown((current) => (on ? [...current, item.field] : current.filter((f) => f !== item.field)))}
        />
      ))}
      {problem ? <Notice tone="problem">{problem}</Notice> : null}
      <Button className="mt-group min-h-[52px]" disabled={busy} onPress={save}>
        {busy ? "Saving…" : "Save profile"}
      </Button>
    </FormScreen>
  );
}
