import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useState } from "react";
import { Icon } from "./art";
import {
  Button,
  Segments,
  Step,
  Wordmark,
  bold,
  display,
  font,
  ui,
} from "./ui";
import { strings, type Language } from "./strings";
import type { Settings } from "./match";

import { useTheme } from "./theme";

type Props = {
  language: Language;
  commander: boolean;
  selectCommander: (enabled: boolean) => void;
  settings: Settings;
  change: (s: Settings) => void;
  resume?: () => void;
  start: () => void;
  startWithDice: () => void;
  openSettings: () => void;
};
export function Home({
  language,
  settings,
  commander,
  selectCommander,
  change,
  resume,
  start,
  startWithDice,
  openSettings,
}: Props) {
  const theme = useTheme();
  const t = strings[language];
  const [draft, setDraft] = useState(String(settings.life));
  const valid = /^\d{1,3}$/.test(draft) && Number(draft) > 0;
  function edit(value: string) {
    setDraft(value);
    if (/^\d{1,3}$/.test(value) && Number(value) > 0)
      change({ ...settings, life: Number(value) });
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 20,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 480,
          flexGrow: 1,
          maxHeight: 780,
          marginVertical: "auto",
        }}
      >
        <View style={[ui.between, { flexWrap: "wrap", gap: 6 }]}>
          <Wordmark label={t.home} />
          <Button
            accessibilityLabel={t.settings}
            onPress={openSettings}
            glass="regular"
            style={{
              ...ui.action,
              minHeight: 44,
              paddingHorizontal: 10,
              backgroundColor: theme.panel,
              gap: 7,
            }}
          >
            <Icon name="settings" color={theme.text} size={18} />
            <Text style={{ fontFamily: bold, color: theme.text, fontSize: 14 }}>
              {t.settings}
            </Text>
          </Button>
        </View>

        <View
          style={{
            flexGrow: 1,
            justifyContent: "center",
            paddingVertical: 24,
            gap: 22,
          }}
        >
          <View style={{ gap: 12 }}>
            <Text style={[ui.caption, { color: theme.muted }]}>{t.mode}</Text>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t.mode}
              style={{ flexDirection: "row", gap: 10 }}
            >
              {(["duel", "commander"] as const).map((mode) => {
                const duel = mode === "duel";
                const active = duel !== commander;
                const color = active ? theme.onSelected : theme.text;
                return (
                  <Pressable
                    onPress={() => {
                      if (!active) selectCommander(!duel);
                    }}
                    key={mode}
                    accessible
                    accessibilityLabel={
                      duel
                        ? t.duel + ", " + t.players
                        : "Commander, " + t.fourPlayers
                    }
                    accessibilityRole="radio"
                    aria-checked={active}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 14,
                      paddingHorizontal: 4,
                      borderRadius: 22,
                      backgroundColor: active ? theme.selected : theme.panel,
                    }}
                  >
                    <Icon
                      name={duel ? "users" : "crown"}
                      size={24}
                      color={color}
                    />
                    <Text style={[ui.label, { color, marginTop: 6 }]}>
                      {duel ? t.duel : "Commander"}
                    </Text>
                    <Text style={{ fontFamily: font, fontSize: 14, color }}>
                      {duel ? t.players : t.fourPlayers}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {!commander && (
            <View style={{ gap: 12 }}>
              <Text style={[ui.caption, { color: theme.muted }]}>
                {t.length}
              </Text>
              <Segments
                options={[1, 3] as const}
                selected={settings.bestOf}
                label={(n) => (n === 1 ? t.bo1 : t.bo3)}
                onChange={(bestOf) => change({ ...settings, bestOf })}
              />
            </View>
          )}
          <View style={{ gap: 8 }}>
            <Text style={[ui.caption, { color: theme.muted }]}>{t.life}</Text>
            <View style={[ui.between, { paddingHorizontal: 8, gap: 4 }]}>
              <Step
                name="minus"
                label={t.dec}
                onPress={() => edit(String(Math.max(1, settings.life - 1)))}
              />
              <TextInput
                accessibilityLabel={t.life}
                keyboardType="number-pad"
                maxLength={3}
                selectTextOnFocus
                value={draft}
                onChangeText={edit}
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontFamily: display,
                  fontSize: draft.length > 2 ? 64 : 84,
                  height: 104,
                  color: theme.text,
                  textAlign: "center",
                  fontVariant: ["tabular-nums"],
                  padding: 0,
                }}
              />
              <Step
                name="plus"
                label={t.inc}
                onPress={() => edit(String(Math.min(999, settings.life + 1)))}
              />
            </View>
            {!valid && (
              <Text
                accessibilityRole="alert"
                style={{ color: theme.error, fontFamily: font }}
              >
                {t.invalid}
              </Text>
            )}
          </View>
        </View>

        {resume && (
          <Button
            onPress={resume}
            glass="regular"
            style={[ui.action, { backgroundColor: theme.panel, marginBottom: 12, minHeight: 56 }]}
          >
            <Text style={[ui.label, { color: theme.primary }]}>{t.continueMatch}</Text>
          </Button>
        )}
        <Button
          onPress={start}
          disabled={!valid}
          glass="tinted"
          style={[ui.action, { backgroundColor: theme.primary, minHeight: 56 }]}
        >
          <Text style={[ui.label, { color: theme.onPrimary }]}>{t.start}</Text>
          <Icon name="arrow" color={theme.onPrimary} />
        </Button>
        <Button
          onPress={startWithDice}
          disabled={!valid}
          glass="regular"
          style={[
            ui.action,
            { marginTop: 12, backgroundColor: theme.panel, minHeight: 56 },
          ]}
        >
          <Icon name="dice" color={theme.primary} />
          <Text style={[ui.label, { color: theme.primary, flexShrink: 1 }]}>
            {t.startWithDice}
          </Text>
        </Button>
      </View>
    </ScrollView>
  );
}
