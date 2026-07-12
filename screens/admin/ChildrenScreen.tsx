import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';
import { Child } from '../../lib/types';

export default function ChildrenScreen({ navigation }: any) {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: '', date_of_birth: '', monthly_fee: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('children').select('*, parent:profiles!children_parent_id_fkey(full_name)').order('full_name');
    setChildren(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = children.filter(c => c.full_name.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditingId(null); setForm({ full_name: '', date_of_birth: '', monthly_fee: '', notes: '' }); setShowForm(true); };
  const openEdit = (c: Child) => { setEditingId(c.id); setForm({ full_name: c.full_name, date_of_birth: c.date_of_birth, monthly_fee: String(c.monthly_fee), notes: c.notes || '' }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.full_name || !form.date_of_birth) return;
    setSaving(true);
    const payload = { full_name: form.full_name, date_of_birth: form.date_of_birth, monthly_fee: Number(form.monthly_fee) || 0, notes: form.notes || null };
    if (editingId) { await supabase.from('children').update(payload).eq('id', editingId); }
    else { await supabase.from('children').insert(payload); }
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('children').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Children" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: openCreate }} />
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
                <Text style={styles.detail}>DOB: {item.date_of_birth}</Text>
                <Text style={styles.fee}>{formatAmount(item.monthly_fee)}/mo</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Ionicons name="pencil" size={18} color="#6366f1" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.full_name)} style={styles.iconBtn}><Ionicons name="trash" size={18} color="#ef4444" /></TouchableOpacity>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="happy-outline" title="No children found" />} />
        )}
      </View>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Child' : 'New Child'}</Text>
            <TextInput style={styles.input} placeholder="Full name" value={form.full_name} onChangeText={v => setForm({ ...form, full_name: v })} />
            <TextInput style={styles.input} placeholder="Date of birth (YYYY-MM-DD)" value={form.date_of_birth} onChangeText={v => setForm({ ...form, date_of_birth: v })} />
            <TextInput style={styles.input} placeholder="Monthly fee" value={form.monthly_fee} onChangeText={v => setForm({ ...form, monthly_fee: v })} keyboardType="numeric" />
            <TextInput style={[styles.input, { height: 80 }]} placeholder="Notes" value={form.notes} onChangeText={v => setForm({ ...form, notes: v })} multiline />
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
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, marginLeft: 8 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary },
  fee: { fontSize: 13, fontWeight: '600', color: Colors.light.success, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  input: { borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 10, padding: 12, fontSize: 14 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', color: Colors.light.text },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.light.success, alignItems: 'center' },
  saveBtnText: { fontWeight: '700', color: '#fff' },
});
