import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Heading } from "@/components/kit";
import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

const sections: { title: string; body: string }[] = [
  {
    title: "Your work stays yours",
    body: "Books are private until you make them discoverable. Verified publishers then see only the listing you wrote. Manuscript text is released to a publisher only after you approve their request, for the material you choose, and you can withdraw it at any time.",
  },
  {
    title: "What Writhub keeps",
    body: "Your email and password for signing in, the profile you write, your books and manuscript material, access requests and decisions, messages, and a record of when a publisher opens your work. Publisher applicants also give organization details for verification, seen only by Writhub administrators.",
  },
  {
    title: "Who can see it",
    body: "Your email is never shown to other members. Publishers see only the profile fields you mark as public. Reading in the app limits exposure and names the reader on every page, but no screen can make copying impossible.",
  },
  {
    title: "Deleting your account",
    body: "Account, then Delete account, removes your profile, books, manuscripts, requests and messages.",
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.pause }}
    >
      {sections.map((section) => (
        <View key={section.title}>
          <Heading>{section.title}</Heading>
          <Text className="text-[17px] leading-[25px] text-foreground">{section.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
