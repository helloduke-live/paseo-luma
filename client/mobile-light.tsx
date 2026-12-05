import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Animated,
  AppState,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from "react-native";
import { useSettings, useTranslation, type PluginHostProps } from "@getpaseo/plugin/client";
import {
  appearance,
  gradientColors,
  intensity,
  palettes,
  period,
  type Appearance,
} from "./appearance";
import masks from "./mobile-masks.json";
import { messages } from "./messages";
import { useReducedMotion } from "./motion";

// The two alpha masks bake the soft elliptical light and double ripple crest.
// Tint and composite them on the device; no per-frame JS or bitmap generation.
const lamp = { uri: masks.light };
const ring = { uri: masks.ring };
const styles = StyleSheet.create({
  band: { height: 56, alignSelf: "stretch", overflow: "hidden", borderRadius: 10 },
  tabletBand: { width: 160 },
  layer: { position: "absolute", width: "86%", height: 88, bottom: -35 },
  cool: { left: "-20%" },
  blue: { left: "17%", bottom: -31 },
  warm: { left: "49%", height: 68, bottom: -23 },
  texture: { width: "100%", height: "100%" },
  wave: { position: "absolute", width: 128, height: 128 },
  gem: { overflow: "hidden", borderWidth: 1, borderRadius: 2, transform: [{ rotate: "45deg" }] },
  facet: { width: "55%", height: "100%" },
  sweep: { position: "absolute", top: 0, bottom: 0, left: 0, width: "24%" },
});
const tabletBand = [styles.band, styles.tabletBand];
const positions = [styles.cool, styles.blue, styles.warm];
const subscribeActive = (notify: () => void) => {
  const subscription = AppState.addEventListener("change", notify);
  return () => subscription.remove();
};
const isActive = () => AppState.currentState === "active";

function useMotion(playback: Appearance["playback"]) {
  const active = useSyncExternalStore(subscribeActive, isActive);
  const reduced = useReducedMotion();
  return active && (playback === "on" || (playback === "system" && !reduced));
}

function usePhase(moving: boolean, duration: number) {
  const [phase] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!moving) return;
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      phase.setValue(0);
    };
  }, [moving, duration, phase]);
  return phase;
}

export function MobileGem({
  values,
  size,
  running,
}: {
  values: Appearance;
  size: number;
  running: boolean;
}) {
  const moving = useMotion(values.playback);
  const phase = usePhase(moving, period[values.speed] * (running ? 0.5 : 1));
  const [edge, facet] = palettes[values.palette];
  const width = size * 0.68;
  const strength = intensity[values.strength];
  const gem = useMemo(
    () => ({
      frame: {
        width: size,
        height: size,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        opacity: 0.45 + 0.55 * strength,
      },
      outline: [styles.gem, { width, height: width, borderColor: edge }],
      facet: [
        styles.facet,
        {
          backgroundColor: facet,
          opacity:
            moving && !running
              ? phase.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.58, 1, 0.58] })
              : 0.84,
        },
      ],
      sweep: [
        styles.sweep,
        {
          backgroundColor: edge,
          opacity: phase.interpolate({
            inputRange: [0, 0.22, 0.62, 0.82, 1],
            outputRange: [0, 0.94, 0.84, 0, 0],
          }),
          transform: [
            {
              translateX: phase.interpolate({
                inputRange: [0, 0.82, 1],
                outputRange: [-0.25 * width, width, width],
              }),
            },
          ],
        },
      ],
    }),
    [size, width, strength, edge, facet, phase, moving, running],
  );
  return (
    <View pointerEvents="none" style={gem.frame}>
      <View style={gem.outline}>
        <Animated.View style={gem.facet} />
        {moving && running && <Animated.View style={gem.sweep} />}
      </View>
    </View>
  );
}

export function MobileLightBand({
  values,
  wideRow = false,
}: {
  values: Appearance;
  wideRow?: boolean;
}) {
  const { t } = useTranslation(messages);
  const moving = useMotion(values.playback);
  const phase = usePhase(moving, period[values.speed] * 1.7);
  const [wave] = useState(() => new Animated.Value(1));
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const colors = gradientColors(values.workspaceGradient, values.palette);
  // A closed curve returns each layer to its starting point at the loop boundary.
  const power = intensity[values.strength];
  const layers = useMemo(() => {
    const steps = Array.from({ length: 17 }, (_, i) => i / 16);
    return colors.map((color, i) => {
      const drift = phase.interpolate({
        inputRange: steps,
        outputRange: steps.map((x) => (i === 2 ? 12 : 27) * Math.sin(2 * Math.PI * x + i * 2.1)),
      });
      return {
        color,
        texture: [styles.texture, { tintColor: color }],
        style: [
          styles.layer,
          positions[i],
          { opacity: power * (i === 2 ? 0.52 : 0.8), transform: [{ translateX: drift }] },
        ],
      };
    });
  }, [colors, phase, power]);
  const waveTexture = useMemo(() => [styles.texture, { tintColor: colors[1] }], [colors]);
  const waveStyle = useMemo(
    () =>
      origin && [
        styles.wave,
        {
          left: origin.x - 64,
          top: origin.y - 64,
          opacity: wave.interpolate({
            inputRange: [0, 0.13, 1],
            outputRange: [0.12, 0.72 * power, 0],
          }),
          transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [0.1, 2.5] }) }],
        },
      ],
    [origin, wave, power],
  );
  useEffect(() => {
    if (!origin || !moving) return;
    wave.setValue(0);
    const pulse = Animated.timing(wave, {
      toValue: 1,
      duration: Math.max(540, period[values.speed] * 0.14),
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
      isInteraction: false,
    });
    let current = true;
    pulse.start(({ finished }) => {
      if (current && finished) setOrigin(null);
    });
    return () => {
      current = false;
      pulse.stop();
      wave.setValue(1);
    };
  }, [wave, origin, moving, values.speed]);
  useEffect(() => {
    if (!moving) setOrigin(null);
  }, [moving]);
  const touch = useCallback(
    (event: GestureResponderEvent) => {
      const { locationX: x, locationY: y } = event.nativeEvent;
      if (moving && Number.isFinite(x) && Number.isFinite(y)) setOrigin({ x, y });
    },
    [moving],
  );
  return (
    <Pressable
      testID="luma-mobile-light"
      accessibilityRole="image"
      accessibilityLabel={t("mobileLight")}
      onPress={moving ? touch : undefined}
      style={wideRow ? tabletBand : styles.band}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {layers.map((layer) => (
          <Animated.View key={layer.color} style={layer.style}>
            <Image
              accessible={false}
              source={lamp}
              resizeMode="stretch"
              fadeDuration={0}
              style={layer.texture}
            />
          </Animated.View>
        ))}
        {waveStyle && moving && (
          <Animated.View style={waveStyle}>
            <Image
              accessible={false}
              source={ring}
              resizeMode="stretch"
              fadeDuration={0}
              style={waveTexture}
            />
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
}

export function MobileWorkspaceLight({ layout }: PluginHostProps) {
  const state = useSettings(appearance);
  return state.status === "ready" && state.values.draftBackground ? (
    <MobileLightBand values={state.values} wideRow={!layout.compact} />
  ) : null;
}
