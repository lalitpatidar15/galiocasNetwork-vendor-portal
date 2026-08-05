import React, { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useInviteEngineerMutation } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

export const InviteTechnician = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const [invite, { isLoading, error }] = useInviteEngineerMutation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const submit = async () => {
    if (!name || !phone || !organisationId) return;
    await invite({
      vendorId: organisationId,
      name,
      phone,
      email: email || undefined,
    }).unwrap();
    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Invite Technician
      </Text>
      <TextInput
        label="Full name"
        value={name}
        onChangeText={setName}
        mode="outlined"
        style={styles.input}
      />
      <TextInput
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        mode="outlined"
        keyboardType="phone-pad"
        style={styles.input}
      />
      <TextInput
        label="Email (optional)"
        value={email}
        onChangeText={setEmail}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      {error && (
        <HelperText type="error">
          {"message" in error ? error.message : "Failed to invite technician"}
        </HelperText>
      )}
      <Button
        mode="contained"
        loading={isLoading}
        disabled={!name || !phone || isLoading}
        onPress={submit}
        style={styles.button}
      >
        Send Invitation
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  title: { color: "#101828", fontWeight: "700", marginBottom: 8 },
  input: { backgroundColor: "#fff" },
  button: { marginTop: 8 },
});
