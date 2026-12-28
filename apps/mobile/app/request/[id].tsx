import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Choices, Failure, Field, FormScreen, Heading, Mark, Notice, SkeletonRows } from "@/components/kit";
import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { decideRequest, getBook, listRequests, reportUser, revokePermission } from "@/lib/api.gen";
import { accessStatus, day, label, material } from "@/lib/labels";
import { failureText, useLoad } from "@/lib/use-load";

const durations = [
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "open", label: "No end date" },
];

export default function RequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, failed, reload } = useLoad(async () => {
    const all = await listRequests();
    const incoming = all.incoming.find((r) => r.id === id);
    const request = incoming ?? all.outgoing.find((r) => r.id === id) ?? null;
    const versions = incoming && incoming.status === "requested" ? (await getBook({ id: incoming.bookId })).versions : [];
    return { request, mine: Boolean(incoming), versions };
  }, id);
  const [versionId, setVersionId] = useState<string | null>(null);
  const [duration, setDuration] = useState("30");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [block, setBlock] = useState(true);
  const [reported, setReported] = useState(false);

  if (!data) {
    return <FormScreen>{failed ? <Failure what="This request could not be loaded." onRetry={reload} /> : loading ? <SkeletonRows /> : null}</FormScreen>;
  }
  const { request, mine, versions } = data;
  if (!request) {
    return (
      <FormScreen>
        <Notice>This request is no longer available.</Notice>
      </FormScreen>
    );
  }

  const act = async (work: () => Promise<unknown>, fallback: string) => {
    setBusy(true);
    setProblem("");
    try {
      await work();
      await reload();
    } catch (error) {
      setProblem(failureText(error, fallback));
    } finally {
      setBusy(false);
    }
  };

  const approve = () => {
    if (!versionId) {
      setProblem("Choose the material this publisher may read.");
      return;
    }
    void act(
      () => decideRequest({ id, approve: true, versionId, days: duration === "open" ? null : Number(duration) }),
      "The approval could not be saved.",
    );
  };

  return (
    <FormScreen>
      <Text accessibilityRole="header" className="font-display text-[28px] leading-[36px] text-foreground">
        {mine ? request.organization : request.bookTitle}
      </Text>
      <Text className="pb-item pt-inline text-[15px] leading-[21px] text-muted-foreground">
        {mine ? `asks to read ${request.bookTitle}` : `Your request to the author`} · {label(material, request.material)} · {day(request.createdAt)}
      </Text>
      <Mark symbol={request.status === "approved" ? "book" : request.status === "requested" ? "tray" : "lock"} strong>
        {label(accessStatus, request.status)}
      </Mark>

      <Heading>Why they are interested</Heading>
      <Text className="text-[17px] leading-[25px] text-foreground">{request.interest}</Text>
      <Heading>What the reading is for</Heading>
      <Text className="text-[17px] leading-[25px] text-foreground">{request.purpose}</Text>
      {request.message ? (
        <View>
          <Heading>Message</Heading>
          <Text className="text-[17px] leading-[25px] text-foreground">{request.message}</Text>
        </View>
      ) : null}

      {mine && request.status === "requested" ? (
        <View>
          <Heading>Material to share</Heading>
          {versions.length === 0 ? (
            <View className="gap-item pb-inset">
              <Notice>This book has no manuscript material yet. Add some before approving.</Notice>
              <Button variant="tinted" className="self-start" onPress={() => router.push({ pathname: "/book/material", params: { bookId: request.bookId } })}>
                Add material
              </Button>
            </View>
          ) : (
            <Choices
              label="Material to share"
              options={versions.map((v) => ({ value: v.id, label: `${v.label} (${label(material, v.kind)})` }))}
              value={versionId}
              onChange={setVersionId}
            />
          )}
          <Heading>For how long</Heading>
          <Choices label="Access length" options={durations} value={duration} onChange={setDuration} />
          {problem ? <Notice tone="problem">{problem}</Notice> : null}
          <Button className="min-h-[52px]" disabled={busy} onPress={approve}>
            Approve access
          </Button>
          <Button
            variant="tinted"
            className="mt-stack"
            disabled={busy}
            onPress={() => void act(() => decideRequest({ id, approve: false }), "The decision could not be saved.")}
          >
            Decline
          </Button>
        </View>
      ) : null}

      {request.status === "approved" ? (
        <View className="gap-stack pt-group">
          <Text className="text-[15px] leading-[21px] text-muted-foreground">
            {request.expiresAt ? `Open until ${day(request.expiresAt)}.` : "Open with no end date."}
          </Text>
          {problem ? <Notice tone="problem">{problem}</Notice> : null}
          {!mine && request.versionId ? (
            <Button className="min-h-[52px]" onPress={() => router.push({ pathname: "/read/[versionId]", params: { versionId: request.versionId ?? "" } })}>
              Read the manuscript
            </Button>
          ) : null}
          <Button variant="tinted" onPress={() => router.push({ pathname: "/thread/[requestId]", params: { requestId: id } })}>
            Messages
          </Button>
          {mine && request.permissionId ? (
            <Button
              variant="tinted"
              disabled={busy}
              onPress={() => void act(() => revokePermission({ id: request.permissionId ?? "" }), "Access could not be withdrawn.")}
            >
              Withdraw access
            </Button>
          ) : null}
        </View>
      ) : null}

      <View className="pt-pause">
        {reported ? (
          <Notice>Thank you. The Writhub team will look at your report.</Notice>
        ) : reporting ? (
          <View>
            <Field label="What happened" value={reason} onChangeText={setReason} multiline />
            <Toggle label="Also block this account" detail="They can no longer send you requests or messages" value={block} onChange={setBlock} />
            <Button
              className="mt-inset"
              disabled={busy || !reason.trim()}
              onPress={() =>
                void act(async () => {
                  await reportUser({ requestId: id, reason: reason.trim(), block });
                  setReported(true);
                }, "The report could not be sent.")
              }
            >
              Send report
            </Button>
            <Button variant="ghost" onPress={() => setReporting(false)}>
              Cancel
            </Button>
          </View>
        ) : (
          <Button variant="ghost" onPress={() => setReporting(true)}>
            Report a problem
          </Button>
        )}
      </View>
    </FormScreen>
  );
}
