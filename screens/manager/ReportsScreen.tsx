import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

const TUITION_FEE = 850;
const CHILDREN = 60;
const ANNUAL_REVENUE = TUITION_FEE * CHILDREN * 12;
const ANNUAL_EXPENSES = (3500 + 8500 * 2 + 3600 + 420 + 3000) * 12;
const NET_PROFIT = ANNUAL_REVENUE - ANNUAL_EXPENSES;

export default function ReportsScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Header title="Reports" onMenuPress={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="trending-up" iconColor="#10b981" value={formatAmount(ANNUAL_REVENUE)} label="Revenue" /></View>
          <View style={styles.statHalf}><StatCard icon="trending-down" iconColor="#ef4444" value={formatAmount(ANNUAL_EXPENSES)} label="Expenses" /></View>
        </View>
        <View style={styles.reportCard}>
          <Ionicons name="document-text" size={20} color={Colors.light.primary} />
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>Operational Report</Text>
            <Text style={styles.reportSub}>Monthly revenue: {formatAmount(ANNUAL_REVENUE / 12)}</Text>
            <Text style={styles.reportSub}>Monthly profit: {formatAmount(NET_PROFIT / 12)}</Text>
            <Text style={styles.reportSub}>Staff ratio: 1:8</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: 16 },
  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statHalf: { flex: 1 },
  reportCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, gap: 12, alignItems: 'center' },
  reportInfo: { flex: 1, gap: 4 },
  reportTitle: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  reportSub: { fontSize: 12, color: Colors.light.textSecondary },
});
