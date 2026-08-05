import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Chip, HelperText, Text, TextInput } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useVendorOnboardMutation, useVendorProfileQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

export const VendorOnboarding = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId
  );
  const { data: profileData } = useVendorProfileQuery(organisationId ?? "", { skip: !organisationId });
  const [onboard, { isLoading }] = useVendorOnboardMutation();

  const vendor = profileData?.data?.vendor;
  const isOnboarded = vendor?.status === "active" || vendor?.onboardingStatus === "approved";

  const [formData, setFormData] = useState({
    organisationName: "",
    vendorName: "",
    registrationNumber: "",
    gstNumber: "",
    panNumber: "",
    cinNumber: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    address: "",
    serviceRegions: [] as string[],
    serviceCategories: [] as string[],
    bankAccountNumber: "",
    bankIfsc: "",
    bankName: "",
  });

  const handleSubmit = async () => {
    if (!formData.organisationName || !formData.vendorName || !formData.contactName ||
        !formData.contactPhone || !formData.contactEmail || !formData.address ||
        !formData.bankAccountNumber || !formData.bankIfsc || !formData.bankName ||
        formData.serviceRegions.length === 0 || formData.serviceCategories.length === 0) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      await onboard(formData).unwrap();
      Alert.alert("Success", "Vendor onboarding initiated", [{ text: "OK", onPress: () => router.back() }]);
    } catch (error) {
      Alert.alert("Error", "Failed to submit onboarding request");
    }
  };

  if (isOnboarded) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card style={styles.completeCard}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.completeTitle}>
              ✓ Onboarding Complete
            </Text>
            <Text variant="bodyMedium" style={styles.completeText}>
              Your vendor account is active. You can manage your team, tickets, and finances from the other tabs.
            </Text>
            <View style={styles.vendorInfo}>
              <Text variant="bodyMedium" style={styles.infoLabel}>Vendor Name</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{vendor?.name || "—"}</Text>
              <Text variant="bodyMedium" style={styles.infoLabel}>Status</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{vendor?.status || "—"}</Text>
              <Text variant="bodyMedium" style={styles.infoLabel}>Contact</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{vendor?.contactName || "—"}</Text>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Vendor Onboarding
      </Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Complete your vendor company setup to start managing your team and tickets.
      </Text>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Company Information
          </Text>
          <TextInput
            label="Organisation Name *"
            value={formData.organisationName}
            onChangeText={(val) => setFormData({ ...formData, organisationName: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Vendor Name *"
            value={formData.vendorName}
            onChangeText={(val) => setFormData({ ...formData, vendorName: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Registration Number"
            value={formData.registrationNumber}
            onChangeText={(val) => setFormData({ ...formData, registrationNumber: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="GST Number"
            value={formData.gstNumber}
            onChangeText={(val) => setFormData({ ...formData, gstNumber: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="PAN Number"
            value={formData.panNumber}
            onChangeText={(val) => setFormData({ ...formData, panNumber: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="CIN Number"
            value={formData.cinNumber}
            onChangeText={(val) => setFormData({ ...formData, cinNumber: val })}
            mode="outlined"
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
            value={formData.contactName}
            onChangeText={(val) => setFormData({ ...formData, contactName: val })}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Contact Phone *"
            value={formData.contactPhone}
            onChangeText={(val) => setFormData({ ...formData, contactPhone: val })}
            mode="outlined"
            keyboardType="phone-pad"
            style={styles.input}
          />
          <TextInput
            label="Contact Email *"
            value={formData.contactEmail}
            onChangeText={(val) => setFormData({ ...formData, contactEmail: val })}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            label="Address *"
            value={formData.address}
            onChangeText={(val) => setFormData({ ...formData, address: val })}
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
            Service Configuration
          </Text>
          <View style={styles.chipContainer}>
            <Text variant="bodyMedium" style={styles.chipLabel}>
              Service Regions:
            </Text>
            <View style={styles.chipRow}>
              {["Indore", "Bhopal", "Pune", "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"].map((region) => (
                <Chip
                  key={region}
                  selected={formData.serviceRegions.includes(region)}
                  onPress={() => {
                    setFormData((prev) => ({
                      ...prev,
                      serviceRegions: prev.serviceRegions.includes(region)
                        ? prev.serviceRegions.filter((r) => r !== region)
                        : [...prev.serviceRegions, region]
                    }));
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
                "laptop_support",
                "printer_support",
                "network_support",
                "router_installation",
                "switch_installation",
                "firewall_installation",
                "wifi_installation",
                "cctv_installation",
                "pos_installation",
                "server_installation",
                "device_deployment",
                "preventive_maintenance",
                "site_survey",
                "remote_support",
              ].map((category) => (
                <Chip
                  key={category}
                  selected={formData.serviceCategories.includes(category)}
                  onPress={() => {
                    setFormData((prev) => ({
                      ...prev,
                      serviceCategories: prev.serviceCategories.includes(category)
                        ? prev.serviceCategories.filter((c) => c !== category)
                        : [...prev.serviceCategories, category]
                    }));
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

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Bank Details
          </Text>
          <TextInput
            label="Account Number *"
            value={formData.bankAccountNumber}
            onChangeText={(val) => setFormData({ ...formData, bankAccountNumber: val })}
            mode="outlined"
            style={styles.input}
            secureTextEntry
          />
          <TextInput
            label="IFSC Code *"
            value={formData.bankIfsc}
            onChangeText={(val) => setFormData({ ...formData, bankIfsc: val })}
            mode="outlined"
            style={styles.input}
            autoCapitalize="characters"
          />
          <TextInput
            label="Bank Name *"
            value={formData.bankName}
            onChangeText={(val) => setFormData({ ...formData, bankName: val })}
            mode="outlined"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        loading={isLoading}
        disabled={isLoading}
        onPress={handleSubmit}
        style={styles.button}
      >
        Submit Onboarding Request
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 16, paddingBottom: 40 },
  title: { color: "#101828", fontWeight: "700", marginBottom: 4 },
  subtitle: { color: "#667085", marginBottom: 16 },
  completeCard: { backgroundColor: "#EEF2FF" },
  completeTitle: { color: "#4F46E5", marginBottom: 8 },
  completeText: { color: "#4F46E5", marginBottom: 16 },
  vendorInfo: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 16 },
  infoLabel: { color: "#667085", width: 100 },
  infoValue: { fontWeight: "600", color: "#101828", flex: 1 },
  card: { marginBottom: 16 },
  cardTitle: { fontWeight: "600", color: "#101828", marginBottom: 12 },
  input: { backgroundColor: "#fff", marginBottom: 12 },
  button: { marginTop: 8 },
  chipContainer: { marginBottom: 16 },
  chipLabel: { color: "#667085", marginBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { marginBottom: 8 },
});