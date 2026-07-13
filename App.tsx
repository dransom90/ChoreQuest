import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import * as Linking from "expo-linking";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import RootNavigator from "./src/navigation/RootNavigator";
import { supabase } from "./src/lib/supabase";

// Completes sign-in when the app is opened via the email confirmation link
// (chorequest://auth/callback?code=...). Handles both "app was already
// closed, link launched it" and "app was in the background" cases.
function useAuthDeepLinks() {
  useEffect(() => {
    async function handleUrl(url: string | null) {
      if (!url) return;
      const { queryParams } = Linking.parse(url);
      const code = queryParams?.code;
      if (typeof code === "string") {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) console.warn("Email confirmation failed:", error.message);
      }
    }

    // App was launched cold by tapping the link.
    Linking.getInitialURL().then(handleUrl);

    // App was already running (foreground/background) when the link was tapped.
    const subscription = Linking.addEventListener("url", ({ url }) =>
      handleUrl(url),
    );
    return () => subscription.remove();
  }, []);
}

export default function App() {
  useAuthDeepLinks();

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
