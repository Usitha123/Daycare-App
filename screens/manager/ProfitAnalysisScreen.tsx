import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

const TUITION = 850;
const KIDS = 60;
const REVENUE = TUITION * KIDS * 12;
const EXPENSES = (3500 + 17000 + 3600 + 420 + 3000) * 12;
const PROFIT = REVENUE - EXPENSES;

export default function ProfitAnalysisScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Header title="Profit Analysis" onMenuPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="trending-up" iconColor="#10b981" value={formatAmount(REVENUE)} label="Revenue" /></View>
          <View style={styles.statHalf}><StatCard icon="trending-down" iconColor="#ef4444" value={formatAmount(EXPENSES)} label="Expenses" /></View>
          <View style={styles.statHalf}><StatCard icon="wallet" iconColor="#6366f1" value={formatAmount(PROFIT)} label="Net Profit" /></View>
          <View style={styles.statHalf}><StatCard icon="percent" iconColor="#f59e0b" value={`${((PROFIT / REVENUE) * 100).toFixed(1)}%`} label="Margin" /></View>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Monthly Breakdown</Text>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Tuition Revenue</Text><Text style={styles.infoValue}>{formatAmount(TUITION * KIDS)}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Fixed Costs</Text><Text style={[styles.infoValue, { color: '#ef4444' }]}>{formatAmount(EXPENSES / 12)}</Text></View>
          <View style={[styles.infoRow, { borderTopWidth: 1, borderColor: Colors.light.surfaceBorder, paddingTop: 8 }]}><Text style={styles.infoLabel}>Monthly Profit</Text><Text style={[styles.infoValue, { color: '#10b981' }]}>{formatAmount(PROFIT / 12)}</Text></View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statHalf: { width: '47%' },
  infoCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, gap: 10 },
  infoTitle: { fontSize: 16, fontWeight: '700', color: Colors.light.text },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontSize: 13, color: Colors.light.textSecondary },
  infoValue: { fontSize: 13, fontWeight: '700', color: Colors.light.text },
});
