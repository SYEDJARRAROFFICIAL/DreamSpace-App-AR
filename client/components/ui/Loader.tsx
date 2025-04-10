// import React from "react";
// import { View } from "react-native";
// import { MotiView } from "moti";
// import { Easing } from "react-native-reanimated";
// import Colors from "@/constants/Colors";
// import { useTheme } from "@/context/ThemeContext";

// const DreamSpaceLoader = ({ size = 36 }: { size?: number }) => {
//   const { isDark } = useTheme();

//   // Using your exact color palette
//   const primaryColor = isDark ? "#7DDFA0" : "#50C878"; // primary-light in dark mode, primary in light mode
//   const secondaryColor = isDark ? Colors.dark.border : Colors.light.border;
//   const bgColor = isDark ? Colors.dark.background : Colors.light.background;

//   return (
//     <View
//       className="items-center justify-center"
//       style={{ width: size, height: size }}
//     >
//       {/* Outer ring - represents the brand identity */}
//       <MotiView
//         from={{ rotate: "0deg" }}
//         animate={{ rotate: "360deg" }}
//         transition={{
//           loop: true,
//           duration: 2000,
//           easing: Easing.linear,
//         }}
//         style={{
//           width: size,
//           height: size,
//           borderRadius: size / 2,
//           borderWidth: 2,
//           borderColor: secondaryColor,
//           borderTopColor: primaryColor,
//           borderRightColor: primaryColor,
//           justifyContent: "center",
//           alignItems: "center",
//         }}
//       />

//       {/* Inner circle - pulsing core */}
//       <MotiView
//         animate={{
//           scale: [0.8, 0.9, 0.8],
//           opacity: [0.7, 0.9, 0.7],
//         }}
//         transition={{
//           loop: true,
//           duration: 1500,
//           easing: Easing.inOut(Easing.ease),
//         }}
//         style={{
//           position: "absolute",
//           width: size * 0.6,
//           height: size * 0.6,
//           borderRadius: size * 0.3,
//           backgroundColor: bgColor,
//           justifyContent: "center",
//           alignItems: "center",
//           shadowColor: primaryColor,
//           shadowOffset: { width: 0, height: 0 },
//           shadowOpacity: 0.2,
//           shadowRadius: 8,
//           elevation: 2,
//         }}
//       >
//         {/* House/Room icon */}
//         <View
//           style={{
//             width: size * 0.3,
//             height: size * 0.3,
//           }}
//         >
//           {/* Roof */}
//           <View
//             style={{
//               width: 0,
//               height: 0,
//               backgroundColor: "transparent",
//               borderStyle: "solid",
//               borderLeftWidth: size * 0.15,
//               borderRightWidth: size * 0.15,
//               borderBottomWidth: size * 0.12,
//               borderLeftColor: "transparent",
//               borderRightColor: "transparent",
//               borderBottomColor: primaryColor,
//             }}
//           />

//           {/* House body */}
//           <MotiView
//             animate={{
//               borderColor: [primaryColor, secondaryColor, primaryColor],
//             }}
//             transition={{
//               loop: true,
//               duration: 2000,
//             }}
//             style={{
//               width: size * 0.22,
//               height: size * 0.18,
//               marginLeft: size * 0.04,
//               backgroundColor: "transparent",
//               borderWidth: 2,
//               borderColor: primaryColor,
//               borderTopWidth: 0,
//             }}
//           >
//             {/* Door */}
//             <View
//               style={{
//                 position: "absolute",
//                 bottom: 0,
//                 left: size * 0.07,
//                 width: size * 0.08,
//                 height: size * 0.1,
//                 backgroundColor: primaryColor,
//                 opacity: 0.8,
//               }}
//             />
//           </MotiView>
//         </View>
//       </MotiView>

//       {/* AR scanning line - subtle horizontal movement */}
//       <MotiView
//         animate={{
//           translateY: [size * 0.15, -size * 0.15, size * 0.15],
//         }}
//         transition={{
//           loop: true,
//           duration: 2000,
//           easing: Easing.inOut(Easing.ease),
//         }}
//         style={{
//           position: "absolute",
//           width: size * 0.7,
//           height: 1,
//           backgroundColor: primaryColor,
//           opacity: 0.7,
//         }}
//       />
//     </View>
//   );
// };

// export default DreamSpaceLoader;

import React from "react";
import { View } from "react-native";
import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import Colors from "@/constants/Colors";
import { useTheme } from "@/context/ThemeContext";

const DreamSpaceLoader = ({
  size = 40,
  color,
}: {
  size?: number;
  color?: string;
}) => {
  const { isDark } = useTheme();

  // Use provided color or default to appropriate theme color
  const primaryColor = color || (isDark ? "#7DDFA0" : "#50C878");
  const bgColor = isDark ? Colors.dark.background : Colors.light.background;
  const accentColor = "#FFFFFF";

  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main circular container */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
          backgroundColor: `${primaryColor}20`,
        }}
      >
        {/* Rotating grid pattern representing the AR grid */}
        <MotiView
          from={{ rotate: "0deg" }}
          animate={{ rotate: "360deg" }}
          transition={{
            loop: true,
            duration: 10000,
            easing: Easing.linear,
          }}
          style={{
            position: "absolute",
            width: size * 1.4,
            height: size * 1.4,
            borderWidth: 0.5,
            borderColor: `${primaryColor}40`,
          }}
        >
          {/* Horizontal grid lines */}
          {Array.from({ length: 5 }).map((_, i) => (
            <View
              key={`h-${i}`}
              style={{
                position: "absolute",
                width: "100%",
                height: 0.5,
                backgroundColor: `${primaryColor}40`,
                top: (i + 1) * ((size * 1.4) / 6),
              }}
            />
          ))}

          {/* Vertical grid lines */}
          {Array.from({ length: 5 }).map((_, i) => (
            <View
              key={`v-${i}`}
              style={{
                position: "absolute",
                width: 0.5,
                height: "100%",
                backgroundColor: `${primaryColor}40`,
                left: (i + 1) * ((size * 1.4) / 6),
              }}
            />
          ))}
        </MotiView>

        {/* Room transformation effect */}
        <MotiView
          animate={{
            scale: [0.7, 0.9, 0.7],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            loop: true,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
          }}
          style={{
            width: size * 0.65,
            height: size * 0.65,
            borderRadius: 4,
            backgroundColor: primaryColor,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Furniture appearing and transforming */}
          <MotiView
            animate={{
              translateY: [size * 0.05, 0, size * 0.05],
              scale: [0.8, 1, 0.8],
            }}
            transition={{
              loop: true,
              duration: 1500,
              easing: Easing.inOut(Easing.ease),
            }}
            style={{
              width: size * 0.3,
              height: size * 0.23,
              borderRadius: 2,
              backgroundColor: accentColor,
            }}
          />

          {/* Window detail */}
          <View
            style={{
              position: "absolute",
              top: size * 0.1,
              right: size * 0.1,
              width: size * 0.15,
              height: size * 0.15,
              borderWidth: 1,
              borderColor: accentColor,
              opacity: 0.8,
            }}
          />
        </MotiView>

        {/* AR scanning beam */}
        <MotiView
          from={{ translateY: -size / 2, opacity: 0 }}
          animate={{ translateY: size / 2, opacity: [0, 1, 0] }}
          transition={{
            loop: true,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
          }}
          style={{
            position: "absolute",
            width: size,
            height: 1,
            backgroundColor: accentColor,
            opacity: 0.9,
          }}
        />
      </View>

      {/* Circling dots - representing the AR measuring points */}
      {[0, 90, 180, 270].map((angle, index) => (
        <MotiView
          key={`dot-${index}`}
          from={{
            rotate: `${angle}deg`,
            translateX: size / 2 - size * 0.08,
          }}
          animate={{
            rotate: `${angle + 360}deg`,
          }}
          transition={{
            loop: true,
            duration: 2000,
            delay: index * 200,
            easing: Easing.inOut(Easing.ease),
          }}
          style={{
            position: "absolute",
            width: size * 0.08,
            height: size * 0.08,
            borderRadius: size * 0.04,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: size * 0.04,
              height: size * 0.04,
              borderRadius: size * 0.02,
              backgroundColor: primaryColor,
              opacity: 0.9,
            }}
          />
        </MotiView>
      ))}
    </View>
  );
};

export default DreamSpaceLoader;
