import React from "react";

import { Stack } from "expo-router";

export default function VendorTicketsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: "Ticket Detail", presentation: "card" }} />
    </Stack>
  );
}