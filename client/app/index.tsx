import React, { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { Redirect } from "expo-router";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});
export default function Index() {
  return <Redirect href="/splash" />;
}
