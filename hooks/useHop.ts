import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Um pulo: `value` sobe de 0 a 1 e volta a 0, desacelerando na subida e acelerando na descida.
 * Quem desenha transforma o valor em altura (ex.: translateY de 0 a -altura).
 */
export function hopAnimation(value: Animated.Value, durationMs: number) {
  return Animated.sequence([
    Animated.timing(value, {
      toValue: 1,
      duration: durationMs / 2,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }),
    Animated.timing(value, {
      toValue: 0,
      duration: durationMs / 2,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }),
  ]);
}

/**
 * Faz um pulo (`hopAnimation`) cada vez que `trigger` muda. O primeiro valor não pula: `trigger`
 * é um contador que só sobe, como o `hurtId` do useMathGame.
 */
export function useHop(trigger: number, durationMs: number) {
  const [hop] = useState(() => new Animated.Value(0));
  const [initialTrigger] = useState(trigger);

  useEffect(() => {
    if (trigger === initialTrigger) {
      return;
    }
    hop.setValue(0);
    const animation = hopAnimation(hop, durationMs);
    animation.start();
    return () => animation.stop();
  }, [trigger, initialTrigger, durationMs, hop]);

  return hop;
}
