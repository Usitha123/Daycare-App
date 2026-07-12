import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';

export default function ChildrenScreen({ navigation }: any) {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('children').select('*, class:classes(name)').eq('parent_id', user.id).order('full_name');
    setChildren(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <View style={styles.container}>
      <Header title="My Children" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={children} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.iconCircle}>
                <Ionicons name="person" size={24} color="#ec4899" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.full_name}</Text>
                <Text style={styles.detail}>DOB: {item.date_of_birth}</Text>
                <Text style={styles.detail}>Class: {(item as any).class?.name || '—'}</Text>
                <Text style={[styles.status, { color: item.status === 'checked_in' ? '#10b981' : '#ef4444' }]}>
                  {item.status === 'checked_in' ? '✅ Checked In' : '⬜ Checked Out'}
                </Text>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="happy-outline" title="No children enrolled" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 10, gap: 14 },
  iconCircle: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#fdf2f8', alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary },
  status: { fontSize: 12, fontWeight: '600', marginTop: 4 },
});
