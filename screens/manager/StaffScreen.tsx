import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, RoleBadge, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

export default function StaffScreen({ navigation }: any) {
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'teacher', phone: '', shift_start: '08:00', shift_end: '16:00' });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('staff').select('*, profile:profiles!staff_profile_id_fkey(id, full_name, role, phone)').order('created_at');
    setStaff(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setEditingId(null); setForm({ full_name: '', email: '', password: '', role: 'teacher', phone: '', shift_start: '08:00', shift_end: '16:00' }); setShowForm(true); };
  const openEdit = (s: any) => { setEditingId(s.id); setForm({ full_name: s.profile?.full_name || '', email: '', password: '', role: s.role, phone: s.profile?.phone || '', shift_start: s.shift_start, shift_end: s.shift_end }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.full_name) return;
    setSaving(true);
    const payload = { role: form.role, shift_start: form.shift_start, shift_end: form.shift_end };
    if (editingId) { await supabase.from('staff').update(payload).eq('id', editingId); }
    else {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.full_name, role: form.role } },
      });
      if (authError) { Alert.alert('Error', authError.message); setSaving(false); return; }
    }
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Remove this staff member?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('staff').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Staff" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: openCreate }} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={staff} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.profile?.full_name || '—'}</Text>
                <RoleBadge role={item.role} />
                <Text style={styles.detail}>Shift: {item.shift_start} – {item.shift_end}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Ionicons name="pencil" size={18} color="#6366f1" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}><Ionicons name="trash" size={18} color="#ef4444" /></TouchableOpacity>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="people-outline" title="No staff found" />} />
        )}
      </View>
      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Staff' : 'Add Staff'}</Text>
            {!editingId && <TextInput style={styles.input} placeholder="Full name" value={form.full_name} onChangeText={v => setForm({ ...form, full_name: v })} />}
            {!editingId && <TextInput style={styles.input} placeholder="Email" value={form.email} onChangeText={v => setForm({ ...form, email: v })} keyboardType="email-address" />}
            {!editingId && <TextInput style={styles.input} placeholder="Password (min 6)" value={form.password} onChangeText={v => setForm({ ...form, password: v })} secureTextEntry />}
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Shift start" value={form.shift_start} onChangeText={v => setForm({ ...form, shift_start: v })} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Shift end" value={form.shift_end} onChangeText={v => setForm({ ...form, shift_end: v })} />
            </View>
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
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  cardInfo: { flex: 1, gap: 4 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 12, color: Colors.light.textSecondary },
  actions: { flexDirection: 'row', gap: 4 },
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
