import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, RoleBadge, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { Profile } from '../../lib/types';

const USER_ROLES = ['teacher', 'caregiver', 'parent', 'manager', 'admin'] as const;

export default function UsersScreen({ navigation }: any) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ email: '', password: '', full_name: '', role: 'teacher', phone: '' });
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').order('full_name');
    setUsers(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = users.filter(u => u.full_name.toLowerCase().includes(search.toLowerCase()) || u.role.includes(search.toLowerCase()));

  const openCreate = (role?: string) => { setEditingId(null); setForm({ email: '', password: '', full_name: '', role: role || 'teacher', phone: '' }); setShowForm(true); };
  const openEdit = (u: Profile) => { setEditingId(u.id); setForm({ email: '', password: '', full_name: u.full_name, role: u.role, phone: u.phone || '' }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.full_name) return;
    setSaving(true);
    if (editingId) {
      await supabase.from('profiles').update({ full_name: form.full_name, role: form.role, phone: form.phone || null }).eq('id', editingId);
    } else {
      if (!form.email || !form.password) { Alert.alert('Error', 'Email and password required'); setSaving(false); return; }
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.full_name, role: form.role } },
      });
      if (authError) { Alert.alert('Error', authError.message); setSaving(false); return; }
    }
    setSaving(false); setShowForm(false); fetchUsers();
  };

  const handleDelete = async (id: string, name: string) => {
    Alert.alert('Delete', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('staff').delete().eq('profile_id', id); await supabase.from('profiles').delete().eq('id', id); fetchUsers(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Users Management" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: () => openCreate() }} />
      <View style={styles.content}>
        <View style={styles.buttonRow}>
          {(['teacher', 'manager', 'caregiver', 'parent'] as const).map(r => (
            <TouchableOpacity key={r} style={[styles.roleBtn, { backgroundColor: Colors.light[r] + '20' }]} onPress={() => openCreate(r)}>
              <Text style={[styles.roleBtnText, { color: Colors.light[r] }]}>+ {r.charAt(0).toUpperCase() + r.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#a1a1aa" />
          <TextInput style={styles.searchInput} placeholder="Search users..." value={search} onChangeText={setSearch} />
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={filtered} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.full_name}</Text>
                <RoleBadge role={item.role} />
                {item.phone && <Text style={styles.userPhone}>{item.phone}</Text>}
              </View>
              <View style={styles.userActions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Ionicons name="pencil" size={18} color="#6366f1" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.full_name)} style={styles.iconBtn}><Ionicons name="trash" size={18} color="#ef4444" /></TouchableOpacity>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="people-outline" title="No users found" />} />
        )}
      </View>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit User' : 'New User'}</Text>
            <TextInput style={styles.input} placeholder="Full name" value={form.full_name} onChangeText={v => setForm({ ...form, full_name: v })} />
            {!editingId && <TextInput style={styles.input} placeholder="Email" value={form.email} onChangeText={v => setForm({ ...form, email: v })} keyboardType="email-address" />}
            {!editingId && <TextInput style={styles.input} placeholder="Password (min 6)" value={form.password} onChangeText={v => setForm({ ...form, password: v })} secureTextEntry />}
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Phone" value={form.phone} onChangeText={v => setForm({ ...form, phone: v })} />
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
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  roleBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  roleBtnText: { fontSize: 12, fontWeight: '700' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, marginLeft: 8 },
  userCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  userInfo: { flex: 1, gap: 4 },
  userName: { fontSize: 15, fontWeight: '700', color: Colors.light.text },
  userPhone: { fontSize: 12, color: Colors.light.textSecondary },
  userActions: { flexDirection: 'row', gap: 4 },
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
