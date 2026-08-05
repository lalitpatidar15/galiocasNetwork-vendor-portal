import React from "react";
import { Icon } from "react-native-paper";

import { Redirect, Tabs } from "expo-router";

import { HapticTab } from "@/components/ui";
import { useAuthToken } from "@/lib/auth/token";
import { useAppTheme } from "@/lib/react-native-paper";

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const { token } = useAuthToken();

  if (!token) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.outline,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.outlineVariant,
        },
        tabBarButton: HapticTab,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarLabel: "Overview",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "view-dashboard" : "view-dashboard-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="vendor-tickets"
        options={{
          tabBarLabel: "Tickets",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "ticket-confirmation" : "ticket-confirmation-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="technicians"
        options={{
          tabBarLabel: "Team",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "account-group" : "account-group-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          tabBarLabel: "Finance",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "wallet" : "wallet-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="performance"
        options={{
          tabBarLabel: "Performance",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "chart-line" : "chart-line-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="onboarding"
        options={{
          tabBarLabel: "Setup",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "cog" : "cog-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: "Profile",
          tabBarIcon: ({ color, focused, size }) => (
            <Icon source={focused ? "account" : "account-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen name="tickets" options={{ href: null }} />
      <Tabs.Screen name="sites" options={{ href: null }} />
      <Tabs.Screen name="projects" options={{ href: null }} />
      <Tabs.Screen name="chat" options={{ href: null }} />
      <Tabs.Screen name="index" options={{ href: null }} />
    </Tabs>
  );
}
