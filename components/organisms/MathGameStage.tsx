import { useState } from 'react';
import { Animated, Image, LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { PixelText } from '@/components/atoms/PixelText';
import { TrimmedImage } from '@/components/atoms/TrimmedImage';
import type { GameScene, MathGameContent } from '@/constants/games';
import { Palette } from '@/constants/theme';
import { useArrowShot } from '@/hooks/useArrowShot';
import { useHop } from '@/hooks/useHop';
import type { MathGamePhase } from '@/hooks/useMathGame';
import { useMonsterWalk } from '@/hooks/useMonsterWalk';

type Props = {
  scene: GameScene;
  content: Pick<MathGameContent, 'equationLabel'>;
  /** Equação em cima do monstro */
  equationText: string;
  monsterId: number;
  phase: MathGamePhase;
  /** Muda a cada resposta: o elfo atira uma flecha no monstro */
  shotId: number;
  /** Muda a cada vida perdida: o elfo dá um pulo */
  hurtId: number;
  /** Jogo pausado: o monstro para onde está */
  paused: boolean;
  /** Tempo da caminhada e do aparecer/sumir do monstro, em ms */
  crossingMs: number;
  fadeMs: number;
  /** Tempo do voo da flecha e dos pulos, em ms */
  arrowMs: number;
  hopMs: number;
  onMonsterReached: () => void;
  onMonsterGone: () => void;
};

type Size = { width: number; height: number };

// Tamanhos em relação à referência `unit` (a largura da tela, limitada pela altura em telas largas)
const ELF_WIDTH = 0.26;
const MONSTER_WIDTH = 0.42;
const EQUATION_SIZE = 0.0275;
const EQUATION_PADDING_HORIZONTAL = 0.02;
const EQUATION_PADDING_VERTICAL = 0.018;
const EQUATION_RADIUS = 0.016;
const EQUATION_GAP = 0.015;
/** Em telas largas, os personagens não crescem além de metade da altura */
const MAX_UNIT_BY_HEIGHT = 0.5;
/** Do elfo até a borda esquerda, em relação à largura da tela */
const ELF_LEFT = 0.03;
/** Fração do monstro que começa dentro da tela (ele entra pela direita, com a cabeça visível) */
const MONSTER_START_VISIBLE = 0.75;
/** O monstro "alcança" quando as garras chegam nesta fração da largura do elfo (ponta da flecha) */
const REACH_POINT = 0.9;
/**
 * A equação ocupa pelo menos esta fração da largura do monstro e termina onde a parte visível
 * termina. As contas longas do Médio crescem para a esquerda, para caber numa linha.
 */
const EQUATION_WIDTH = 0.95;
/** Largura máxima da equação: no fim da caminhada, ela não sai da tela pela esquerda */
const EQUATION_MAX_WIDTH = 0.56;
/** Altura dos pulos, em relação à referência `unit` */
const MONSTER_HOP_HEIGHT = 0.07;
const ELF_HOP_HEIGHT = 0.045;
/**
 * A flecha que voa sai de cima da flecha desenhada no arco do elfo (elfoJogo.png): começa nesta
 * fração da largura do elfo, tem esta fração de comprimento e fica nesta fração da altura, a partir
 * dos pés
 */
const ARROW_START = 0.4;
const ARROW_LENGTH = 0.6;
const ARROW_HEIGHT = 0.4;
/** A ponta da flecha para nesta fração da largura do monstro, a partir da esquerda (o peito) */
const MONSTER_HIT_POINT = 0.25;

/** Distância do chão até a base da tela, com o fundo cortado como no resizeMode "cover" */
function groundBottom(size: Size, scene: GameScene): number {
  const { width, height } = scene.backgroundSize;
  const factor = Math.max(size.width / width, size.height / height);
  const shownHeight = height * factor;
  const top = (size.height - shownHeight) / 2;
  return size.height - (top + shownHeight * scene.groundRatio);
}

/**
 * Cenário de um jogo: o fundo preenche a tela; o elfo fica parado à esquerda, com o arco para a
 * direita; e o monstro caminha da direita até ele, com a equação em cima da cabeça. A cada
 * resposta, uma flecha voa do arco até o monstro; o monstro atingido pula antes de sumir, e o elfo
 * pula quando perde uma vida. Não recebe
 * toques (as respostas ficam no MathGameHud, por cima dele). As medidas saem do tamanho real da
 * tela, então os personagens só aparecem depois da primeira medição.
 */
export function MathGameStage({
  scene,
  content,
  equationText,
  monsterId,
  phase,
  shotId,
  hurtId,
  paused,
  crossingMs,
  fadeMs,
  arrowMs,
  hopMs,
  onMonsterReached,
  onMonsterGone,
}: Props) {
  const [size, setSize] = useState<Size | null>(null);
  const { progress, opacity, hop } = useMonsterWalk({
    monsterId,
    // Sem a medição, o caminho ainda não existe: a caminhada só começa depois dela
    moving: phase === 'walking' && !paused && size !== null,
    defeated: phase === 'defeated',
    leaving: phase === 'leaving',
    crossingMs,
    fadeMs,
    arrowMs,
    hopMs,
    onReached: onMonsterReached,
    onGone: onMonsterGone,
  });
  const arrow = useArrowShot(shotId, arrowMs);
  const elfHop = useHop(hurtId, hopMs);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const renderCharacters = ({ width, height }: Size) => {
    const unit = Math.min(width, height * MAX_UNIT_BY_HEIGHT);
    const bottom = groundBottom({ width, height }, scene);
    const elfLeft = width * ELF_LEFT;
    const elfWidth = unit * ELF_WIDTH;
    const elfHeight = elfWidth * (scene.elf.content.height / scene.elf.content.width);
    const monsterWidth = unit * MONSTER_WIDTH;
    const monsterHeight = monsterWidth * (scene.monster.content.height / scene.monster.content.width);
    // A fonte pixel é monoespaçada: cada caractere ocupa a largura do tamanho da fonte. As contas
    // mais longas diminuem a fonte para não passar da largura máxima
    const equationSize = Math.min(
      EQUATION_SIZE,
      (EQUATION_MAX_WIDTH - EQUATION_PADDING_HORIZONTAL * 2) / equationText.length,
    );
    const equationWidth = Math.max(
      monsterWidth * EQUATION_WIDTH,
      unit * (equationSize * equationText.length + EQUATION_PADDING_HORIZONTAL * 2),
    );

    // Onde o monstro está: o começo e o fim da caminhada
    const monsterStartX = width - monsterWidth * MONSTER_START_VISIBLE;
    const monsterEndX = elfLeft + elfWidth * REACH_POINT;
    const arrowWidth = elfWidth * ARROW_LENGTH;
    const arrowHeight = arrowWidth * (scene.arrow.imageSize.height / scene.arrow.imageSize.width);
    const arrowLeft = elfLeft + elfWidth * ARROW_START;
    // Do arco até onde a ponta encontra o monstro. Acompanha a caminhada: se a resposta é errada, o
    // monstro continua andando enquanto a flecha voa
    const arrowDistance = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [monsterStartX, monsterEndX].map(
        (monsterX) => monsterX + monsterWidth * MONSTER_HIT_POINT - arrowWidth - arrowLeft,
      ),
    });

    return (
      <>
        <Animated.View
          style={[
            styles.character,
            {
              left: elfLeft,
              bottom,
              width: elfWidth,
              transform: [
                {
                  translateY: elfHop.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -unit * ELF_HOP_HEIGHT],
                  }),
                },
              ],
            },
          ]}>
          <TrimmedImage
            source={scene.elf.source}
            imageSize={scene.elf.imageSize}
            content={scene.elf.content}
            style={styles.fullWidth}
          />
        </Animated.View>
        {phase === 'over' ? null : (
          <Animated.View
            style={[
              styles.character,
              {
                left: 0,
                bottom,
                width: monsterWidth,
                opacity,
                transform: [
                  {
                    translateX: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [monsterStartX, monsterEndX],
                    }),
                  },
                  {
                    translateY: hop.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -unit * MONSTER_HOP_HEIGHT],
                    }),
                  },
                ],
              },
            ]}>
            <View
              style={[
                styles.equation,
                {
                  bottom: monsterHeight + unit * EQUATION_GAP,
                  // Termina na parte visível do monstro: nunca sai da tela, nem no começo
                  left: monsterWidth * MONSTER_START_VISIBLE - equationWidth,
                  width: equationWidth,
                },
              ]}>
              <View
                style={[
                  styles.equationBox,
                  {
                    paddingHorizontal: unit * EQUATION_PADDING_HORIZONTAL,
                    paddingVertical: unit * EQUATION_PADDING_VERTICAL,
                    borderRadius: unit * EQUATION_RADIUS,
                  },
                ]}>
                <PixelText
                  size={unit * equationSize}
                  color={Palette.white}
                  adjustsFontSizeToFit
                  style={styles.equationText}>
                  {equationText}
                </PixelText>
              </View>
            </View>
            <TrimmedImage
              source={scene.monster.source}
              imageSize={scene.monster.imageSize}
              content={scene.monster.content}
              style={styles.fullWidth}
            />
          </Animated.View>
        )}
        <Animated.Image
          source={scene.arrow.source}
          resizeMode="stretch"
          style={[
            styles.character,
            {
              left: arrowLeft,
              bottom: bottom + elfHeight * ARROW_HEIGHT - arrowHeight / 2,
              width: arrowWidth,
              height: arrowHeight,
              opacity: arrow.opacity,
              transform: [{ translateX: Animated.multiply(arrow.flight, arrowDistance) }],
            },
          ]}
        />
      </>
    );
  };

  return (
    <View onLayout={handleLayout} pointerEvents="none" style={styles.stage}>
      <Image source={scene.background} resizeMode="cover" style={styles.background} />
      {/* A equação é a informação principal: o leitor de tela anuncia cada monstro novo */}
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={content.equationLabel(equationText)}
        style={styles.fill}>
        {size ? renderCharacters(size) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  fill: {
    flex: 1,
  },
  character: {
    position: 'absolute',
  },
  fullWidth: {
    width: '100%',
  },
  equation: {
    position: 'absolute',
    alignItems: 'center',
  },
  equationBox: {
    maxWidth: '100%',
    backgroundColor: Palette.gameEquationBackground,
  },
  equationText: {
    textAlign: 'center',
  },
});
