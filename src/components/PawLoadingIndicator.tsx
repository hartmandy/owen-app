import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useSafeTheme } from '@/src/contexts/SafeThemeContext';

interface PawLoadingIndicatorProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

export function PawLoadingIndicator({ 
  size = 'medium', 
  color 
}: PawLoadingIndicatorProps) {
  const { colors } = useSafeTheme();
  const pawColor = color || colors.accent;
  const pawsAnim = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const createPawAnimation = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 600,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 600,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );

    const animations = pawsAnim.map((anim, index) =>
      createPawAnimation(anim, index * 200)
    );

    animations.forEach(anim => anim.start());

    return () => {
      animations.forEach(anim => anim.stop());
    };
  }, [pawsAnim]);

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return { fontSize: 16, gap: 8 };
      case 'large':
        return { fontSize: 32, gap: 20 };
      default:
        return { fontSize: 24, gap: 12 };
    }
  };

  const sizeStyle = getSizeStyle();

  return (
    <View style={[styles.container, { gap: sizeStyle.gap }]}>
      {pawsAnim.map((anim, index) => (
        <Animated.Text
          key={index}
          style={[
            styles.pawPrint,
            {
              fontSize: sizeStyle.fontSize,
              color: pawColor,
              opacity: anim,
              transform: [
                {
                  scale: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  })
                },
                {
                  rotate: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['-10deg', '10deg'],
                  })
                }
              ]
            }
          ]}
        >
          🐾
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pawPrint: {
    textAlign: 'center',
  },
});