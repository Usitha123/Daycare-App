import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { Attendance } from '../../lib/types';

const STATUS_COLORS: Record<string, string> = { present: '#10b981', absent: '#ef4444', late: '#f59e0b', excused: '#8b5cf6' };

export default function AttendanceScreen({ navigation }: any) {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const fetchData = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('attendance').select('*, child:children(full_name)').eq('date', date).order('created_at');
    setRecords(data || []);
    setLoading(false);
  }, [date]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const present = records.filter(r => r.status === 'present').length;
  const absent = records.filter(r => r.status === 'absent').length;

  return (
    <View style={styles.container}>
      <Header title="Attendance" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: Colors.light.success }]}>
            <Text style={[styles.statValue, { color: Colors.light.success }]}>{present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.light.danger }]}>
            <Text style={[styles.statValue, { color: Colors.light.danger }]}>{absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.light.warning }]}>
            <Text style={[styles.statValue, { color: Colors.light.warning }]}>{records.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
        <View style={styles.dateRow}>
          <TouchableOpacity onPress={() => { const d = new Date(date); d.setDate(d.getDate() - 1); setDate(d.toISOString().slice(0, 10)); }}>
            <Ionicons name="chevron-back" size={24} color={Colors.light.primary} />
          </TouchableOpacity>
          <TextInput style={styles.dateInput} value={date} onChangeText={setDate} />
          <TouchableOpacity onPress={() => { const d = new Date(date); d.setDate(d.getDate() + 1); setDate(d.toISOString().slice(0, 10)); }}>
            <Ionicons name="chevron-forward" size={24} color={Colors.light.primary} />
          </TouchableOpacity>
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={records} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] }]} />
              <Text style={styles.childName}>{(item as any).child?.full_name || '—'}</Text>
              <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>{item.status.toUpperCase()}</Text>
            </View>
          )} ListEmptyComponent={<EmptyState icon="checkmark-circle-outline" title="No attendance records" subtitle={`for ${date}`} />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 2 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 16 },
  dateInput: { fontSize: 16, fontWeight: '600', color: Colors.light.text, textAlign: 'center', borderBottomWidth: 1, borderBottomColor: Colors.light.primary, paddingVertical: 4, minWidth: 120 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  childName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.light.text },
  statusText: { fontSize: 11, fontWeight: '700' },
});
