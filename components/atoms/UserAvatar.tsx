import { Image as SceneImage } from 'expo-image';
import { Image, StyleSheet, View } from 'react-native';

import { avatarById, backgroundById } from '@/constants/profile';
import { Palette } from '@/constants/theme';
import { trimmedImageLayout } from '@/utils/trimmedImage';

type Props = {
  /** Avatar escolhido no Perfil. Sem escolha (ou desconhecido): o avatar padrão. */
  avatarId?: string | null;
  /** Fundo escolhido no Perfil. Sem escolha: o círculo fica na cor `color`, como no TopBar. */
  backgroundId?: string | null;
  /** Diâmetro em dp */
  size: number;
  /** Cor do círculo quando não há fundo (padrão: branco) */
  color?: string;
  /** Lido pelo leitor de tela (ex.: "Avatar de Durg"). Sem ele, o círculo é decorativo. */
  accessibilityLabel?: string;
};

/**
 * Avatar de um usuário, do jeito que aparece no TopBar: círculo com o fundo escolhido no Perfil
 * (cenário, RN-100) e o personagem na frente, ocupando a largura do círculo e alinhado pelo topo,
 * para o rosto ficar à mostra. Usado no TopBar e no Rank (pódio, lista e cartão do usuário), para
 * todos ficarem iguais.
 */
export function UserAvatar({
  avatarId,
  backgroundId,
  size,
  color = Palette.white,
  accessibilityLabel,
}: Props) {
  const character = avatarById(avatarId).image;
  const background = backgroundById(backgroundId)?.image.source;
  const layout = trimmedImageLayout(
    character.imageSize,
    character.content,
    size * (character.content.height / character.content.width),
  );

  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}>
      {/* expo-image decodifica no tamanho do círculo: os cenários são PNGs grandes */}
      {background ? (
        <SceneImage source={background} contentFit="cover" style={StyleSheet.absoluteFill} />
      ) : null}
      <Image source={character.source} resizeMode="contain" style={layout.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    overflow: 'hidden',
  },
});
