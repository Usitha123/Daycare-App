import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

export default function AdditionalPaymentsScreen({ navigation }: any) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('additional_activity_payments').select('*, child:children(full_name)').order('payment_date', { ascending: false });
    setPayments((data || []).map(p => ({ ...p, amount: Number(p.amount) })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalCollected = payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);

  return (
    <View style={styles.container}>
      <Header title="Additional Payments" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Collected</Text>
          <Text style={styles.totalValue}>{formatAmount(totalCollected)}</Text>
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={payments} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.activity_name}</Text>
                <Text style={styles.detail}>{(item as any).child?.full_name || '—'} · {item.payment_date}</Text>
              </View>
              <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
            </View>
          )} ListEmptyComponent={<EmptyState icon="card-outline" title="No additional payments" />} />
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
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
});
