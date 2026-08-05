import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Card, Text } from "react-native-paper";
import { useSelector } from "react-redux";

import { useVendorPerformanceQuery, useVendorSubscriptionQuery } from "@/lib/galiocas-network-api";
import type { GaliocasNetworkRootState } from "@/lib/galiocas-network-store";

import { LoadingStateScreen } from "../../../components/screens/loading-state-screen";
import { ErrorStateScreen } from "../../../components/screens/error-state-screen";

export const VendorPerformance = () => {
  const organisationId = useSelector(
    (state: GaliocasNetworkRootState) => state.session.organisationId
  );
  const { data: performanceData, isLoading, error } = useVendorPerformanceQuery(
    { vendorId: organisationId ?? "", days: 30 },
    { skip: !organisationId }
  );
  const { data: subscriptionData } = useVendorSubscriptionQuery(
    organisationId ?? "",
    { skip: !organisationId }
  );

  if (isLoading) return <LoadingStateScreen />;
  if (error) return <ErrorStateScreen message="Failed to load performance data" />;

  const performance = performanceData?.data;
  const subscription = subscriptionData?.data;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Performance Analytics
      </Text>

      {subscription?.vendor && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Subscription
            </Text>
            <View style={styles.subscriptionRow}>
              <View style={styles.subscriptionItem}>
                <Text variant="bodySmall" style={styles.subscriptionLabel}>
                  Plan
                </Text>
                <Text variant="bodyMedium" style={styles.subscriptionValue}>
                  {subscription.vendor.subscriptionPlan || "—"}
                </Text>
              </View>
              <View style={styles.subscriptionItem}>
                <Text variant="bodySmall" style={styles.subscriptionLabel}>
                  Status
                </Text>
                <Text variant="bodyMedium" style={styles.subscriptionValue}>
                  {subscription.vendor.subscriptionStatus || "—"}
                </Text>
              </View>
              <View style={styles.subscriptionItem}>
                <Text variant="bodySmall" style={styles.subscriptionLabel}>
                  Ends
                </Text>
                <Text variant="bodyMedium" style={styles.subscriptionValue}>
                  {subscription.vendor.subscriptionEndsAt
                    ? new Date(subscription.vendor.subscriptionEndsAt).toLocaleDateString()
                    : "—"}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      )}

      {performance && (
        <>
          <View style={styles.statsGrid}>
            <StatCard title="Total Tickets" value={performance.summary.totalTickets} icon="ticket" color="#6366F1" />
            <StatCard title="Completed" value={performance.summary.completedTickets} icon="check-circle" color="#10B981" />
            <StatCard title="Completion Rate" value={`${performance.summary.completionRate.toFixed(1)}%`} icon="trending-up" color="#F59E0B" />
            <StatCard title="Cancellation Rate" value={`${performance.summary.cancellationRate.toFixed(1)}%`} icon="alert-circle" color="#EF4444" />
          </View>

          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Earnings & Rating
              </Text>
              <View style={styles.earningsRow}>
                <View style={styles.earningsItem}>
                  <Text variant="bodySmall" style={styles.earningsLabel}>
                    Total Earnings
                  </Text>
                  <Text variant="headlineMedium" style={styles.earningsValue}>
                    ₹{performance.summary.totalEarnings.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View style={styles.earningsItem}>
                  <Text variant="bodySmall" style={styles.earningsLabel}>
                    Avg Rating
                  </Text>
                  <Text variant="headlineMedium" style={styles.earningsValue}>
                    {performance.summary.averageRating.toFixed(1)} / 5.0
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>

          {performance.serviceTypeStats.length > 0 && (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  By Service Type
                </Text>
                {performance.serviceTypeStats.map((stat) => (
                  <View key={stat._id} style={styles.statRow}>
                    <Text variant="bodyMedium" style={styles.serviceTypeLabel}>
                      {stat._id?.replace(/_/g, " ")}
                    </Text>
                    <Text variant="titleMedium" style={styles.serviceTypeValue}>
                      {stat.count}
                    </Text>
                  </View>
                ))}
              </Card.Content>
            </Card>
          )}

          {performance.engineerPerformance.length > 0 && (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Top Engineers
                </Text>
                {performance.engineerPerformance.map((eng, i) => (
                  <View key={eng._id} style={styles.engineerRow}>
                    <Text variant="bodySmall" style={styles.engineerRank}>
                      #{i + 1}
                    </Text>
                    <Text variant="bodyMedium" style={styles.engineerName}>
                      Engineer {eng._id?.slice(-6)}
                    </Text>
                    <Text variant="bodyMedium" style={styles.engineerJobs}>
                      {eng.completedJobs}/{eng.totalJobs} jobs
                    </Text>
                  </View>
                ))}
              </Card.Content>
            </Card>
          )}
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
  value: string | number;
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
  card: { marginBottom: 16 },
  sectionTitle: { fontWeight: "600", color: "#101828", marginBottom: 12 },
  subscriptionRow: { flexDirection: "row", justifyContent: "space-around" },
  subscriptionItem: { alignItems: "center" },
  subscriptionLabel: { color: "#667085" },
  subscriptionValue: { fontWeight: "600", color: "#101828" },
  earningsRow: { flexDirection: "row", justifyContent: "space-around" },
  earningsItem: { alignItems: "center" },
  earningsLabel: { color: "#667085" },
  earningsValue: { fontWeight: "700", color: "#101828" },
  statRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 },
  serviceTypeLabel: { color: "#667085", textTransform: "capitalize" },
  serviceTypeValue: { fontWeight: "700", color: "#101828" },
  engineerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8 },
  engineerRank: { color: "#667085", fontWeight: "600", width: 30 },
  engineerName: { flex: 1, color: "#101828" },
  engineerJobs: { color: "#667085", fontWeight: "500" },
});