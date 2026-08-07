"use client";

import { useEffect } from "react";
import { isNativeApp } from "@/lib/capacitor";

export default function CapacitorInit() {
  useEffect(() => {
    if (!isNativeApp()) {
      return;
    }

    const initNative = async () => {
      try {
        const { StatusBar, Style } = await import("@capacitor/status-bar");
        const { SplashScreen } = await import("@capacitor/splash-screen");
        const { App } = await import("@capacitor/app");

        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: "#080810" });
        await SplashScreen.hide();

        App.addListener("backButton", ({ canGoBack }) => {
          if (canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
      } catch (error) {
        console.error("Capacitor init failed:", error);
      }
    };

    initNative();
  }, []);

  return null;
}
