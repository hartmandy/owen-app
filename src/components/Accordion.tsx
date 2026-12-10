import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Accordion({
  title,
  children,
  defaultOpen = false,
  icon,
  accessibilityLabel,
  accessibilityHint,
}: AccordionProps) {
  const { colors } = useSafeTheme();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const animatedHeight = useRef(
    new Animated.Value(defaultOpen ? 1 : 0)
  ).current;
  const animatedRotate = useRef(
    new Animated.Value(defaultOpen ? 1 : 0)
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(animatedHeight, {
        toValue: isOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(animatedRotate, {
        toValue: isOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isOpen, animatedHeight, animatedRotate]);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginVertical: 8,
      borderRadius: 12,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 0,
      overflow: "hidden",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 16,
      backgroundColor: colors.background,
    },
    titleContainer: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    icon: {
      marginRight: 12,
    },
    title: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.primary,
    },
    contentContainer: {
      overflow: "hidden",
    },
    content: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      backgroundColor: colors.background,
    },
  });

  const rotateInterpolate = animatedRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "90deg"],
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        onPress={toggleAccordion} 
        activeOpacity={0.7}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || `${title} section`}
        accessibilityHint={accessibilityHint || `${isOpen ? 'Collapse' : 'Expand'} ${title} section`}
        accessibilityState={{ expanded: isOpen }}
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            {icon && (
              <Ionicons
                name={icon as any}
                size={20}
                color={colors.primary}
                style={styles.icon}
              />
            )}
            <Text style={styles.title}>{title}</Text>
          </View>
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.secondary}
            />
          </Animated.View>
        </View>
      </TouchableOpacity>

      <Animated.View
        style={[
          styles.contentContainer,
          {
            maxHeight: animatedHeight.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1000], // Adjust max height as needed
            }),
            opacity: animatedHeight,
          },
        ]}
      >
        <View style={styles.content}>{children}</View>
      </Animated.View>
    </View>
  );
}

