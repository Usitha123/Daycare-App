import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function CaregiverHomeScreen({ navigation }: any) {
  const { signOut } = useAuth();
  const [data, setData] = useState({ children: 0, tasks: 0, shift: '—' });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const today = new Date().toISOString().slice(0, 10);
    const [c, t, s] = await Promise.all([
      supabase.from('children').select('*', { count: 'exact', head: true }),
      supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('due_date', today).eq('done', false),
      supabase.from('staff').select('shift_start, shift_end').eq('profile_id', user.id).maybeSingle(),
    ]);
    setData({ children: c.count || 0, tasks: t.count || 0, shift: s.data ? `${s.data.shift_start}–${s.data.shift_end}` : '—' });
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  return (
    <View style={styles.container}>
      <Header title="Caregiver Dashboard" rightAction={{ icon: 'log-out-outline', onPress: signOut }} />
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="happy" iconColor="#10b981" value={String(data.children)} label="Children" /></View>
          <View style={styles.statHalf}><StatCard icon="checkbox" iconColor="#f59e0b" value={String(data.tasks)} label="Open Tasks" /></View>
          <View style={styles.statHalf}><StatCard icon="time" iconColor="#6366f1" value={data.shift} label="My Shift" /></View>
        </View>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Children')}>
            <View style={[styles.actionIcon, { backgroundColor: '#10b98115' }]}><Ionicons name="happy-outline" size={24} color="#10b981" /></View>
            <Text style={styles.actionLabel}>Children</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Tasks')}>
            <View style={[styles.actionIcon, { backgroundColor: '#f59e0b15' }]}><Ionicons name="checkbox-outline" size={24} color="#f59e0b" /></View>
            <Text style={styles.actionLabel}>Tasks</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Activities')}>
            <View style={[styles.actionIcon, { backgroundColor: '#6366f115' }]}><Ionicons name="book-outline" size={24} color="#6366f1" /></View>
            <Text style={styles.actionLabel}>Activities</Text>
          </TouchableOpacity>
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
  actionsGrid: { flexDirection: 'row', gap: 16 },
  actionBtn: { width: '22%', alignItems: 'center', gap: 8 },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Colors.light.text },
});
