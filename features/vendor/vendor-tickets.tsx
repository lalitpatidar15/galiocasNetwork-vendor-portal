import React, { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Card, Chip, Searchbar, Text } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useVendorTicketsQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";
import { EmptyStateScreen } from "../../components/screens/empty-state-screen";

const STATUS_COLORS: Record<string, string> = {
  open: "#3B82F6",
  assigned: "#8B5CF6",
  accepted: "#10B981",
  work_in_progress: "#F59E0B",
  work_completed: "#22C55E",
  escalated: "#EF4444",
};

export const VendorTickets = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data, isLoading, error } = useVendorTicketsQuery(
    { vendorId: organisationId ?? "" },
    { skip: !organisationId },
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  if (isLoading) return <LoadingStateScreen />;
  if (error) return <ErrorStateScreen message="Failed to load tickets" />;

  const tickets = data?.data ?? [];
  let filtered = search
    ? tickets.filter(
        (t) =>
          t.title?.toLowerCase().includes(search.toLowerCase()) ||
          t.number?.toLowerCase().includes(search.toLowerCase()),
      )
    : tickets;

  if (statusFilter) {
    filtered = filtered.filter((t) => t.status === statusFilter);
  }

  const statuses = ["open", "assigned", "accepted", "work_in_progress", "work_completed", "escalated"];

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search tickets"
        onChangeText={setSearch}
        value={search}
        style={styles.search}
      />
      <FlatList
        horizontal
        data={statuses}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <Chip
            selected={statusFilter === item}
            onPress={() => setStatusFilter(statusFilter === item ? null : item)}
            style={styles.filterChip}
          >
            {item.replace(/_/g, " ")}
          </Chip>
        )}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyStateScreen message="No tickets found" />}
        renderItem={({ item }) => (
          <Card
            style={styles.card}
            onPress={() => router.push(`/vendor-tickets/${item._id}`)}
          >
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text variant="bodySmall" style={styles.ticketNumber}>
                  {item.number}
                </Text>
                <Chip
                  compact
                  style={[
                    styles.statusChip,
                    { backgroundColor: STATUS_COLORS[item.status] ?? "#E5E7EB" },
                  ]}
                  textStyle={{ color: "#fff", fontSize: 11 }}
                >
                  {item.status?.replace(/_/g, " ")}
                </Chip>
              </View>
              <Text variant="bodyMedium" style={styles.ticketTitle}>
                {item.title}
              </Text>
              <Text variant="bodySmall" style={styles.ticketMeta}>
                {item.siteId?.name ?? "No site"} · {item.serviceType?.replace(/_/g, " ")}
              </Text>
              {item.assignedEngineerId && (
                <Text variant="bodySmall" style={styles.engineerText}>
                  Assigned: {item.assignedEngineerId.name}
                </Text>
              )}
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  search: { margin: 16, marginBottom: 8 },
  filterRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  filterChip: { marginRight: 8 },
  list: { padding: 16, paddingTop: 0 },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ticketNumber: { color: "#667085", fontWeight: "600" },
  statusChip: { height: 26 },
  ticketTitle: { fontWeight: "600", color: "#101828", marginTop: 8 },
  ticketMeta: { color: "#667085", marginTop: 4 },
  engineerText: { color: "#6366F1", marginTop: 4, fontWeight: "500" },
});
