import React from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Card, Divider, Text } from "react-native-paper";
import { useSelector } from "react-redux";

import { useVendorWalletQuery, useVendorPayoutsQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../components/screens/error-state-screen";

export const VendorFinance = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId,
  );
  const { data: walletData, isLoading: walletLoading, error: walletError } = useVendorWalletQuery(organisationId ?? "", { skip: !organisationId });
  const { data: payoutsData, isLoading: payoutsLoading, error: payoutsError } = useVendorPayoutsQuery(organisationId ?? "", { skip: !organisationId });

  if (walletLoading || payoutsLoading) return <LoadingStateScreen />;
  if (walletError || payoutsError) return <ErrorStateScreen message="Failed to load finance data" />;

  const wallet = walletData?.data;
  const payouts = payoutsData?.data ?? [];

  return (
    <FlatList
      data={payouts}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <>
          <Text variant="headlineSmall" style={styles.title}>
            Finance
          </Text>

          <Card style={styles.walletCard}>
            <Card.Content>
              <Text variant="labelLarge" style={styles.walletLabel}>
                Wallet Balance
              </Text>
              <Text variant="headlineLarge" style={styles.walletBalance}>
                ₹{(wallet?.balance ?? 0).toLocaleString("en-IN")}
              </Text>
              <View style={styles.walletBreakdown}>
                <View style={styles.walletItem}>
                  <Text variant="bodySmall" style={styles.walletItemLabel}>
                    Available
                  </Text>
                  <Text variant="bodyMedium" style={styles.walletItemValue}>
                    ₹{(wallet?.availableBalance ?? 0).toLocaleString("en-IN")}
                  </Text>
                </View>
                <View style={styles.walletItem}>
                  <Text variant="bodySmall" style={styles.walletItemLabel}>
                    Pending
                  </Text>
                  <Text variant="bodyMedium" style={[styles.walletItemValue, { color: "#F59E0B" }]}>
                    ₹{(wallet?.pendingBalance ?? 0).toLocaleString("en-IN")}
                  </Text>
                </View>
                <View style={styles.walletItem}>
                  <Text variant="bodySmall" style={styles.walletItemLabel}>
                    On Hold
                  </Text>
                  <Text variant="bodyMedium" style={[styles.walletItemValue, { color: "#EF4444" }]}>
                    ₹{(wallet?.holdBalance ?? 0).toLocaleString("en-IN")}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Payout History
          </Text>
        </>
      }
      renderItem={({ item }) => (
        <Card style={styles.payoutCard}>
          <Card.Content style={styles.payoutRow}>
            <View style={styles.payoutInfo}>
              <Text variant="bodyMedium" style={styles.payoutType}>
                {item.type === "ticket"
                  ? item.ticketId?.title ?? "Ticket Payout"
                  : item.type?.charAt(0).toUpperCase() + item.type?.slice(1)}
              </Text>
              <Text variant="bodySmall" style={styles.payoutMeta}>
                {item.ticketId?.number ? `${item.ticketId.number} · ` : ""}
                {new Date(item.createdAt).toLocaleDateString("en-IN")}
              </Text>
            </View>
            <View style={styles.payoutAmount}>
              <Text
                variant="bodyLarge"
                style={[
                  styles.payoutValue,
                  { color: item.type === "penalty" ? "#EF4444" : "#10B981" },
                ]}
              >
                {item.type === "penalty" ? "-" : "+"}₹{item.amount?.toLocaleString("en-IN")}
              </Text>
              <Text
                variant="bodySmall"
                style={[
                  styles.payoutStatus,
                  { color: item.status === "completed" ? "#10B981" : "#F59E0B" },
                ]}
              >
                {item.status}
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}
      ListEmptyComponent={
        <Text variant="bodyMedium" style={styles.emptyText}>
          No payout history
        </Text>
      }
    />
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  title: { color: "#101828", fontWeight: "700", marginBottom: 16 },
  walletCard: { marginBottom: 16, backgroundColor: "#EEF2FF" },
  walletLabel: { color: "#4F46E5" },
  walletBalance: { color: "#4F46E5", fontWeight: "700", marginVertical: 8 },
  walletBreakdown: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  walletItem: { alignItems: "center" },
  walletItemLabel: { color: "#667085" },
  walletItemValue: { fontWeight: "600", color: "#101828" },
  sectionTitle: { color: "#101828", fontWeight: "600", marginBottom: 12 },
  payoutCard: { marginBottom: 8 },
  payoutRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  payoutInfo: { flex: 1 },
  payoutType: { fontWeight: "600", color: "#101828" },
  payoutMeta: { color: "#667085", marginTop: 2 },
  payoutAmount: { alignItems: "flex-end" },
  payoutValue: { fontWeight: "700" },
  payoutStatus: { textTransform: "capitalize", marginTop: 2 },
  emptyText: { color: "#9CA3AF", textAlign: "center", marginTop: 40 },
});
