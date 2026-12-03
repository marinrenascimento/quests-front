import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * A flecha do Elfo Matemático: cada vez que `shotId` muda, `flight` vai de 0 (no arco do elfo) a 1
 * (no monstro), em velocidade constante. O primeiro valor não atira: `shotId` é um contador que só
 * sobe. Quem desenha faz a flecha aparecer só durante o voo (`opacity`).
 *
 * Um toque novo antes de a flecha chegar recomeça o voo do arco.
 */
export function useArrowShot(shotId: number, flightMs: number) {
  const [flight] = useState(() => new Animated.Value(0));
  const [initialShotId] = useState(shotId);

  useEffect(() => {
    if (shotId === initialShotId) {
      return;
    }
    flight.setValue(0);
    const animation = Animated.timing(flight, {
      toValue: 1,
      duration: flightMs,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [shotId, initialShotId, flightMs, flight]);

  // Parada no arco (0) ou já no monstro (1), a flecha não aparece
  const [opacity] = useState(() =>
    flight.interpolate({ inputRange: [0, 0.01, 0.99, 1], outputRange: [0, 1, 1, 0] }),
  );

  return { flight, opacity };
}
