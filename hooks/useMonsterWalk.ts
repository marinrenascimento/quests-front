import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { hopAnimation } from '@/hooks/useHop';

type Options = {
  /** Muda a cada monstro novo: a caminhada recomeça do início */
  monsterId: number;
  /** true: o monstro caminha. false: fica parado onde está (ex.: jogo pausado) */
  moving: boolean;
  /** true: o monstro foi atingido pela flecha; espera ela chegar, dá um pulo e some */
  defeated: boolean;
  /** true: o monstro só some (alcançou o elfo ou acabaram as vidas) */
  leaving: boolean;
  /** Tempo da caminhada inteira, em ms */
  crossingMs: number;
  /** Tempo para aparecer e para sumir, em ms */
  fadeMs: number;
  /** Tempo do voo da flecha, em ms: o pulo do monstro atingido começa quando ela chega */
  arrowMs: number;
  /** Tempo do pulo do monstro atingido, em ms */
  hopMs: number;
  /** A caminhada chegou ao fim: o monstro alcançou o elfo */
  onReached: () => void;
  /** O monstro terminou de sumir */
  onGone: () => void;
};

/**
 * Animação do monstro: `progress` vai de 0 (começo do caminho) a 1 (alcançou o elfo), `opacity`
 * faz ele aparecer e sumir e `hop` vai de 0 a 1 e volta no pulo de quando é atingido. Roda na
 * thread nativa (useNativeDriver), então o caminho não trava enquanto o JS trabalha, e o fim da
 * animação é o que decide que o monstro chegou.
 *
 * Pausar para a animação e guarda o tempo que falta, e continuar retoma do mesmo ponto: pausar não
 * dá tempo a mais nem a menos para responder.
 */
export function useMonsterWalk({
  monsterId,
  moving,
  defeated,
  leaving,
  crossingMs,
  fadeMs,
  arrowMs,
  hopMs,
  onReached,
  onGone,
}: Options) {
  const [progress] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(0));
  const [hop] = useState(() => new Animated.Value(0));
  const remainingMs = useRef(crossingMs);

  // Monstro novo: volta ao começo do caminho e aparece. Precisa vir antes do efeito da caminhada,
  // que usa o tempo restante zerado aqui.
  useEffect(() => {
    remainingMs.current = crossingMs;
    progress.setValue(0);
    hop.setValue(0);
    opacity.setValue(0);
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: fadeMs,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [monsterId, crossingMs, fadeMs, progress, opacity, hop]);

  useEffect(() => {
    if (!moving) {
      return;
    }
    const startedAt = Date.now();
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: remainingMs.current,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) {
        onReached();
      }
    });
    return () => {
      animation.stop();
      remainingMs.current = Math.max(0, remainingMs.current - (Date.now() - startedAt));
    };
  }, [moving, monsterId, progress, onReached]);

  useEffect(() => {
    if (!defeated && !leaving) {
      return;
    }
    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: fadeMs,
      useNativeDriver: true,
    });
    // Atingido: o monstro já parou; espera a flecha chegar, pula e só então some
    const animation = defeated
      ? Animated.sequence([Animated.delay(arrowMs), hopAnimation(hop, hopMs), fade])
      : fade;
    animation.start(({ finished }) => {
      if (finished) {
        onGone();
      }
    });
    return () => animation.stop();
  }, [defeated, leaving, fadeMs, arrowMs, hopMs, opacity, hop, onGone]);

  return { progress, opacity, hop };
}
