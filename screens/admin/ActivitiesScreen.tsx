import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { ActivityLog } from '../../lib/types';

const ACTIVITY_TYPES = ['meal', 'nap', 'potty', 'mood', 'health', 'curriculum'] as const;
const actColors: Record<string, string> = { meal: '#10b981', nap: '#6366f1', potty: '#f59e0b', mood: '#ec4899', health: '#ef4444', curriculum: '#3b82f6' };

export default function ActivitiesScreen({ navigation }: any) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ child_id: '', type: 'meal', detail: '' });
  const [children, setChildren] = useState<{ id: string; full_name: string }[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const [actRes, childRes] = await Promise.all([
      supabase.from('activity_logs').select('*, child:children(full_name)').order('logged_at', { ascending: false }).limit(50),
      supabase.from('children').select('id, full_name').order('full_name'),
    ]);
    setActivities(actRes.data || []);
    setChildren(childRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async () => {
    if (!form.child_id) { Alert.alert('Error', 'Select a child'); return; }
    setSaving(true);
    await supabase.from('activity_logs').insert({ child_id: form.child_id, type: form.type, detail: form.detail || null });
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete', 'Delete this activity?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('activity_logs').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Activities" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: () => setShowForm(true) }} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={activities} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.typeDot, { backgroundColor: actColors[item.type] || '#71717a' }]} />
              <View style={styles.cardInfo}>
                <Text style={styles.childName}>{(item as any).child?.full_name || '—'}</Text>
                <Text style={styles.type}>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
                {item.detail && <Text style={styles.detail}>{item.detail}</Text>}
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}><Ionicons name="trash" size={16} color="#ef4444" /></TouchableOpacity>
            </View>
          )} ListEmptyComponent={<EmptyState icon="book-outline" title="No activities logged" />} />
        )}
      </View>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Log Activity</Text>
            <View style={styles.typeRow}>
              {ACTIVITY_TYPES.map(t => (
                <TouchableOpacity key={t} style={[styles.typeChip, form.type === t && { backgroundColor: actColors[t] }]} onPress={() => setForm({ ...form, type: t })}>
                  <Text style={[styles.typeChipText, form.type === t && { color: '#fff' }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.childPicker}>
              {children.map(c => (
                <TouchableOpacity key={c.id} style={[styles.childBtn, form.child_id === c.id && styles.childBtnActive]} onPress={() => setForm({ ...form, child_id: c.id })}>
                  <Text style={[styles.childBtnText, form.child_id === c.id && { color: '#fff' }]}>{c.full_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} placeholder="Detail (optional)" value={form.detail} onChangeText={v => setForm({ ...form, detail: v })} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}><Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  typeDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  cardInfo: { flex: 1 },
  childName: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  type: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 1 },
  detail: { fontSize: 12, color: Colors.light.textMuted, marginTop: 2 },
  iconBtn: { padding: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f4f4f5' },
  typeChipText: { fontSize: 11, fontWeight: '600', color: Colors.light.textSecondary },
  childPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  childBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f4f4f5' },
  childBtnActive: { backgroundColor: Colors.light.primary },
  childBtnText: { fontSize: 12, fontWeight: '600', color: Colors.light.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 10, padding: 12, fontSize: 14 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', color: Colors.light.text },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.light.success, alignItems: 'center' },
  saveBtnText: { fontWeight: '700', color: '#fff' },
});
