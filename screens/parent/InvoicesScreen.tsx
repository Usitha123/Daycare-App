import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

const STATUS_COLORS: Record<string, string> = { draft: '#71717a', sent: '#f59e0b', paid: '#10b981', overdue: '#ef4444' };

export default function InvoicesScreen({ navigation }: any) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('invoices').select('*, child:children(full_name)').eq('parent_id', user.id).order('due_date', { ascending: false });
    setInvoices((data || []).map(i => ({ ...i, amount: Number(i.amount) })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalDue = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amount, 0);

  return (
    <View style={styles.container}>
      <Header title="Invoices" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        {totalDue > 0 && (
          <View style={styles.dueCard}>
            <Text style={styles.dueLabel}>Total Due</Text>
            <Text style={styles.dueValue}>{formatAmount(totalDue)}</Text>
          </View>
        )}
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={invoices} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.invNo}>{item.invoice_no}</Text>
                <Text style={styles.detail}>{(item as any).child?.full_name || '—'} · Due: {item.due_date}</Text>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>{item.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="receipt-outline" title="No invoices" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  dueCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 12 },
  dueLabel: { fontSize: 13, color: Colors.light.textSecondary },
  dueValue: { fontSize: 24, fontWeight: '800', color: Colors.light.warning },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1 },
  invNo: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
});
