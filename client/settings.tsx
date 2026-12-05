import { useReducedMotion } from "./motion";
import { useEffect, useMemo, useRef } from "react";
import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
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
  gradientLabels,
  palettes,
  type Appearance,
} from "./appearance";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { decoratePreview } from "./web";

const paletteOptions = [
  { value: "aurora", label: "极光 · 青紫粉" },
  { value: "dusk", label: "晚霞 · 橙粉紫" },
  { value: "lagoon", label: "海湾 · 绿青蓝" },
] as const;
const strengthOptions = [
  { value: "soft", label: "柔和" },
  { value: "medium", label: "标准" },
  { value: "bright", label: "明亮" },
] as const;
const playbackOptions = [
  { value: "system", label: "跟随系统" },
  { value: "on", label: "始终播放" },
  { value: "off", label: "始终静止" },
] as const;
const effectOptions = [
  { value: "firefly", label: "流萤光场" },
  { value: "blend", label: "渐变" },
  { value: "breathe", label: "呼吸" },
  { value: "wave", label: "波浪" },
] as const;
const speedOptions = [
  { value: "slow", label: "慢速" },
  { value: "normal", label: "标准" },
  { value: "fast", label: "快速" },
] as const;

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
  const root = useRef<View>(null);
  const card = useRef<View>(null);
  useEffect(() => decoratePreview(root.current, card.current, values, moving), [values, moving]);
  const effect = effectOptions.find((option) => option.value === values.effect)?.label;
  const palette = paletteOptions.find((option) => option.value === values.palette)?.label;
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
      accessibilityLabel={`输入框预览，${effect}，${palette}`}
      style={styles.preview}
    >
      <Text style={styles.caption}>输入框预览</Text>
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
  const buttons = useMemo(
    () =>
      speedOptions.map((option) => {
        const selected = value === option.value;
        return {
          label: option.label,
          value: option.value,
          state: { selected, disabled },
          press: () => onChange(option.value),
          style: ({ pressed }: { pressed: boolean }) => [
            styles.segment,
            selected && styles.selected,
            (pressed || disabled) && styles.dimmed,
          ],
          labelStyle: selected ? styles.selectedLabel : styles.segmentLabel,
        };
      }),
    [value, disabled, onChange, styles],
  );
  return (
    <View style={styles.speedTrack}>
      {buttons.map((button) => (
        <Pressable
          key={button.value}
          accessibilityRole="button"
          accessibilityLabel={`动效速度，${button.label}`}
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
  const choices = useMemo(
    () =>
      gradientIds.map((id) => {
        const selected = value === id;
        const colors = gradientColors(id, palette);
        const strip = {
          backgroundColor: colors[0],
          backgroundImage: `linear-gradient(105deg, ${colors.join(", ")})`,
        };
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
          accessibilityLabel={gradientLabels[choice.id]}
          accessibilityState={choice.state}
          disabled={disabled}
          onPress={choice.choose}
          style={choice.style}
        >
          <View style={choice.strip} />
          <View style={styles.gradientLabel}>
            <Text style={styles.gradientName}>{gradientLabels[choice.id]}</Text>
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
    gradientName: { color: colors.foreground, fontSize: 12 },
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
  if (state.status === "loading") return <SettingsRow label="正在读取外观设置…" />;
  if (state.status !== "ready")
    return (
      <SettingsSection title="外观设置">
        <SettingsRow label="读取失败" error={state.error} />
        <SettingsAction label="重新读取" actionLabel="重试" onPress={state.reload} />
        {state.status === "invalid" && (
          <SettingsAction label="恢复默认外观" actionLabel="恢复" onPress={state.reset} />
        )}
      </SettingsSection>
    );
  const { values, saving } = state;
  const web = Platform.OS === "web";
  return (
    <View style={styles.panel}>
      {web && (
        <ComposerPreview
          styles={styles}
          values={values}
          moving={values.playback === "on" || (values.playback === "system" && !reduced)}
        />
      )}
      <SettingsSection title="动效速度">
        <SpeedControl
          styles={styles}
          value={values.speed}
          disabled={saving}
          onChange={controls.speed}
        />
      </SettingsSection>
      <SettingsSection title={web ? "光效外观" : "Luma 按钮外观"}>
        <SettingsCard>
          {web && (
            <SettingsSelect
              label="动效样式"
              options={effectOptions}
              value={values.effect}
              disabled={saving}
              onValueChange={controls.effect}
            />
          )}
          <SettingsSelect
            label="配色"
            options={paletteOptions}
            value={values.palette}
            disabled={saving}
            onValueChange={controls.palette}
          />
          <SettingsSelect
            label="光效强度"
            options={strengthOptions}
            value={values.strength}
            disabled={saving}
            onValueChange={controls.strength}
          />
          {web && (
            <SettingsSwitch
              label="新对话互动背景"
              hint="进入时字符短暂横移。划过留下浅水纹，点击空白处泛起更大的涟漪。"
              value={values.draftBackground}
              disabled={saving}
              onValueChange={controls.draftBackground}
            />
          )}
          {web && (
            <SettingsSwitch
              label="彩色背景光晕"
              value={values.glow}
              disabled={saving}
              onValueChange={controls.glow}
            />
          )}
          {web && (
            <SettingsSwitch
              label="圆角流光描边"
              value={values.rim}
              disabled={saving}
              onValueChange={controls.rim}
            />
          )}
        </SettingsCard>
      </SettingsSection>
      {web && (
        <SettingsSection title="新工作区渐变">
          <WorkspaceGradients
            styles={styles}
            palette={values.palette}
            value={values.workspaceGradient}
            disabled={saving}
            onChange={controls.workspaceGradient}
          />
        </SettingsSection>
      )}
      <SettingsSection title="播放偏好">
        <SettingsCard>
          <SettingsSelect
            label="动画播放"
            hint={
              values.playback === "off" || (values.playback === "system" && reduced)
                ? "当前为静止画面。选择「始终播放」可查看所选速度。"
                : undefined
            }
            options={playbackOptions}
            value={values.playback}
            disabled={saving}
            onValueChange={controls.playback}
          />
          <SettingsAction
            label="恢复默认外观"
            actionLabel="恢复"
            disabled={saving}
            onPress={state.reset}
          />
        </SettingsCard>
      </SettingsSection>
      {state.saveError && (
        <SettingsAction
          label="保存失败"
          hint={state.saveError}
          actionLabel="重新读取"
          onPress={state.reload}
        />
      )}
    </View>
  );
}
