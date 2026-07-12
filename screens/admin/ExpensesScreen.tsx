import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Header, EmptyState } from '../../components/UIComponents';
import { Colors } from '../../lib/theme';
import { formatAmount } from '../../lib/currency';
import { Expense, ExpenseCategory } from '../../lib/types';

const CATEGORIES: ExpenseCategory[] = ['supplies', 'food', 'maintenance', 'utilities', 'rent', 'salaries', 'other'];
const catColors: Record<string, string> = { supplies: '#3b82f6', food: '#10b981', maintenance: '#f59e0b', utilities: '#06b6d4', rent: '#8b5cf6', salaries: '#ef4444', other: '#71717a' };

export default function ExpensesScreen({ navigation }: any) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ description: '', category: 'supplies' as ExpenseCategory, amount: '', expense_date: new Date().toISOString().slice(0, 10) });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await supabase.from('expenses').select('*').order('expense_date', { ascending: false });
    setExpenses((data || []).map(e => ({ ...e, amount: Number(e.amount) })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = expenses.filter(e => (e.description || '').toLowerCase().includes(search.toLowerCase()) || e.category.includes(search.toLowerCase()));
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const openCreate = () => { setEditingId(null); setForm({ description: '', category: 'supplies', amount: '', expense_date: new Date().toISOString().slice(0, 10) }); setShowForm(true); };
  const openEdit = (e: Expense) => { setEditingId(e.id); setForm({ description: e.description || '', category: e.category, amount: String(e.amount), expense_date: e.expense_date }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.description || !form.amount) return;
    setSaving(true);
    const payload = { description: form.description, category: form.category, amount: Number(form.amount), expense_date: form.expense_date };
    if (editingId) { await supabase.from('expenses').update(payload).eq('id', editingId); }
    else { await supabase.from('expenses').insert(payload); }
    setSaving(false); setShowForm(false); fetchData();
  };

  const handleDelete = (id: string, desc: string) => {
    Alert.alert('Delete', `Delete "${desc}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await supabase.from('expenses').delete().eq('id', id); fetchData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Expenses" onMenuPress={() => navigation.goBack()} rightAction={{ icon: 'add', onPress: openCreate }} />
      <View style={styles.content}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Expenses</Text>
          <Text style={styles.totalValue}>{formatAmount(total)}</Text>
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#a1a1aa" />
          <TextInput style={styles.searchInput} placeholder="Search expenses..." value={search} onChangeText={setSearch} />
        </View>
        {loading ? <ActivityIndicator style={{ marginTop: 40 }} /> : (
          <FlatList data={filtered} keyExtractor={i => i.id} renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.catDot, { backgroundColor: catColors[item.category] || '#71717a' }]} />
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.description || '—'}</Text>
                <Text style={styles.detail}>{item.category.charAt(0).toUpperCase() + item.category.slice(1)} · {item.expense_date}</Text>
              </View>
              <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}><Ionicons name="pencil" size={16} color="#6366f1" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.description || 'this')} style={styles.iconBtn}><Ionicons name="trash" size={16} color="#ef4444" /></TouchableOpacity>
              </View>
            </View>
          )} ListEmptyComponent={<EmptyState icon="wallet-outline" title="No expenses found" />} />
        )}
      </View>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Expense' : 'New Expense'}</Text>
            <TextInput style={styles.input} placeholder="Description" value={form.description} onChangeText={v => setForm({ ...form, description: v })} />
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Amount" value={form.amount} onChangeText={v => setForm({ ...form, amount: v })} keyboardType="numeric" />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Date" value={form.expense_date} onChangeText={v => setForm({ ...form, expense_date: v })} />
            </View>
            <View style={styles.catRow}>
              {CATEGORIES.map(c => (
                <TouchableOpacity key={c} style={[styles.catChip, form.category === c && { backgroundColor: catColors[c] }]} onPress={() => setForm({ ...form, category: c })}>
                  <Text style={[styles.catChipText, form.category === c && { color: '#fff' }]}>{c.charAt(0).toUpperCase() + c.slice(1)}</Text>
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
  totalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 12 },
  totalLabel: { fontSize: 13, color: Colors.light.textSecondary },
  totalValue: { fontSize: 24, fontWeight: '800', color: Colors.light.danger },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, marginLeft: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.surfaceBorder, marginBottom: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  cardInfo: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.light.text },
  detail: { fontSize: 11, color: Colors.light.textSecondary, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.light.danger, marginRight: 8 },
  cardActions: { gap: 2 },
  iconBtn: { padding: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  input: { borderWidth: 1, borderColor: Colors.light.surfaceBorder, borderRadius: 10, padding: 12, fontSize: 14 },
  inputRow: { flexDirection: 'row', gap: 8 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f4f4f5' },
  catChipText: { fontSize: 11, fontWeight: '600', color: Colors.light.textSecondary },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.light.surfaceBorder, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', color: Colors.light.text },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.light.success, alignItems: 'center' },
  saveBtnText: { fontWeight: '700', color: '#fff' },
});
