import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Card, Text } from "react-native-paper";
import { useSelector } from "react-redux";

import { useVendorDashboardQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";

export const VendorDashboard = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data, isLoading, error } = useVendorDashboardQuery(organisationId ?? "", { skip: !organisationId });

  if (isLoading) return <LoadingStateScreen />;
  if (error) return <ErrorStateScreen message="Failed to load dashboard" />;

  const dashboard = data?.data;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Vendor Overview
      </Text>

      <View style={styles.statsGrid}>
        <StatCard title="Engineers" value={dashboard?.totalEngineers ?? 0} icon="account-group" color="#6366F1" />
        <StatCard title="Available" value={dashboard?.availableEngineers ?? 0} icon="account-check" color="#22C55E" />
        <StatCard title="Active Tickets" value={dashboard?.activeTickets ?? 0} icon="ticket" color="#F59E0B" />
        <StatCard title="Completed" value={dashboard?.completedTickets ?? 0} icon="check-circle" color="#10B981" />
      </View>

      <Card style={styles.earningsCard}>
        <Card.Content>
          <Text variant="labelLarge" style={styles.earningsLabel}>
            Total Earnings
          </Text>
          <Text variant="headlineMedium" style={styles.earningsValue}>
            ₹{(dashboard?.totalEarnings ?? 0).toLocaleString("en-IN")}
          </Text>
          <Text variant="bodySmall" style={styles.pendingText}>
            ₹{(dashboard?.pendingPayouts ?? 0).toLocaleString("en-IN")} pending
          </Text>
        </Card.Content>
      </Card>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        Ticket Status Breakdown
      </Text>
      {dashboard?.ticketStatuses?.map((status) => (
        <Card key={status._id} style={styles.statusCard}>
          <Card.Content style={styles.statusRow}>
            <Text variant="bodyMedium" style={styles.statusText}>
              {status._id?.replace(/_/g, " ").toUpperCase() ?? "Unknown"}
            </Text>
            <Text variant="titleMedium" style={styles.statusCount}>
              {status.count}
            </Text>
          </Card.Content>
        </Card>
      ))}

      {dashboard?.recentTickets && dashboard.recentTickets.length > 0 && (
        <>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Recent Tickets
          </Text>
          {dashboard.recentTickets.map((ticket) => (
            <Card key={ticket._id} style={styles.ticketCard}>
              <Card.Content>
                <Text variant="bodyMedium" style={styles.ticketTitle}>
                  {ticket.title}
                </Text>
                <Text variant="bodySmall" style={styles.ticketMeta}>
                  {ticket.number} · {ticket.status?.replace(/_/g, " ")}
                </Text>
              </Card.Content>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
};

const StatCard = ({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
}) => (
  <Card style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
    <Card.Content>
      <Text variant="labelSmall" style={styles.statLabel}>
        {title}
      </Text>
      <Text variant="headlineSmall" style={[styles.statValue, { color }]}>
        {value}
      </Text>
    </Card.Content>
  </Card>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  content: { padding: 16, paddingBottom: 40 },
  title: { color: "#101828", fontWeight: "700", marginBottom: 16 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  statCard: { flex: 1, minWidth: "45%" },
  statLabel: { color: "#667085", marginBottom: 4 },
  statValue: { fontWeight: "700" },
  earningsCard: { marginBottom: 16, backgroundColor: "#EEF2FF" },
  earningsLabel: { color: "#4F46E5" },
  earningsValue: { color: "#4F46E5", fontWeight: "700", marginVertical: 4 },
  pendingText: { color: "#667085" },
  sectionTitle: { color: "#101828", fontWeight: "600", marginTop: 8, marginBottom: 12 },
  statusCard: { marginBottom: 8 },
  statusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusText: { color: "#344054", textTransform: "capitalize" },
  statusCount: { fontWeight: "700", color: "#101828" },
  ticketCard: { marginBottom: 8 },
  ticketTitle: { fontWeight: "600", color: "#101828" },
  ticketMeta: { color: "#667085", marginTop: 4 },
});
