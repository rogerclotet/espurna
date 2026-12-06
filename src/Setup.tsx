import { ScrollView, Text, TextInput, View } from "react-native";
import { useState } from "react";
import { DuelArt, Icon, ink, lime } from "./art";
import { Button, Step, Wordmark, bold, display, font, ui } from "./ui";
import { strings, type Language } from "./strings";
import type { Settings } from "./match";

import { useTheme } from "./theme";

type Props = {
  language: Language;
  settings: Settings;
  change: (s: Settings) => void;
  start: () => void;
  startWithDice: () => void;
  openSettings: () => void;
};
export function Setup({
  language,
  settings,
  change,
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
        paddingHorizontal: 22,
        paddingVertical: 24,
      }}
    >
      <View style={{ width: "100%", maxWidth: 540, marginVertical: "auto" }}>
        <View
          style={[
            ui.between,
            {
              borderBottomWidth: 2,
              borderColor: theme.text,
              paddingBottom: 12,
            },
          ]}
        >
          <Wordmark />
          <Button
            accessibilityLabel={t.settings}
            onPress={openSettings}
            style={{
              ...ui.row,
              minHeight: 44,
              paddingHorizontal: 12,
              borderColor: theme.line,
              borderWidth: 1,
              borderRadius: 22,
              gap: 7,
            }}
          >
            <Icon name="settings" color={theme.text} size={16} />
            <Text style={{ fontFamily: bold, color: theme.text, fontSize: 13 }}>
              {t.settings}
            </Text>
          </Button>
        </View>
        <View
          style={{
            backgroundColor: "#EDAF90",
            marginTop: 16,
            borderColor: ink,
            borderWidth: 2,
            borderRadius: 26,
            overflow: "hidden",
            minHeight: 192,
            justifyContent: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              position: "absolute",
              right: -10,
              top: 0,
              bottom: 0,
              width: "57%",
            }}
          >
            <DuelArt />
          </View>
          <Text
            accessibilityRole="header"
            style={[ui.caption, { color: ink, maxWidth: "55%" }]}
          >
            {t.setup}
          </Text>
          <Text
            style={{
              fontFamily: display,
              fontSize: 72,
              lineHeight: 80,
              textTransform: "uppercase",
              letterSpacing: -2,
              color: ink,
            }}
          >
            {t.duel}
          </Text>
          <View style={[ui.row, { gap: 7 }]}>
            <Icon name="users" size={16} color={ink} />
            <Text style={{ fontFamily: font, fontSize: 14, color: ink }}>
              {t.players}
            </Text>
          </View>
        </View>
        <Text
          style={[
            ui.caption,
            { color: theme.text, marginTop: 27, marginBottom: 12 },
          ]}
        >
          {t.length}
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {([1, 3] as const).map((n) => {
            const active = settings.bestOf === n;
            return (
              <Button
                key={n}
                accessibilityState={{ selected: active }}
                onPress={() => change({ ...settings, bestOf: n })}
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: active ? theme.text : theme.line,
                  backgroundColor: active ? theme.ticket : theme.background,
                  borderRadius: 16,
                  padding: 14,
                  minHeight: 84,
                  justifyContent: "space-between",
                }}
              >
                <View style={ui.between}>
                  <Text
                    style={{
                      fontFamily: display,
                      color: active ? ink : theme.text,
                      fontSize: 32,
                    }}
                  >
                    BO{n}
                  </Text>
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderWidth: 1,
                      borderColor: active ? theme.text : theme.line,
                      backgroundColor: active ? theme.text : "transparent",
                      borderRadius: 9,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {active && (
                      <Icon name="check" size={13} color={theme.background} />
                    )}
                  </View>
                </View>
                <Text
                  style={{
                    fontFamily: font,
                    color: active ? ink : theme.muted,
                    fontSize: 14,
                  }}
                >
                  {n === 1 ? t.bo1 : t.bo3}
                </Text>
              </Button>
            );
          })}
        </View>
        <View
          style={[
            ui.between,
            {
              marginTop: 24,
              paddingVertical: 16,
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: theme.line,
              flexWrap: "wrap",
            },
          ]}
        >
          <Text style={[ui.label, { color: theme.text }]}>{t.life}</Text>
          <View
            style={[
              ui.row,
              {
                backgroundColor: theme.panel,
                borderRadius: 15,
                padding: 3,
                gap: 1,
              },
            ]}
          >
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
                fontFamily: display,
                fontSize: 28,
                color: theme.text,
                textAlign: "center",
                width: 49,
                padding: 0,
              }}
            />
            <Step
              name="plus"
              label={t.inc}
              onPress={() => edit(String(Math.min(999, settings.life + 1)))}
            />
          </View>
        </View>
        {!valid && (
          <Text style={{ color: theme.error, fontFamily: font }}>
            {t.invalid}
          </Text>
        )}
        <View style={{ height: 22 }} />
        <Button
          onPress={start}
          disabled={!valid}
          style={{
            ...ui.primary,
            ...ui.between,
            backgroundColor: lime,
            borderWidth: 1.5,
            borderColor: ink,
            paddingHorizontal: 21,
          }}
        >
          <Text style={[ui.label, { color: ink }]}>{t.start}</Text>
          <Icon name="arrow" color={ink} />
        </Button>
        <Button
          onPress={startWithDice}
          disabled={!valid}
          style={{
            ...ui.outline,
            ...ui.between,
            marginTop: 8,
            paddingHorizontal: 21,
            borderColor: theme.line,
          }}
        >
          <Text style={[ui.label, { color: theme.text, flex: 1 }]}>
            {t.startWithDice}
          </Text>
          <Icon name="dice" color={theme.text} />
        </Button>
      </View>
    </ScrollView>
  );
}
