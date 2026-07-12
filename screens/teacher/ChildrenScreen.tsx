import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function ChildrenScreen({ navigation }: any) {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('children').select('*, class:classes(name)').order('full_name');
    setChildren(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleStatus = async (id: string, current: string) => {
    const newStatus = current === 'checked_in' ? 'checked_out' : 'checked_in';
    await supabase.from('children').update({ status: newStatus }).eq('id', id);
    fetchData();
  };

  const filtered = children.filter(c => c.full_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <View style={styles.container}>
      <Header title="Children" onMenuPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#a1a1aa" />
          <TextInput style={styles.searchInput} placeholder="Search children..." value={search} onChangeText={setSearch} />
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={filtered} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.full_name}</Text>
                <Text style={styles.detail}>{(item as any).class?.name || 'No class'}</Text>
              </View>
              <TouchableOpacity
                style={[styles.statusBtn, { backgroundColor: item.status === 'checked_in' ? '#10b981' : '#ef4444' }]}
                onPress={() => toggleStatus(item.id, item.status)}
              >
                <Ionicons name={item.status === 'checked_in' ? 'log-in' : 'log-out'} size={16} color="#fff" />
                <Text style={styles.statusBtnText}>{item.status === 'checked_in' ? 'In' : 'Out'}</Text>
              </TouchableOpacity>
            </View>
          )} ListEmptyComponent={<EmptyState icon="happy-outline" title="No children found" />} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, marginLeft: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary, marginTop: 2 },
  statusBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, gap: 4 },
  statusBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },
});
