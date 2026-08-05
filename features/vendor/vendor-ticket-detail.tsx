import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Chip, Divider, Menu, Text } from "react-native-paper";
import { useLocalSearchParams, router } from "expo-router";
import { useSelector } from "react-redux";

import {
  useTicketQuery,
  useAssignEngineerMutation,
  useVendorEngineersQuery,
} from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";

const STATUS_COLORS: Record<string, string> = {
  open: "#3B82F6",
  assigned: "#8B5CF6",
  accepted: "#10B981",
  work_in_progress: "#F59E0B",
  work_completed: "#22C55E",
  escalated: "#EF4444",
};

export const VendorTicketDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data, isLoading, error } = useTicketQuery(id ?? "");
  const { data: engineersData } = useVendorEngineersQuery(organisationId ?? "", { skip: !organisationId });
  const [assignEngineer, { isLoading: assigning }] = useAssignEngineerMutation();
  const [showEngineerMenu, setShowEngineerMenu] = useState(false);

  if (isLoading) return <LoadingStateScreen />;
  if (error || !data?.data) return <ErrorStateScreen message="Ticket not found" />;

  const ticket = data.data;
  const engineers = engineersData?.data ?? [];
  const availableEngineers = engineers.filter((e) => e.status === "available");

  const handleAssign = async (engineerId: string) => {
    try {
      await assignEngineer({ ticketId: ticket._id, engineerId }).unwrap();
      setShowEngineerMenu(false);
      Alert.alert("Success", "Engineer assigned successfully");
    } catch {
      Alert.alert("Error", "Failed to assign engineer");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="bodySmall" style={styles.ticketNumber}>
          {ticket.number}
        </Text>
        <Chip
          style={[styles.statusChip, { backgroundColor: STATUS_COLORS[ticket.status] ?? "#E5E7EB" }]}
          textStyle={{ color: "#fff" }}
        >
          {ticket.status?.replace(/_/g, " ")}
        </Chip>
      </View>

      <Text variant="headlineSmall" style={styles.title}>
        {ticket.title}
      </Text>

      {ticket.description && (
        <Text variant="bodyMedium" style={styles.description}>
          {ticket.description}
        </Text>
      )}

      <Card style={styles.card}>
        <Card.Content>
          <InfoRow label="Service Type" value={ticket.serviceType?.replace(/_/g, " ")} />
          <InfoRow label="Priority" value={ticket.priority} />
          <InfoRow label="Site" value={ticket.siteId?.name ?? "Not assigned"} />
          <InfoRow label="Project" value={ticket.projectId?.name ?? "None"} />
          {ticket.scheduledAt && (
            <InfoRow label="Scheduled" value={new Date(ticket.scheduledAt).toLocaleString("en-IN")} />
          )}
        </Card.Content>
      </Card>

      {ticket.assignedEngineerId ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Assigned Engineer
            </Text>
            <View style={styles.engineerRow}>
              <Text variant="bodyLarge" style={styles.engineerName}>
                {ticket.assignedEngineerId.name}
              </Text>
              <Text variant="bodySmall" style={styles.engineerPhone}>
                {ticket.assignedEngineerId.phone}
              </Text>
            </View>
          </Card.Content>
        </Card>
      ) : (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Assign Engineer
            </Text>
            <Menu
              visible={showEngineerMenu}
              onDismiss={() => setShowEngineerMenu(false)}
              anchor={
                <Button
                  mode="outlined"
                  onPress={() => setShowEngineerMenu(true)}
                  disabled={availableEngineers.length === 0}
                >
                  {availableEngineers.length === 0
                    ? "No engineers available"
                    : "Select engineer"}
                </Button>
              }
            >
              {availableEngineers.map((eng) => (
                <Menu.Item
                  key={eng._id}
                  onPress={() => handleAssign(eng._id)}
                  title={`${eng.name} (${eng.completedJobs ?? 0} jobs)`}
                />
              ))}
            </Menu>
          </Card.Content>
        </Card>
      )}

      {ticket.scopeOfWork && ticket.scopeOfWork.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Scope of Work
            </Text>
            {ticket.scopeOfWork.map((item, i) => (
              <Text key={i} variant="bodyMedium" style={styles.scopeItem}>
                {i + 1}. {item}
              </Text>
            ))}
          </Card.Content>
        </Card>
      )}

      {ticket.statusHistory && ticket.statusHistory.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Status History
            </Text>
            {ticket.statusHistory.map((entry, i) => (
              <View key={i} style={styles.historyRow}>
                <Text variant="bodySmall" style={styles.historyStatus}>
                  {entry.status?.replace(/_/g, " ")}
                </Text>
                <Text variant="bodySmall" style={styles.historyDate}>
                  {new Date(entry.changedAt).toLocaleString("en-IN")}
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <View style={styles.infoRow}>
    <Text variant="bodySmall" style={styles.infoLabel}>
      {label}
    </Text>
    <Text variant="bodyMedium" style={styles.infoValue}>
      {value ?? "—"}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ticketNumber: { color: "#667085", fontWeight: "600" },
  statusChip: { height: 30 },
  title: { fontWeight: "700", color: "#101828", marginTop: 8, marginBottom: 4 },
  description: { color: "#344054", marginBottom: 16 },
  card: { marginBottom: 12 },
  sectionTitle: { fontWeight: "600", color: "#101828", marginBottom: 12 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  infoLabel: { color: "#667085" },
  infoValue: { color: "#101828", fontWeight: "500", textTransform: "capitalize" },
  engineerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  engineerName: { fontWeight: "600", color: "#101828" },
  engineerPhone: { color: "#667085" },
  scopeItem: { color: "#344054", marginBottom: 4 },
  historyRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  historyStatus: { color: "#344054", textTransform: "capitalize" },
  historyDate: { color: "#667085" },
});
