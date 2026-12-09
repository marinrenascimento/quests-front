import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { IconName } from '@/constants/helpContent';
import { FontFamily, Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import { TrimmedImageSpec, trimmedImageLayout } from '@/utils/trimmedImage';

type Props = {
  /** Lido pelo leitor de tela: o quadrado mostra só a imagem */
  label: string;
  /** Sem imagem, o quadrado mostra `icon` (ex.: a opção "Sem Fundo") */
  image?: TrimmedImageSpec;
  icon?: IconName;
  /** Lado do quadrado, em dp */
  size: number;
  /** Fração do quadrado ocupada pela imagem (padrão: 1, a imagem preenche o quadrado) */
  imageFill?: number;
  selected: boolean;
  /** Ainda não liberado: a imagem fica em cinza e o quadrado não responde ao toque */
  locked?: boolean;
  /** Só com `locked`: texto pequeno na parte de baixo do quadrado (ex.: "1.000 pts", RN-344) */
  lockedCaption?: string;
  /** Marca do quadrado escolhido */
  selectedIcon: IconName;
  onPress: () => void;
};

// Medidas em px do mockup da Help
const RADIUS = 7;
const BORDER = 2;
const BADGE_SIZE = 14;
const ICON_SIZE = 24;
const CAPTION_SIZE = 7.5;
const CAPTION_BOTTOM = 2;
const CAPTION_OUTLINE = 1;

// 8 direções: cópias do texto em verde escuro por trás formam o contorno (o RN não tem contorno nativo)
const OUTLINE_RING = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4;
  return { dx: Math.cos(angle), dy: Math.sin(angle) };
});

/**
 * Quadrado de uma grade de escolha de imagem: mostra a imagem sem a margem transparente do arquivo
 * e, quando escolhido, a borda verde escura e a marca no canto. Usa o expo-image, que decodifica o
 * arquivo no tamanho do quadrado: a grade inteira cabe na memória mesmo com PNGs grandes.
 */
export function ImageOptionTile({
  label,
  image,
  icon,
  size,
  imageFill = 1,
  selected,
  locked = false,
  lockedCaption,
  selectedIcon,
  onPress,
}: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const box = size * imageFill;
  // A imagem cabe no quadrado pelo lado maior da área visível
  const height = image ? Math.min(box, box * (image.content.height / image.content.width)) : 0;
  const layout = image ? trimmedImageLayout(image.imageSize, image.content, height) : undefined;
  const caption = locked ? lockedCaption : undefined;
  const captionStyle = [styles.caption, { fontSize: scale(CAPTION_SIZE) }];

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={caption ? `${label}, ${caption}` : label}
      accessibilityState={{ selected, disabled: locked }}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: scale(RADIUS),
          borderWidth: scale(BORDER),
        },
        selected && styles.selected,
        pressed && styles.pressed,
      ]}>
      {image && layout ? (
        <View style={[styles.crop, { width: layout.width, height }, locked && styles.locked]}>
          <Image source={image.source} contentFit="contain" style={layout.image} />
          {/* O iOS não tem o filtro de cinza: uma cópia cinza da imagem cobre as cores */}
          {locked && Platform.OS === 'ios' ? (
            <Image
              source={image.source}
              contentFit="contain"
              tintColor={Palette.locked}
              style={[layout.image, styles.lockedCover]}
            />
          ) : null}
        </View>
      ) : icon ? (
        <MaterialCommunityIcons name={icon} size={scale(ICON_SIZE)} color={Palette.forest} />
      ) : null}
      {/* Embaixo, longe da marca de escolhido (canto de cima) */}
      {caption ? (
        <View
          pointerEvents="none"
          aria-hidden
          style={[styles.captionBox, { bottom: scale(CAPTION_BOTTOM) }]}>
          {OUTLINE_RING.map(({ dx, dy }, index) => (
            <Text
              key={index}
              numberOfLines={1}
              style={[
                captionStyle,
                styles.captionOutline,
                {
                  transform: [
                    { translateX: dx * scale(CAPTION_OUTLINE) },
                    { translateY: dy * scale(CAPTION_OUTLINE) },
                  ],
                },
              ]}>
              {caption}
            </Text>
          ))}
          <Text numberOfLines={1} style={captionStyle}>
            {caption}
          </Text>
        </View>
      ) : null}
      {selected ? (
        <View style={[styles.badge, { top: scale(2), right: scale(2) }]}>
          <MaterialCommunityIcons
            name={selectedIcon}
            size={scale(BADGE_SIZE)}
            color={Palette.forest}
          />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderColor: Palette.examOption,
    backgroundColor: Palette.examOption,
  },
  selected: {
    borderColor: Palette.forest,
  },
  crop: {
    overflow: 'hidden',
  },
  // Android e web: a imagem em tons de cinza, um pouco apagada
  locked: {
    filter: 'grayscale(1)',
    opacity: 0.6,
  },
  lockedCover: {
    opacity: 0.85,
  },
  // Fundo branco atrás da marca, para ela aparecer sobre qualquer imagem
  badge: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: Palette.white,
  },
  pressed: {
    opacity: 0.8,
  },
  captionBox: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  caption: {
    fontFamily: FontFamily.bodyBold,
    color: Palette.white,
    textAlign: 'center',
    includeFontPadding: false,
  },
  captionOutline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    color: Palette.forest,
  },
});
