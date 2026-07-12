import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { Class } from '../../lib/types';

export default function ClassesScreen({ navigation }: any) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', min_age_months: '', max_age_months: '', capacity: '15' });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('classes').select('*').order('name');
    setClasses(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setEditingId(null); setForm({ name: '', min_age_months: '', max_age_months: '', capacity: '15' }); setShowForm(true); };
  const openEdit = (c: Class) => { setEditingId(c.id); setForm({ name: c.name, min_age_months: String(c.min_age_months), max_age_months: String(c.max_age_months), capacity: String(c.capacity) }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    const payload = { name: form.name, min_age_months: Number(form.min_age_months) || 0, max_age_months: Number(form.max_age_months) || 12, capacity: Number(form.capacity) || 15 };
    if (editingId) { await supabase.from('classes').update(payload).eq('id', editingId); }
    else { await supabase.from('classes').insert(payload); }
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete', `Delete class "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('classes').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Classes" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: openCreate }} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={classes} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.detail}>Ages: {item.min_age_months}–{item.max_age_months} months</Text>
                <Text style={styles.capacity}>Capacity: {item.capacity}</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Ionicons name="pencil" size={18} color="#6366f1" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={styles.iconBtn}><Ionicons name="trash" size={18} color="#ef4444" /></TouchableOpacity>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="school-outline" title="No classes found" />} />
        )}
      </View>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Class' : 'New Class'}</Text>
            <TextInput style={styles.input} placeholder="Class name" value={form.name} onChangeText={v => setForm({ ...form, name: v })} />
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Min age (months)" value={form.min_age_months} onChangeText={v => setForm({ ...form, min_age_months: v })} keyboardType="numeric" />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Max age (months)" value={form.max_age_months} onChangeText={v => setForm({ ...form, max_age_months: v })} keyboardType="numeric" />
            </View>
            <TextInput style={styles.input} placeholder="Capacity" value={form.capacity} onChangeText={v => setForm({ ...form, capacity: v })} keyboardType="numeric" />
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
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary },
  capacity: { fontSize: 12, color: Colors.light.textMuted },
  cardActions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  input: { borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 10, padding: 12, fontSize: 14 },
  inputRow: { flexDirection: 'row', gap: 8 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', color: Colors.light.text },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.light.success, alignItems: 'center' },
  saveBtnText: { fontWeight: '700', color: '#fff' },
});
