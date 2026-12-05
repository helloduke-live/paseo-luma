import { useReducedMotion } from "./motion";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation, useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsCard,
  SettingsRow,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import {
  appearance,
  gradientColors,
  gradientIds,
  effectIds,
  paletteIds,
  playbackIds,
  speedIds,
  strengthIds,
  migrationError,
  palettes,
  type Appearance,
} from "./appearance";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { decoratePreview } from "./web";

import { MobileGem, MobileLightBand } from "./mobile-light";
import { messages } from "./messages";

type Theme = PluginSurfaceProps["theme"];

type PanelStyles = ReturnType<typeof createStyles>;

function ComposerPreview({
  styles,
  values,
  moving,
}: {
  styles: PanelStyles;
  values: Appearance;
  moving: boolean;
}) {
  const { t } = useTranslation(messages);
  const root = useRef<View>(null);
  const card = useRef<View>(null);
  useEffect(() => decoratePreview(root.current, card.current, values, moving), [values, moving]);
  const effect = t(`effect.${values.effect}`);
  const palette = t(`palette.${values.palette}`);
  const swatches = useMemo(
    () =>
      palettes[values.palette].map((color) => ({
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: color,
      })),
    [values.palette],
  );
  return (
    <View
      testID="luma-preview"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("previewLabel", { effect, palette })}
      style={styles.preview}
    >
      <Text style={styles.caption}>{t("preview")}</Text>
      <View ref={root} style={styles.previewRoot}>
        <View ref={card} style={styles.previewCard}>
          <View style={styles.previewTitle}>
            <Text style={styles.effectName}>{effect}</Text>
            <Text style={styles.caption}>{palette}</Text>
          </View>
          <View style={styles.swatches}>
            {swatches.map((swatch) => (
              <View key={swatch.backgroundColor} style={swatch} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function SpeedControl({
  styles,
  value,
  disabled,
  onChange,
}: {
  styles: PanelStyles;
  value: Appearance["speed"];
  disabled: boolean;
  onChange: (speed: Appearance["speed"]) => void;
}) {
  const { t } = useTranslation(messages);
  const buttons = useMemo(
    () =>
      speedIds.map((id) => {
        const selected = value === id;
        return {
          label: t(`speed.${id}`),
          value: id,
          state: { selected, disabled },
          press: () => onChange(id),
          style: ({ pressed }: { pressed: boolean }) => [
            styles.segment,
            selected && styles.selected,
            (pressed || disabled) && styles.dimmed,
          ],
          labelStyle: selected ? styles.selectedLabel : styles.segmentLabel,
        };
      }),
    [value, disabled, onChange, styles, t],
  );
  return (
    <View style={styles.speedTrack}>
      {buttons.map((button) => (
        <Pressable
          key={button.value}
          accessibilityRole="button"
          accessibilityLabel={t("speedLabel", { speed: button.label })}
          accessibilityState={button.state}
          disabled={disabled}
          onPress={button.press}
          style={button.style}
        >
          <Text style={button.labelStyle}>{button.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function WorkspaceGradients({
  styles,
  palette,
  value,
  disabled,
  onChange,
}: {
  styles: PanelStyles;
  palette: Appearance["palette"];
  value: Appearance["workspaceGradient"];
  disabled: boolean;
  onChange: (gradient: Appearance["workspaceGradient"]) => void;
}) {
  const { t } = useTranslation(messages);
  const choices = useMemo(
    () =>
      gradientIds.map((id) => {
        const selected = value === id;
        const colors = gradientColors(id, palette);
        const gradient = `linear-gradient(105deg, ${colors.join(", ")})`;
        const strip =
          Platform.OS === "web"
            ? { backgroundColor: colors[0], backgroundImage: gradient }
            : { backgroundColor: colors[0], experimental_backgroundImage: gradient };
        return {
          id,
          selected,
          state: { selected, disabled },
          strip: [styles.gradientStrip, strip],
          choose: () => onChange(id),
          style: ({ pressed }: { pressed: boolean }) => [
            styles.gradientChoice,
            selected && styles.chosenGradient,
            pressed && styles.dimmed,
          ],
        };
      }),
    [value, palette, styles, disabled, onChange],
  );
  return (
    <View style={styles.gradients}>
      {choices.map((choice) => (
        <Pressable
          key={choice.id}
          accessibilityRole="button"
          accessibilityLabel={t(`gradient.${choice.id}`)}
          accessibilityState={choice.state}
          disabled={disabled}
          onPress={choice.choose}
          style={choice.style}
        >
          <View style={choice.strip} />
          <View style={styles.gradientLabel}>
            <Text style={styles.gradientName}>{t(`gradient.${choice.id}`)}</Text>
            {choice.selected && <Text style={styles.gradientName}>✓</Text>}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function createStyles({ colors }: Theme) {
  return StyleSheet.create({
    panel: { gap: 20 },
    preview: {
      backgroundColor: colors.surface0,
      borderColor: colors.border,
      overflow: "hidden",
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 20,
      gap: 26,
    },
    mobilePreviewHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    previewRoot: { width: "100%", maxWidth: 420, alignSelf: "center" },
    previewCard: {
      backgroundColor: colors.surface1,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      minHeight: 66,
      paddingHorizontal: 16,
      paddingVertical: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    previewTitle: { gap: 3, flexShrink: 1 },
    effectName: { color: colors.foreground, fontSize: 18, fontWeight: "600" },
    caption: { color: colors.foregroundMuted, fontSize: 12, lineHeight: 18 },
    swatches: { flexDirection: "row", gap: 3 },

    gradients: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    gradientChoice: {
      minWidth: 96,
      flexBasis: 100,
      flexGrow: 1,
      gap: 6,
      padding: 8,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface1,
    },
    chosenGradient: { borderColor: colors.foreground },
    gradientStrip: { height: 14, borderRadius: 4 },
    gradientLabel: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 4,
    },
    gradientName: { flexShrink: 1, color: colors.foreground, fontSize: 12 },
    speedTrack: {
      backgroundColor: colors.surface2,
      flexDirection: "row",
      padding: 3,
      borderRadius: 12,
      gap: 3,
    },
    segment: {
      flex: 1,
      minHeight: 44,
      paddingHorizontal: 4,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 9,
    },
    segmentLabel: { color: colors.foreground, fontSize: 14, fontWeight: "600" },
    selectedLabel: { color: colors.surface0, fontSize: 14, fontWeight: "600" },
    selected: { backgroundColor: colors.foreground },
    dimmed: { opacity: 0.55 },
  });
}

export function AppearanceSettings({ theme }: PluginSurfaceProps) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduced = useReducedMotion();
  const state = useSettings(appearance);
  const { t } = useTranslation(messages);
  const options = useMemo(
    () => ({
      effect: effectIds.map((value) => ({ value, label: t(`effect.${value}`) })),
      palette: paletteIds.map((value) => ({ value, label: t(`palette.${value}`) })),
      strength: strengthIds.map((value) => ({ value, label: t(`strength.${value}`) })),
      playback: playbackIds.map((value) => ({ value, label: t(`playback.${value}`) })),
    }),
    [t],
  );
  const controls = useMemo(() => {
    function field<K extends keyof Appearance>(key: K) {
      return (value: Appearance[K]) => {
        if (state.status === "ready" && !state.saving)
          void state.save({ ...state.values, [key]: value }, state.revision);
      };
    }
    return {
      palette: field("palette"),
      workspaceGradient: field("workspaceGradient"),
      draftBackground: field("draftBackground"),
      glow: field("glow"),
      rim: field("rim"),
      strength: field("strength"),
      playback: field("playback"),
      effect: field("effect"),
      speed: field("speed"),
    };
  }, [state]);
  if (state.status === "loading") return <SettingsRow label={t("loading")} />;
  if (state.status !== "ready")
    return (
      <SettingsSection title={t("settingsTitle")}>
        <SettingsRow
          label={t("loadFailed")}
          error={state.error === migrationError ? t("migrationFailed") : state.error}
        />
        <SettingsAction label={t("reload")} actionLabel={t("retry")} onPress={state.reload} />
        {state.status === "invalid" && (
          <SettingsAction label={t("resetLabel")} actionLabel={t("reset")} onPress={state.reset} />
        )}
      </SettingsSection>
    );
  const { values, saving } = state;
  const web = Platform.OS === "web";
  return (
    <View style={styles.panel}>
      {web ? (
        <ComposerPreview
          styles={styles}
          values={values}
          moving={values.playback === "on" || (values.playback === "system" && !reduced)}
        />
      ) : (
        <View style={styles.preview}>
          <View style={styles.mobilePreviewHeading}>
            <Text style={styles.caption}>{t("mobilePreview")}</Text>
            <MobileGem values={values} running size={22} />
          </View>
          {values.draftBackground && <MobileLightBand values={values} />}
        </View>
      )}
      <SettingsSection title={t("speedTitle")}>
        <SpeedControl
          styles={styles}
          value={values.speed}
          disabled={saving}
          onChange={controls.speed}
        />
      </SettingsSection>
      <SettingsSection title={t("lighting")}>
        <SettingsCard>
          {web && (
            <SettingsSelect
              label={t("effectLabel")}
              options={options.effect}
              value={values.effect}
              disabled={saving}
              onValueChange={controls.effect}
            />
          )}
          <SettingsSelect
            label={t("paletteLabel")}
            options={options.palette}
            value={values.palette}
            disabled={saving}
            onValueChange={controls.palette}
          />
          <SettingsSelect
            label={t("strengthLabel")}
            options={options.strength}
            value={values.strength}
            disabled={saving}
            onValueChange={controls.strength}
          />
          <SettingsSwitch
            label={web ? t("draft") : t("mobileLight")}
            hint={web ? t("draftHint") : t("mobileHint")}
            value={values.draftBackground}
            disabled={saving}
            onValueChange={controls.draftBackground}
          />
          {web && (
            <SettingsSwitch
              label={t("glow")}
              value={values.glow}
              disabled={saving}
              onValueChange={controls.glow}
            />
          )}
          {web && (
            <SettingsSwitch
              label={t("rim")}
              value={values.rim}
              disabled={saving}
              onValueChange={controls.rim}
            />
          )}
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title={t("workspaceGradients")}>
        <WorkspaceGradients
          styles={styles}
          palette={values.palette}
          value={values.workspaceGradient}
          disabled={saving}
          onChange={controls.workspaceGradient}
        />
      </SettingsSection>
      <SettingsSection title={t("playbackTitle")}>
        <SettingsCard>
          <SettingsSelect
            label={t("playbackLabel")}
            hint={
              values.playback === "off" || (values.playback === "system" && reduced)
                ? t("staticHint")
                : undefined
            }
            options={options.playback}
            value={values.playback}
            disabled={saving}
            onValueChange={controls.playback}
          />
          <SettingsAction
            label={t("resetLabel")}
            actionLabel={t("reset")}
            disabled={saving}
            onPress={state.reset}
          />
        </SettingsCard>
      </SettingsSection>
      {state.saveError && (
        <SettingsAction
          label={t("saveFailed")}
          hint={state.saveError}
          actionLabel={t("reload")}
          onPress={state.reload}
        />
      )}
    </View>
  );
}
