import React from "react";
import { View, Text, StyleSheet, SafeAreaView } from "react-native";
import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import Colors from "@/constants/Colors";
import { useTheme } from "@/context/ThemeContext";

const DreamSpaceLoadingState = ({
  message = "Transforming your space...",
  showLogo = true,
  size = 100,
}) => {
  const { isDark } = useTheme();

  const primaryColor = isDark ? "#7DDFA0" : "#50C878";
  const primaryDark = "#3DA261";
  const primaryLight = "#7DDFA0";
  const textColor = isDark ? Colors.dark.text : Colors.light.text;
  const bgColor = isDark ? Colors.dark.background : Colors.light.background;

  return (
    <SafeAreaView
      style={[StyleSheet.absoluteFillObject, { backgroundColor: bgColor }]}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <MotiView
            animate={{
              rotateX: ["20deg", "15deg", "20deg"],
              rotateY: ["0deg", "15deg", "0deg", "-15deg", "0deg"],
            }}
            transition={{
              type: "timing",
              duration: 8000,
              loop: true,
              easing: Easing.inOut(Easing.ease),
            }}
            style={[
              styles.roomContainer,
              { width: size * 1.5, height: size * 1.5 },
            ]}
          >
            <View
              style={[
                styles.floor,
                {
                  width: size,
                  height: size,
                  backgroundColor: primaryColor,
                  shadowColor: primaryColor,
                },
              ]}
            />
            <MotiView
              animate={{ opacity: [0.7, 0.8, 0.7] }}
              transition={{ loop: true, duration: 2000 }}
              style={[
                styles.backWallLeft,
                {
                  width: size * 0.5,
                  height: size * 0.7,
                  backgroundColor: primaryDark,
                },
              ]}
            />
            <MotiView
              animate={{ opacity: [0.8, 0.9, 0.8] }}
              transition={{ loop: true, duration: 2500 }}
              style={[
                styles.backWallRight,
                {
                  width: size * 0.5,
                  height: size * 0.7,
                  backgroundColor: primaryDark,
                },
              ]}
            />
            <MotiView
              from={{ rotate: "0deg" }}
              animate={{ rotate: "360deg" }}
              transition={{
                loop: true,
                duration: 20000,
                easing: Easing.linear,
              }}
              style={[
                styles.arGrid,
                {
                  width: size * 1.1,
                  height: size * 1.1,
                  borderColor: `${primaryLight}30`,
                },
              ]}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <View
                  key={`h-${i}`}
                  style={{
                    position: "absolute",
                    width: "100%",
                    height: 1,
                    backgroundColor: `${primaryLight}30`,
                    top: (i + 1) * ((size * 1.1) / 7),
                  }}
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <View
                  key={`v-${i}`}
                  style={{
                    position: "absolute",
                    width: 1,
                    height: "100%",
                    backgroundColor: `${primaryLight}30`,
                    left: (i + 1) * ((size * 1.1) / 7),
                  }}
                />
              ))}
            </MotiView>
            <MotiView
              animate={{
                translateY: [-size * 0.2, size * 0.1, -size * 0.2],
                scale: [1, 1.05, 1],
                opacity: [0.6, 0.8, 0.6],
              }}
              transition={{
                loop: true,
                duration: 3000,
                easing: Easing.inOut(Easing.ease),
              }}
              style={[
                styles.scanningCone,
                {
                  borderBottomWidth: size * 0.8,
                  borderLeftWidth: size * 0.4,
                  borderRightWidth: size * 0.4,
                  borderBottomColor: `${primaryColor}40`,
                },
              ]}
            />
            <MotiView
              animate={{
                translateY: [0, -10, 0],
                scale: [1, 1.05, 1],
                opacity: [0.9, 1, 0.9],
              }}
              transition={{
                loop: true,
                duration: 2000,
                easing: Easing.inOut(Easing.ease),
              }}
              style={[
                styles.furniture,
                {
                  width: size * 0.3,
                  height: size * 0.25,
                  backgroundColor: primaryColor,
                },
              ]}
            >
              <View
                style={[
                  styles.furnitureDetail,
                  {
                    width: size * 0.2,
                    height: size * 0.05,
                    backgroundColor: primaryLight,
                  },
                ]}
              />
            </MotiView>
            <MotiView
              from={{
                translateY: -size * 0.5,
                opacity: 0,
              }}
              animate={{
                translateY: size * 0.5,
                opacity: [0, 0.8, 0],
              }}
              transition={{
                loop: true,
                duration: 1800,
                easing: Easing.inOut(Easing.ease),
              }}
              style={[
                styles.scanningBeam,
                {
                  width: size,
                  backgroundColor: primaryLight,
                },
              ]}
            />
            {[0, 1, 2, 3].map((index) => {
              const angle = (index * Math.PI) / 2;
              return (
                <MotiView
                  key={`dot-${index}`}
                  animate={{
                    opacity: [0.6, 1, 0.6],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    loop: true,
                    duration: 1500,
                    delay: index * 400,
                    easing: Easing.inOut(Easing.ease),
                  }}
                  style={[
                    styles.measurementDot,
                    {
                      width: size * 0.06,
                      height: size * 0.06,
                      borderRadius: size * 0.03,
                      backgroundColor: primaryLight,
                      transform: [
                        { translateX: Math.cos(angle) * (size * 0.4) },
                        { translateY: Math.sin(angle) * (size * 0.4) },
                      ],
                    },
                  ]}
                />
              );
            })}
          </MotiView>

          {showLogo && (
            <MotiView
              animate={{
                opacity: [0.85, 1, 0.85],
              }}
              transition={{
                loop: true,
                duration: 2000,
                easing: Easing.inOut(Easing.ease),
              }}
              style={[styles.logoContainer, { marginTop: size * 0.2 }]}
            >
              <Text style={[styles.logoText, { color: primaryColor }]}>
                DreamSpace
              </Text>
            </MotiView>
          )}
          <MotiView
            animate={{
              opacity: [0.8, 1, 0.8],
            }}
            transition={{
              loop: true,
              duration: 1500,
            }}
            style={styles.messageContainer}
          >
            <Text style={[styles.message, { color: textColor }]}>
              {message}
            </Text>
          </MotiView>
          <View style={styles.dotsContainer}>
            {[0, 1, 2].map((index) => (
              <MotiView
                key={`progress-${index}`}
                animate={{
                  opacity: [0.4, 1, 0.4],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  loop: true,
                  duration: 1200,
                  delay: index * 400,
                  easing: Easing.inOut(Easing.ease),
                }}
                style={[styles.progressDot, { backgroundColor: primaryColor }]}
              />
            ))}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  roomContainer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  floor: {
    position: "absolute",
    transform: [{ rotateX: "70deg" }],
    opacity: 0.7,
    borderRadius: 4,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  backWallLeft: {
    position: "absolute",
    transform: [
      { rotateY: "0deg" },
      { rotateX: "10deg" },
      { translateY: -35 },
      { translateX: -25 },
    ],
    borderTopLeftRadius: 4,
  },
  backWallRight: {
    position: "absolute",
    transform: [
      { rotateY: "0deg" },
      { rotateX: "10deg" },
      { translateY: -35 },
      { translateX: 25 },
    ],
    borderTopRightRadius: 4,
  },
  arGrid: {
    position: "absolute",
    borderWidth: 1,
    transform: [{ rotateX: "70deg" }],
  },
  scanningCone: {
    position: "absolute",
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    transform: [{ rotateX: "180deg" }, { translateY: -35 }],
  },
  furniture: {
    position: "absolute",
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotateX: "70deg" }, { translateY: 10 }],
  },
  furnitureDetail: {
    borderRadius: 2,
  },
  scanningBeam: {
    position: "absolute",
    height: 2,
    borderRadius: 1,
  },
  measurementDot: {
    position: "absolute",
  },
  logoContainer: {
    marginTop: 20,
  },
  logoText: {
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 1.2,
  },
  messageContainer: {
    marginTop: 10,
  },
  message: {
    fontSize: 16,
    textAlign: "center",
  },
  dotsContainer: {
    flexDirection: "row",
    marginTop: 16,
    gap: 8,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

export default DreamSpaceLoadingState;
