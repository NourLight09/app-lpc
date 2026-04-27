import { Text, Platform } from 'react-native';
import Animated from 'react-native-reanimated';

export function HelloWave() {
  if (Platform.OS === 'web') {
    return <Text style={{ fontSize: 28, marginTop: -6 }}>👋</Text>;
  }

  return (
    <Animated.Text
      style={{
        fontSize: 28,
        lineHeight: 32,
        marginTop: -6,
        // @ts-ignore
        animationName: {
          '50%': { transform: [{ rotate: '25deg' }] },
        },
        // @ts-ignore
        animationIterationCount: 4,
        // @ts-ignore
        animationDuration: '300ms',
      }}>
      👋
    </Animated.Text>
  );
}
