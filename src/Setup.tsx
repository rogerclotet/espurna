import { ScrollView, Text, TextInput, View } from "react-native";
import { useState } from "react";
import { DuelArt, Icon, ink, lime, paper } from "./art";
import { Button, Step, Wordmark, bold, display, font, ui } from "./ui";
import { strings, type Language } from "./strings";
import type { Settings } from "./match";

type Props = {
  language: Language;
  settings: Settings;
  change: (s: Settings) => void;
  start: () => void;
  chooseLanguage: () => void;
};
export function Setup({
  language,
  settings,
  change,
  start,
  chooseLanguage,
}: Props) {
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
        paddingVertical: 18,
      }}
    >
      <View style={{ width: "100%", maxWidth: 540, flexGrow: 1 }}>
        <View style={ui.between}>
          <Wordmark />
          <Button
            accessibilityLabel={t.lang}
            onPress={chooseLanguage}
            style={{
              ...ui.row,
              minHeight: 44,
              paddingHorizontal: 12,
              borderColor: "#D9DBCD",
              borderWidth: 1,
              borderRadius: 22,
              gap: 7,
            }}
          >
            <Icon name="globe" size={16} />
            <Text style={{ fontFamily: bold, color: ink, fontSize: 13 }}>
              {language.toUpperCase()}
            </Text>
          </Button>
        </View>
        <Text
          accessibilityRole="header"
          style={[ui.title, { marginTop: 30, marginBottom: 16 }]}
        >
          {t.setup}
        </Text>
        <View
          style={{
            backgroundColor: "#273A31",
            borderRadius: 23,
            overflow: "hidden",
            minHeight: 162,
            justifyContent: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              position: "absolute",
              right: -4,
              top: 0,
              bottom: 0,
              width: "56%",
            }}
          >
            <DuelArt />
          </View>
          <Text style={[ui.caption, { color: lime }]}>{t.mode}</Text>
          <Text
            style={{
              fontFamily: display,
              fontSize: 58,
              lineHeight: 66,
              color: paper,
            }}
          >
            {t.duel}
          </Text>
          <View style={[ui.row, { gap: 7 }]}>
            <Icon name="users" size={16} color={paper} />
            <Text style={{ fontFamily: font, fontSize: 14, color: paper }}>
              {t.players}
            </Text>
          </View>
        </View>
        <Text style={[ui.label, { marginTop: 27, marginBottom: 12 }]}>
          {t.length}
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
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
                  borderColor: active ? ink : "#D7D9CE",
                  backgroundColor: active ? "#EDF3DF" : paper,
                  borderRadius: 15,
                  padding: 14,
                  minHeight: 84,
                  justifyContent: "space-between",
                }}
              >
                <View style={ui.between}>
                  <Text
                    style={{ fontFamily: display, color: ink, fontSize: 26 }}
                  >
                    BO{n}
                  </Text>
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderWidth: 1,
                      borderColor: active ? ink : "#B9BDB1",
                      backgroundColor: active ? ink : "transparent",
                      borderRadius: 9,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {active && <Icon name="check" size={13} color={lime} />}
                  </View>
                </View>
                <Text
                  style={{ fontFamily: font, color: "#4B5348", fontSize: 14 }}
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
              borderColor: "#D6D8CB",
              flexWrap: "wrap",
            },
          ]}
        >
          <Text style={ui.label}>{t.life}</Text>
          <View
            style={[
              ui.row,
              {
                backgroundColor: "#EAECE1",
                borderRadius: 14,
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
                color: ink,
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
          <Text style={{ color: "#833426", fontFamily: font }}>
            {t.invalid}
          </Text>
        )}
        <View style={{ flexGrow: 1, minHeight: 26 }} />
        <Button
          onPress={start}
          disabled={!valid}
          style={{
            ...ui.primary,
            ...ui.between,
            backgroundColor: ink,
            paddingHorizontal: 21,
          }}
        >
          <Text style={[ui.label, { color: paper }]}>{t.start}</Text>
          <Icon name="arrow" color={lime} />
        </Button>
      </View>
    </ScrollView>
  );
}
