import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';
import { Payment } from '../../lib/types';

const STATUS_COLORS: Record<string, string> = { completed: '#10b981', pending: '#f59e0b', failed: '#ef4444' };

export default function PaymentsScreen({ navigation }: any) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('payments').select('*, child:children(full_name), parent:profiles!payments_parent_id_fkey(full_name)').order('payment_date', { ascending: false });
    setPayments((data || []).map(p => ({ ...p, amount: Number(p.amount) })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalReceived = payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);

  return (
    <View style={styles.container}>
      <Header title="Payments" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Received</Text>
          <Text style={styles.totalValue}>{formatAmount(totalReceived)}</Text>
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={payments} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{(item as any).child?.full_name || '—'}</Text>
                <Text style={styles.detail}>{item.method.replace('_', ' ')} · {item.payment_date}</Text>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>{item.status}</Text>
                </View>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="card-outline" title="No payments found" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  totalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 12 },
  totalLabel: { fontSize: 13, color: Colors.light.textSecondary },
  totalValue: { fontSize: 24, fontWeight: '800', color: Colors.light.success },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
});
