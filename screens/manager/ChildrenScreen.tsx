import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function ChildrenScreen({ navigation }: any) {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('registrations').select('*').order('applied_date', { ascending: false });
    setRegistrations(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('registrations').update({ status }).eq('id', id);
    fetchData();
  };

  const statusColor: Record<string, string> = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444' };

  return (
    <View style={styles.container}>
      <Header title="Registrations" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={registrations} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.child_name}</Text>
                <Text style={styles.detail}>Parent: {item.parent_name} · Age: {item.age}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor[item.status] + '20' }]}>
                  <Text style={[styles.statusText, { color: statusColor[item.status] }]}>{item.status}</Text>
                </View>
              </View>
              {item.status === 'pending' && (
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => updateStatus(item.id, 'approved')} style={styles.approveBtn}><Ionicons name="checkmark" size={18} color="#fff" /></TouchableOpacity>
                  <TouchableOpacity onPress={() => updateStatus(item.id, 'rejected')} style={styles.rejectBtn}><Ionicons name="close" size={18} color="#fff" /></TouchableOpacity>
                </View>
              )}
            </View>
          )} ListEmptyComponent={<EmptyState icon="document-text-outline" title="No registrations" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1, gap: 4 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 4 },
  statusText: { fontSize: 10, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 6 },
  approveBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#10b981', alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center' },
});
