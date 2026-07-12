import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

const REVENUE_DATA = [
  { label: 'Tuition (60 kids)', value: 850 * 60 * 12 },
  { label: 'Activity Fees', value: 180000 },
  { label: 'Registration Fees', value: 60000 },
];
const EXPENSE_DATA = [
  { label: 'Rent', value: 3500 * 12 },
  { label: 'Salaries', value: 8500 * 24 },
  { label: 'Food & Supplies', value: 3600 * 12 },
  { label: 'Utilities', value: 420 * 12 },
  { label: 'Marketing', value: 3000 * 12 },
];
const totalRevenue = REVENUE_DATA.reduce((s, r) => s + r.value, 0);
const totalExpenses = EXPENSE_DATA.reduce((s, e) => s + e.value, 0);
const netProfit = totalRevenue - totalExpenses;

export default function ProfitAnalysisScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Header title="Profit Analysis" onMenuPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="trending-up" iconColor="#10b981" value={formatAmount(totalRevenue)} label="Revenue" /></View>
          <View style={styles.statHalf}><StatCard icon="trending-down" iconColor="#ef4444" value={formatAmount(totalExpenses)} label="Expenses" /></View>
          <View style={styles.statHalf}><StatCard icon="wallet" iconColor="#6366f1" value={formatAmount(netProfit)} label="Net Profit" /></View>
          <View style={styles.statHalf}><StatCard icon="percent" iconColor="#f59e0b" value={`${((netProfit / totalRevenue) * 100).toFixed(1)}%`} label="Margin" /></View>
        </View>

        <Text style={styles.sectionTitle}>Revenue Breakdown</Text>
        {REVENUE_DATA.map((r, i) => (
          <View key={i} style={styles.row}>
            <Ionicons name="checkmark-circle" size={16} color="#10b981" />
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={[styles.rowValue, { color: '#10b981' }]}>{formatAmount(r.value)}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Expense Breakdown</Text>
        {EXPENSE_DATA.map((e, i) => (
          <View key={i} style={styles.row}>
            <Ionicons name="close-circle" size={16} color="#ef4444" />
            <Text style={styles.rowLabel}>{e.label}</Text>
            <Text style={[styles.rowValue, { color: '#ef4444' }]}>-{formatAmount(e.value)}</Text>
          </View>
        ))}

        <View style={styles.profitBox}>
          <Text style={styles.profitLabel}>Annual Net Profit</Text>
          <Text style={[styles.profitValue, { color: netProfit >= 0 ? '#10b981' : '#ef4444' }]}>{formatAmount(netProfit)}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: 16, paddingBottom: 40 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statHalf: { width: '47%' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.light.text, marginBottom: 10, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 6 },
  rowLabel: { flex: 1, fontSize: 13, color: Colors.light.text, marginLeft: 8 },
  rowValue: { fontSize: 13, fontWeight: '700' },
  profitBox: { backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 2, borderColor: Colors.light.primary, alignItems: 'center', marginTop: 16 },
  profitLabel: { fontSize: 14, fontWeight: '600', color: Colors.light.textSecondary },
  profitValue: { fontSize: 28, fontWeight: '800', marginTop: 4 },
});
