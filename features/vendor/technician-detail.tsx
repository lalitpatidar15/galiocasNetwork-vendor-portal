import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Avatar, Card, Chip, Divider, Text } from "react-native-paper";
import { useLocalSearchParams } from "expo-router";

import { useEngineerDetailQuery } from "@/lib/galiocas-network-api";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";

export const TechnicianDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error } = useEngineerDetailQuery(id ?? "");

  if (isLoading) return <LoadingStateScreen />;
  if (error || !data?.data) return <ErrorStateScreen message="Technician not found" />;

  const engineer = data.data;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar.Text size={80} label={engineer.name?.charAt(0) ?? "?"} style={styles.avatar} />
        <Text variant="headlineSmall" style={styles.name}>
          {engineer.name}
        </Text>
        <Text variant="bodyMedium" style={styles.meta}>
          {engineer.phone ?? "No phone"} · {engineer.email ?? "No email"}
        </Text>
      </View>

      <View style={styles.statusRow}>
        <Chip style={[styles.statusChip, engineer.status === "available" ? styles.availableChip : styles.busyChip]}>
          {engineer.status?.toUpperCase()}
        </Chip>
        <Chip style={[styles.kycChip, engineer.kycStatus === "verified" ? styles.verifiedChip : styles.pendingChip]}>
          KYC: {engineer.kycStatus}
        </Chip>
        {engineer.bankVerified && <Chip style={styles.verifiedChip}>Bank Verified</Chip>}
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Performance
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text variant="headlineMedium" style={styles.statValue}>
                {engineer.completedJobs ?? 0}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Jobs Done
              </Text>
            </View>
            <View style={styles.stat}>
              <Text variant="headlineMedium" style={[styles.statValue, { color: "#F59E0B" }]}>
                {engineer.rating?.toFixed(1) ?? "N/A"}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Rating
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Skills
          </Text>
          <View style={styles.chipWrap}>
            {engineer.skills?.map((skill, i) => (
              <Chip key={i} style={styles.skillChip}>
                {skill}
              </Chip>
            ))}
            {(!engineer.skills || engineer.skills.length === 0) && (
              <Text variant="bodySmall" style={styles.emptyText}>
                No skills added
              </Text>
            )}
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Tools
          </Text>
          <View style={styles.chipWrap}>
            {engineer.tools?.map((tool, i) => (
              <Chip key={i} style={styles.toolChip}>
                {tool}
              </Chip>
            ))}
            {(!engineer.tools || engineer.tools.length === 0) && (
              <Text variant="bodySmall" style={styles.emptyText}>
                No tools added
              </Text>
            )}
          </View>
        </Card.Content>
      </Card>

      {engineer.serviceAreas && engineer.serviceAreas.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Service Areas
            </Text>
            <View style={styles.chipWrap}>
              {engineer.serviceAreas.map((area, i) => (
                <Chip key={i} style={styles.areaChip}>
                  {area}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 16, paddingBottom: 40 },
  header: { alignItems: "center", marginBottom: 16 },
  avatar: { backgroundColor: "#EEF2FF", marginBottom: 12 },
  name: { fontWeight: "700", color: "#101828" },
  meta: { color: "#667085", marginTop: 4 },
  statusRow: { flexDirection: "row", gap: 8, justifyContent: "center", marginBottom: 16 },
  statusChip: { height: 32 },
  availableChip: { backgroundColor: "#DCFCE7" },
  busyChip: { backgroundColor: "#FEF3C7" },
  kycChip: { height: 32 },
  verifiedChip: { backgroundColor: "#DCFCE7" },
  pendingChip: { backgroundColor: "#FEF3C7" },
  card: { marginBottom: 12 },
  sectionTitle: { fontWeight: "600", color: "#101828", marginBottom: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-around" },
  stat: { alignItems: "center" },
  statValue: { fontWeight: "700", color: "#101828" },
  statLabel: { color: "#667085", marginTop: 4 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: { backgroundColor: "#EEF2FF" },
  toolChip: { backgroundColor: "#FEF3C7" },
  areaChip: { backgroundColor: "#DCFCE7" },
  emptyText: { color: "#9CA3AF" },
});
