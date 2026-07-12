import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
const priorityColors: Record<string, string> = { low: '#71717a', medium: '#3b82f6', high: '#f59e0b', urgent: '#ef4444' };

export default function TasksScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_time: '' });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase.from('tasks').select('*').eq('due_date', today).order('due_time');
    setTasks(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleDone = async (id: string, done: boolean) => {
    await supabase.from('tasks').update({ done: !done }).eq('id', id);
    fetchData();
  };

  const handleSave = async () => {
    if (!form.title) return;
    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);
    await supabase.from('tasks').insert({ title: form.title, description: form.description || null, priority: form.priority, due_date: today, due_time: form.due_time || null });
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete', 'Delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('tasks').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Tasks" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: () => setShowForm(true) }} />
      <View style={styles.content}>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={tasks} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity onPress={() => toggleDone(item.id, item.done)} style={styles.checkBtn}>
                <Ionicons name={item.done ? 'checkbox' : 'square-outline'} size={22} color={item.done ? '#10b981' : '#d4d4d8'} />
              </TouchableOpacity>
              <View style={styles.cardInfo}>
                <Text style={[styles.title, item.done && styles.titleDone]}>{item.title}</Text>
                <View style={styles.meta}>
                  <View style={[styles.priorityBadge, { backgroundColor: priorityColors[item.priority] + '20' }]}>
                    <Text style={[styles.priorityText, { color: priorityColors[item.priority] }]}>{item.priority}</Text>
                  </View>
                  {item.due_time && <Text style={styles.time}>{item.due_time}</Text>}
                </View>
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}><Ionicons name="trash" size={16} color="#ef4444" /></TouchableOpacity>
            </View>
          )} ListEmptyComponent={<EmptyState icon="checkbox-outline" title="No tasks for today" />} />
        )}
      </View>
      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Task</Text>
            <TextInput style={styles.input} placeholder="Task title" value={form.title} onChangeText={v => setForm({ ...form, title: v })} />
            <TextInput style={styles.input} placeholder="Description (optional)" value={form.description} onChangeText={v => setForm({ ...form, description: v })} />
            <TextInput style={styles.input} placeholder="Due time (HH:MM)" value={form.due_time} onChangeText={v => setForm({ ...form, due_time: v })} />
            <View style={styles.priorityRow}>
              {PRIORITIES.map(p => (
                <TouchableOpacity key={p} style={[styles.priorityChip, form.priority === p && { backgroundColor: priorityColors[p] }]} onPress={() => setForm({ ...form, priority: p })}>
                  <Text style={[styles.priorityChipText, form.priority === p && { color: '#fff' }]}>{p}</Text>
                </TouchableOpacity>
              ))}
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
  checkBtn: { padding: 4, marginRight: 10 },
  cardInfo: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  titleDone: { textDecorationLine: 'line-through', color: Colors.light.textMuted },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  priorityText: { fontSize: 10, fontWeight: '700' },
  time: { fontSize: 11, color: Colors.light.textSecondary },
  iconBtn: { padding: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  input: { borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 10, padding: 12, fontSize: 14 },
  priorityRow: { flexDirection: 'row', gap: 6 },
  priorityChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f4f4f5' },
  priorityChipText: { fontSize: 11, fontWeight: '600', color: Colors.light.textSecondary },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', color: Colors.light.text },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.light.success, alignItems: 'center' },
  saveBtnText: { fontWeight: '700', color: '#fff' },
});
