import React, { useState } from "react";
import { Alert, FlatList, ScrollView, StyleSheet, View } from "react-native";
import { Avatar, Button, Card, Chip, Divider, FAB, Searchbar, Text } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useVendorTicketsQuery, useAssignEngineerMutation, useVendorEngineersQuery } from "@/lib/galiocas-network-api";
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
  rejected: "#9CA3AF",
  cancelled: "#9CA3AF",
  disputed: "#EF4444",
};

export const VendorTicketManagement = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data: ticketsData, isLoading: ticketsLoading, error: ticketsError } = useVendorTicketsQuery(
    { vendorId: organisationId ?? "" },
    { skip: !organisationId },
  );
  const { data: engineersData } = useVendorEngineersQuery(organisationId ?? "", { skip: !organisationId });
  const [assignEngineer] = useAssignEngineerMutation();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null);

  if (ticketsLoading) return <LoadingStateScreen />;
  if (ticketsError) return <ErrorStateScreen message="Failed to load tickets" />;

  const tickets = ticketsData?.data ?? [];
  const engineers = engineersData?.data ?? [];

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

  const availableTickets = filtered.filter((t) => !t.assignedEngineerId);
  const assignedTickets = filtered.filter((t) => t.assignedEngineerId);

  const handleAssignEngineer = async (ticketId: string, engineerId: string) => {
    try {
      await assignEngineer({ ticketId, engineerId, note: "Assigned by vendor" }).unwrap();
      Alert.alert("Success", "Engineer assigned successfully");
      setShowAssignModal(null);
    } catch (error) {
      Alert.alert("Error", "Failed to assign engineer");
    }
  };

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
        data={Object.keys(STATUS_COLORS)}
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
        data={availableTickets}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyStateScreen message="No available tickets" />}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text variant="bodySmall" style={styles.ticketNumber}>
                  {item.number}
                </Text>
                <Chip
                  compact
                  style={styles.statusChip}
                  textStyle={{ backgroundColor: STATUS_COLORS[item.status] ?? "#E5E7EB" }}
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
              <View style={styles.cardActions}>
                <Button
                  mode="contained"
                  onPress={() => router.push(`/tickets/${item._id}`)}
                  style={styles.actionButton}
                >
                  View Details
                </Button>
                <MenuComponent
                  visible={showAssignModal === item._id}
                  onDismiss={() => setShowAssignModal(null)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setShowAssignModal(item._id)}
                      style={styles.actionButton}
                    >
                      Assign Engineer
                    </Button>
                  }
                >
                  {engineers.map((eng) => (
                    <Button
                      key={eng._id}
                      mode="text"
                      onPress={() => handleAssignEngineer(item._id, eng._id)}
                    >
                      {eng.name} ({eng.completedJobs ?? 0} jobs)
                    </Button>
                  ))}
                </MenuComponent>
              </View>
            </Card.Content>
          </Card>
        )}
      />

      {assignedTickets.length > 0 && (
        <>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Your Assigned Tickets
          </Text>
          <FlatList
            data={assignedTickets}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Card style={styles.card}>
                <Card.Content>
                  <View style={styles.cardHeader}>
                    <Text variant="bodySmall" style={styles.ticketNumber}>
                      {item.number}
                    </Text>
                    <Chip
                      compact
                      style={styles.statusChip}
                      textStyle={{ backgroundColor: STATUS_COLORS[item.status] ?? "#E5E7EB" }}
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
                    <View style={styles.engineerInfo}>
                      <Avatar.Text size={32} label={item.assignedEngineerId.name?.charAt(0) ?? "?"} />
                      <Text variant="bodySmall" style={styles.engineerText}>
                        {item.assignedEngineerId.name}
                      </Text>
                    </View>
                  )}
                  <Button
                    mode="contained"
                    onPress={() => router.push(`/tickets/${item._id}`)}
                    style={styles.actionButton}
                  >
                    Manage Ticket
                  </Button>
                </Card.Content>
              </Card>
            )}
          />
        </>
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push("/tickets/create")}
      />
    </View>
  );
};

const MenuComponent = ({ visible, onDismiss, anchor, children }: { visible: boolean; onDismiss: () => void; anchor: React.ReactNode; children: React.ReactNode }) => (
  <View style={styles.menuContainer}>
    {anchor}
    {visible && (
      <View style={styles.menuDropdown}>
        {children}
      </View>
    )}
  </View>
);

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
  cardActions: { flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" },
  actionButton: { flex: 1, marginBottom: 8 },
  engineerInfo: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  engineerText: { color: "#6366F1" },
  sectionTitle: { color: "#101828", fontWeight: "600", marginBottom: 12, paddingHorizontal: 16 },
  fab: { position: "absolute", right: 16, bottom: 16, backgroundColor: "#6366F1" },
  menuContainer: { position: "relative" },
  menuDropdown: { position: "absolute", right: 0, top: 60, backgroundColor: "white", borderRadius: 8, padding: 8, elevation: 3, zIndex: 1000 },
});
