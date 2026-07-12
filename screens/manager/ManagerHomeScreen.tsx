import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function ManagerHomeScreen({ navigation }: any) {
  const { signOut } = useAuth();
  const [data, setData] = useState({ children: 0, staff: 0, registrations: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [c, s, r] = await Promise.all([
      supabase.from('children').select('*', { count: 'exact', head: true }),
      supabase.from('staff').select('*', { count: 'exact', head: true }),
      supabase.from('registrations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);
    setData({ children: c.count || 0, staff: s.count || 0, registrations: r.count || 0 });
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const actions = [
    { icon: 'happy-outline', label: 'Children', color: '#10b981', screen: 'Children' },
    { icon: 'people-outline', label: 'Staff', color: '#3b82f6', screen: 'Staff' },
    { icon: 'bar-chart-outline', label: 'Reports', color: '#f59e0b', screen: 'Reports' },
    { icon: 'trending-up-outline', label: 'Profit', color: '#8b5cf6', screen: 'ProfitAnalysis' },
  ];

  return (
    <View style={styles.container}>
      <Header title="Manager Dashboard" rightAction={{ icon: 'log-out-outline', onPress: signOut }} />
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="happy" iconColor="#10b981" value={String(data.children)} label="Children" /></View>
          <View style={styles.statHalf}><StatCard icon="people" iconColor="#3b82f6" value={String(data.staff)} label="Staff" /></View>
          <View style={styles.statHalf}><StatCard icon="document-text" iconColor="#f59e0b" value={String(data.registrations)} label="Pending" /></View>
          <View style={styles.statHalf}><StatCard icon="checkmark-circle" iconColor="#8b5cf6" value="Active" label="Status" /></View>
        </View>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {actions.map(a => (
            <TouchableOpacity key={a.label} style={styles.actionBtn} onPress={() => navigation.navigate(a.screen)}>
              <View style={[styles.actionIcon, { backgroundColor: a.color + '15' }]}>
                <Ionicons name={a.icon as any} size={24} color={a.color} />
              </View>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statHalf: { width: '47%' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text, marginBottom: 12 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  actionBtn: { width: '20%', alignItems: 'center', gap: 8 },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Colors.light.text },
});
