import { Stack } from "expo-router";
import React from 'react';

// The layout component must be the default export from the file.
export default function RootLayout() {
  return (
    <Stack>
      {/* This screen references the entire (tabs) directory, which has its own layout. */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* This screen references a file named `modal.tsx` in the root `app/` directory. */}
    
    </Stack>
  );
}