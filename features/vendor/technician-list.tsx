import React, { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Avatar, Card, Chip, FAB, Searchbar, Text } from "react-native-paper";
import { router } from "expo-router";
import { useSelector } from "react-redux";

import { useVendorEngineersQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";
import { EmptyStateScreen } from "../../components/screens/empty-state-screen";

export const TechnicianList = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data, isLoading, error } = useVendorEngineersQuery(organisationId ?? "", { skip: !organisationId });
  const [search, setSearch] = useState("");

  if (isLoading) return <LoadingStateScreen />;
  if (error) return <ErrorStateScreen message="Failed to load technicians" />;

  const engineers = data?.data ?? [];
  const filtered = search
    ? engineers.filter(
        (e) =>
          e.name?.toLowerCase().includes(search.toLowerCase()) ||
          e.phone?.includes(search) ||
          e.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase())),
      )
    : engineers;

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search technicians"
        onChangeText={setSearch}
        value={search}
        style={styles.search}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyStateScreen message="No technicians found" />}
        renderItem={({ item }) => (
          <Card
            style={styles.card}
            onPress={() => router.push(`/technicians/${item._id}`)}
          >
            <Card.Content style={styles.cardContent}>
              <Avatar.Text size={48} label={item.name?.charAt(0) ?? "?"} style={styles.avatar} />
              <View style={styles.cardInfo}>
                <Text variant="bodyLarge" style={styles.name}>
                  {item.name}
                </Text>
                <Text variant="bodySmall" style={styles.meta}>
                  {item.phone ?? "No phone"} · {item.completedJobs ?? 0} jobs
                </Text>
                <View style={styles.chips}>
                  <Chip compact style={[styles.statusChip, item.status === "available" ? styles.availableChip : styles.busyChip]}>
                    {item.status}
                  </Chip>
                  <Chip compact style={[styles.kycChip, item.kycStatus === "verified" ? styles.verifiedChip : styles.pendingChip]}>
                    KYC: {item.kycStatus}
                  </Chip>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => router.push("/technicians/invite")} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },
  search: { margin: 16, marginBottom: 8 },
  list: { padding: 16, paddingTop: 8 },
  card: { marginBottom: 12 },
  cardContent: { flexDirection: "row", alignItems: "center" },
  avatar: { backgroundColor: "#EEF2FF" },
  cardInfo: { flex: 1, marginLeft: 12 },
  name: { fontWeight: "600", color: "#101828" },
  meta: { color: "#667085", marginTop: 2 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8 },
  statusChip: { height: 28 },
  availableChip: { backgroundColor: "#DCFCE7" },
  busyChip: { backgroundColor: "#FEF3C7" },
  kycChip: { height: 28 },
  verifiedChip: { backgroundColor: "#DCFCE7" },
  pendingChip: { backgroundColor: "#FEF3C7" },
  fab: { position: "absolute", right: 16, bottom: 16, backgroundColor: "#6366F1" },
});
