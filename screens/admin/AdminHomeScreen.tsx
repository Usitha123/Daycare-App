import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { Header, StatCard } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function AdminHomeScreen({ navigation }: any) {
  const { signOut } = useAuth();
  const [data, setData] = useState({ totalChildren: 0, classroomCount: 0, totalStaff: 0, complianceRate: null as number | null });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [children, classes, staff] = await Promise.all([
      supabase.from('children').select('*', { count: 'exact', head: true }),
      supabase.from('classes').select('*', { count: 'exact', head: true }),
      supabase.from('staff').select('*', { count: 'exact', head: true }),
    ]);
    setData({
      totalChildren: children.count || 0,
      classroomCount: classes.count || 0,
      totalStaff: staff.count || 0,
      complianceRate: null,
    });
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const quickActions = [
    { icon: 'people-outline', label: 'Users', color: '#6366f1', screen: 'Users' },
    { icon: 'happy-outline', label: 'Children', color: '#10b981', screen: 'Children' },
    { icon: 'school-outline', label: 'Classes', color: '#f59e0b', screen: 'Classes' },
    { icon: 'receipt-outline', label: 'Invoices', color: '#3b82f6', screen: 'Invoices' },
    { icon: 'wallet-outline', label: 'Payments', color: '#8b5cf6', screen: 'Payments' },
    { icon: 'cash-outline', label: 'Expenses', color: '#ef4444', screen: 'Expenses' },
    { icon: 'checkmark-circle-outline', label: 'Attendance', color: '#14b8a6', screen: 'Attendance' },
    { icon: 'book-outline', label: 'Activities', color: '#ec4899', screen: 'Activities' },
    { icon: 'bar-chart-outline', label: 'Profit', color: '#f97316', screen: 'ProfitAnalysis' },
    { icon: 'card-outline', label: 'Extra Pay', color: '#06b6d4', screen: 'AdditionalPayments' },
  ];

  return (
    <View style={styles.container}>
      <Header title="Admin Dashboard" rightAction={{ icon: 'log-out-outline', onPress: signOut }} />
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.statsGrid}>
          <View style={styles.statHalf}><StatCard icon="happy" iconColor="#6366f1" value={String(data.totalChildren)} label="Children" /></View>
          <View style={styles.statHalf}><StatCard icon="school" iconColor="#10b981" value={String(data.classroomCount)} label="Classes" /></View>
          <View style={styles.statHalf}><StatCard icon="people" iconColor="#f59e0b" value={String(data.totalStaff)} label="Staff" /></View>
          <View style={styles.statHalf}><StatCard icon="shield-checkmark" iconColor="#ec4899" value={data.complianceRate !== null ? `${data.complianceRate}%` : '—'} label="Compliance" /></View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((a) => (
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
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionBtn: { width: '30%', alignItems: 'center', gap: 8 },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Colors.light.text },
});
