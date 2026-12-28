import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Field, FormScreen, Mark, Notice } from "@/components/kit";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { applyPublisher } from "@/lib/api.gen";
import { label, verification } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { failureText } from "@/lib/use-load";

export default function PublisherApplyScreen() {
  const { me, reload } = useMe();
  const [legalName, setLegalName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [country, setCountry] = useState("");
  const [website, setWebsite] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [address, setAddress] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [activities, setActivities] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const org = me?.organization ?? null;
  const open = !org || org.status === "rejected" || org.status === "revoked";

  if (org && !open) {
    return (
      <FormScreen>
        <Text accessibilityRole="header" className="font-display text-[28px] leading-[36px] text-foreground">
          {org.name}
        </Text>
        <View className="py-item">
          <Mark symbol="shield" strong={org.status === "verified"}>
            {label(verification, org.status)}
          </Mark>
        </View>
        <Text className="text-[17px] leading-[25px] text-foreground">
          {org.status === "verified"
            ? "Your organization is verified. You can discover listings and ask authors for access."
            : org.status === "pending"
              ? "A Writhub administrator is reviewing your application. You will get a notice when it is decided."
              : "Your organization is suspended. Listings and manuscripts are closed until an administrator restores it."}
        </Text>
        {org.decisionNote ? <Notice>{`Note from the reviewer: ${org.decisionNote}`}</Notice> : null}
      </FormScreen>
    );
  }

  const submit = async () => {
    const site = website.trim();
    const fields = {
      legalName: legalName.trim(),
      registrationNumber: registrationNumber.trim(),
      country: country.trim(),
      website: /^https?:\/\//i.test(site) ? site : `https://${site}`,
      businessEmail: businessEmail.trim(),
      address: address.trim(),
      contactPerson: contactPerson.trim(),
      activities: activities.trim(),
    };
    if (Object.values(fields).some((value) => !value) || !site) {
      setProblem("Every field is needed for verification.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await applyPublisher(fields);
      await reload();
      router.back();
    } catch (error) {
      setProblem(failureText(error, "The application could not be sent. Check the website and email, your text is still here."));
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      <Notice>
        A Writhub administrator checks every publisher before any listing opens. These details are seen only by administrators.
      </Notice>
      {org?.decisionNote ? <Notice>{`Last decision: ${label(verification, org.status)}. ${org.decisionNote}`}</Notice> : null}
      <Field label="Legal organization name" value={legalName} onChangeText={setLegalName} textContentType="organizationName" />
      <Field label="Business registration number" value={registrationNumber} onChangeText={setRegistrationNumber} autoCapitalize="characters" />
      <Field label="Country" value={country} onChangeText={setCountry} textContentType="countryName" />
      <Field label="Official website" value={website} onChangeText={setWebsite} autoCapitalize="none" keyboardType="url" textContentType="URL" />
      <Field label="Business email" value={businessEmail} onChangeText={setBusinessEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Organization address" value={address} onChangeText={setAddress} multiline textContentType="fullStreetAddress" />
      <Field label="Contact person" value={contactPerson} onChangeText={setContactPerson} textContentType="name" />
      <Field label="Your publishing activities" value={activities} onChangeText={setActivities} multiline />
      {problem ? <Notice tone="problem">{problem}</Notice> : null}
      <Button className="min-h-[52px]" disabled={busy} onPress={submit}>
        {busy ? "Sending…" : "Send application"}
      </Button>
    </FormScreen>
  );
}
