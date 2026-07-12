import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';

export default function ParentHomeScreen({ navigation }: any) {
  const { signOut } = useAuth();
  const [data, setData] = useState({ children: 0, pendingInvoices: 0, totalDue: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [c, inv] = await Promise.all([
      supabase.from('children').select('*', { count: 'exact', head: true }).eq('parent_id', user.id),
      supabase.from('invoices').select('amount').eq('parent_id', user.id).neq('status', 'paid'),
    ]);
    const totalDue = (inv.data || []).reduce((s, i) => s + Number(i.amount), 0);
    setData({ children: c.count || 0, pendingInvoices: (inv.data || []).length, totalDue });
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  return (
    <View style={styles.container}>
      <Header title="Parent Dashboard" rightAction={{ icon: 'log-out-outline', onPress: signOut }} />
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="happy" iconColor="#ec4899" value={String(data.children)} label="My Children" /></View>
          <View style={styles.statHalf}><StatCard icon="receipt" iconColor="#f59e0b" value={String(data.pendingInvoices)} label="Pending Invoices" /></View>
        </View>
        {data.totalDue > 0 && (
          <View style={styles.dueCard}>
            <Ionicons name="alert-circle" size={20} color="#ef4444" />
            <Text style={styles.dueText}>Amount Due: {formatAmount(data.totalDue)}</Text>
          </View>
        )}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Children')}>
            <View style={[styles.actionIcon, { backgroundColor: '#ec489915' }]}><Ionicons name="happy-outline" size={24} color="#ec4899" /></View>
            <Text style={styles.actionLabel}>Children</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Activities')}>
            <View style={[styles.actionIcon, { backgroundColor: '#6366f115' }]}><Ionicons name="book-outline" size={24} color="#6366f1" /></View>
            <Text style={styles.actionLabel}>Activities</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Invoices')}>
            <View style={[styles.actionIcon, { backgroundColor: '#f59e0b15' }]}><Ionicons name="receipt-outline" size={24} color="#f59e0b" /></View>
            <Text style={styles.actionLabel}>Invoices</Text>
          </TouchableOpacity>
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
  dueCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#fecaca', gap: 8, marginBottom: 20 },
  dueText: { fontSize: 14, fontWeight: '700', color: '#ef4444' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text, marginBottom: 12 },
  actionsGrid: { flexDirection: 'row', gap: 16 },
  actionBtn: { width: '22%', alignItems: 'center', gap: 8 },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Colors.light.text },
});
