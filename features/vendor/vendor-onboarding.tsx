import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Chip, HelperText, Text, TextInput } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useVendorOnboardMutation } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

export const VendorOnboarding = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );

  const [companyName, setCompanyName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [address, setAddress] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const [serviceRegions, setServiceRegions] = useState<string[]>([]);
  const [serviceCategories, setServiceCategories] = useState<string[]>([]);

  const [onboard, { isLoading }] = useVendorOnboardMutation();

  const handleSubmit = async () => {
    if (!companyName || !contactName || !contactPhone || !organisationId) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      Alert.alert(
        "Onboarding Complete",
        "Your vendor company is being set up. You'll be notified when approved.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      Alert.alert("Error", "Failed to submit onboarding request");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Vendor Company Setup
      </Text>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Company Information
          </Text>
          <TextInput
            label="Company Name *"
            value={companyName}
            onChangeText={setCompanyName}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Registration Number"
            value={registrationNumber}
            onChangeText={setRegistrationNumber}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="GST Number"
            value={gstNumber}
            onChangeText={setGstNumber}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Address"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Contact Information
          </Text>
          <TextInput
            label="Contact Name *"
            value={contactName}
            onChangeText={setContactName}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Contact Phone *"
            value={contactPhone}
            onChangeText={setContactPhone}
            mode="outlined"
            keyboardType="phone-pad"
            style={styles.input}
          />
          <TextInput
            label="Contact Email"
            value={contactEmail}
            onChangeText={setContactEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Bank Details
          </Text>
          <TextInput
            label="Account Number"
            value={bankAccount}
            onChangeText={setBankAccount}
            mode="outlined"
            style={styles.input}
            secureTextEntry
          />
          <TextInput
            label="IFSC Code"
            value={bankIfsc}
            onChangeText={setBankIfsc}
            mode="outlined"
            style={styles.input}
            autoCapitalize="characters"
          />
          <TextInput
            label="Bank Name"
            value={bankName}
            onChangeText={setBankName}
            mode="outlined"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Service Configuration
          </Text>
          <View style={styles.chipContainer}>
            <Text variant="bodyMedium" style={styles.chipLabel}>
              Service Regions:
            </Text>
            <View style={styles.chipRow}>
              {["Indore", "Bhopal", "Pune", "Mumbai", "Delhi"].map((region) => (
                <Chip
                  key={region}
                  selected={serviceRegions.includes(region)}
                  onPress={() => {
                    setServiceRegions((prev) =>
                      prev.includes(region)
                        ? prev.filter((r) => r !== region)
                        : [...prev, region]
                    );
                  }}
                  style={styles.chip}
                >
                  {region}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.chipContainer}>
            <Text variant="bodyMedium" style={styles.chipLabel}>
              Service Categories:
            </Text>
            <View style={styles.chipRow}>
              {[
                "desktop_support",
                "network_support",
                "wifi_installation",
                "cctv_installation",
                "printer_support",
                "server_installation",
              ].map((category) => (
                <Chip
                  key={category}
                  selected={serviceCategories.includes(category)}
                  onPress={() => {
                    setServiceCategories((prev) =>
                      prev.includes(category)
                        ? prev.filter((c) => c !== category)
                        : [...prev, category]
                    );
                  }}
                  style={styles.chip}
                >
                  {category.replaceAll("_", " ")}
                </Chip>
              ))}
            </View>
          </View>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        loading={isLoading}
        disabled={!companyName || !contactName || !contactPhone}
        onPress={handleSubmit}
        style={styles.button}
      >
        Complete Onboarding
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 16, paddingBottom: 40 },
  title: { color: "#101828", fontWeight: "700", marginBottom: 16 },
  card: { marginBottom: 16 },
  cardTitle: { fontWeight: "600", color: "#101828", marginBottom: 12 },
  input: { backgroundColor: "#fff", marginBottom: 12 },
  button: { marginTop: 8 },
  chipContainer: { marginBottom: 16 },
  chipLabel: { color: "#667085", marginBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { marginBottom: 8 },
});