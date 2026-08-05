import React from "react";

import { Stack } from "expo-router";

export default function TechniciansLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: "Technician Detail", presentation: "card" }} />
      <Stack.Screen name="invite" options={{ title: "Invite Technician", presentation: "card" }} />
    </Stack>
  );
}
