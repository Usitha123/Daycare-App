import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';
import { Invoice } from '../../lib/types';

const STATUS_COLORS: Record<string, string> = { draft: '#71717a', sent: '#f59e0b', paid: '#10b981', overdue: '#ef4444' };

export default function InvoicesScreen({ navigation }: any) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ invoice_no: '', child_id: '', parent_id: '', amount: '', due_date: '', status: 'draft' });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('invoices').select('*, child:children(full_name), parent:profiles!invoices_parent_id_fkey(full_name)').order('created_at', { ascending: false });
    setInvoices((data || []).map(i => ({ ...i, amount: Number(i.amount) })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = invoices.filter(i => (i.invoice_no || '').toLowerCase().includes(search.toLowerCase()));
  const totalDue = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amount, 0);

  const handleDelete = (id: string, invNo: string) => {
    Alert.alert('Delete', `Delete invoice "${invNo}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('invoices').delete().eq('id', id); fetchData(); } },
    ]);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('invoices').update({ status }).eq('id', id);
    fetchData();
  };

  return (
    <View style={styles.container}>
      <Header title="Invoices" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Outstanding</Text>
          <Text style={styles.totalValue}>{formatAmount(totalDue)}</Text>
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#a1a1aa" />
          <TextInput style={styles.searchInput} placeholder="Search invoices..." value={search} onChangeText={setSearch} />
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={filtered} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.invNo}>{item.invoice_no}</Text>
                <Text style={styles.detail}>{(item as any).child?.full_name || '—'} · Due: {item.due_date}</Text>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
                <TouchableOpacity style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]} onPress={() => {
                  const next = item.status === 'draft' ? 'sent' : item.status === 'sent' ? 'paid' : item.status;
                  if (next !== item.status) updateStatus(item.id, next);
                }}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>{item.status.toUpperCase()}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.id, item.invoice_no)} style={styles.iconBtn}><Ionicons name="trash" size={16} color="#ef4444" /></TouchableOpacity>
            </View>
          )} ListEmptyComponent={<EmptyState icon="receipt-outline" title="No invoices found" />} />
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
  totalValue: { fontSize: 24, fontWeight: '800', color: Colors.light.warning },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, marginLeft: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1 },
  invNo: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', marginRight: 8, gap: 4 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
  iconBtn: { padding: 6 },
});
