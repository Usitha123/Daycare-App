import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

const typeColors: Record<string, string> = { meal: '#10b981', nap: '#6366f1', potty: '#f59e0b', mood: '#ec4899', health: '#ef4444', curriculum: '#3b82f6' };

export default function ActivitiesScreen({ navigation }: any) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    // Get children first
    const { data: kids } = await supabase.from('children').select('id').eq('parent_id', user.id);
    if (!kids || kids.length === 0) { setLoading(false); return; }
    const kidIds = kids.map(k => k.id);
    const { data } = await supabase.from('activity_logs').select('*, child:children(full_name)').in('child_id', kidIds).order('logged_at', { ascending: false }).limit(50);
    setActivities(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <View style={styles.container}>
      <Header title="Activities" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={activities} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.typeDot, { backgroundColor: typeColors[item.type] || '#71717a' }]} />
              <View style={styles.cardInfo}>
                <Text style={styles.childName}>{(item as any).child?.full_name || '—'}</Text>
                <Text style={styles.type}>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
                {item.detail && <Text style={styles.detail}>{item.detail}</Text>}
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="book-outline" title="No activities yet" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  typeDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  cardInfo: { flex: 1 },
  childName: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  type: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 1 },
  detail: { fontSize: 12, color: Colors.light.textMuted, marginTop: 2 },
});
