import { Dimensions } from "react-native";

export const getScreenSize = () => {
  const { width, height } = Dimensions.get("window");
  return { width, height };
};

export const getBreakpoint = () => {
  const { width } = getScreenSize();
  if (width < 600) {
    return "sm";
  } else if (width < 900) {
    return "md";
  } else {
    return "lg";
  }
};

export const isTablet = () => {
  const breakpoint = getBreakpoint();
  return breakpoint === "md" || breakpoint === "lg";
};

export const getResponsiveValue = <T>(values: { sm: T; md: T; lg: T }): T => {
  const breakpoint = getBreakpoint();
  return values[breakpoint];
};

export const getResponsiveButtonGrid = () => {
  return getResponsiveValue({
    sm: {
      columns: 3,
      width: "30%",
      aspectRatio: 1.2,
      padding: 8,
      iconSize: 20,
      marginTop: 4,
    },
    md: {
      columns: 3,
      width: "30%",
      aspectRatio: 1.1,
      padding: 12,
      iconSize: 24,
      marginTop: 6,
    },
    lg: {
      columns: 4,
      width: "23%",
      aspectRatio: 1,
      padding: 12,
      iconSize: 26,
      marginTop: 6,
    },
  });
};
