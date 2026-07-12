import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';

interface HeaderProps {
  title: string;
  onMenuPress?: () => void;
  rightAction?: { icon: string; onPress: () => void };
}

export function Header({ title, onMenuPress, rightAction }: HeaderProps) {
  return (
    <View style={styles.header}>
      {onMenuPress ? (
        <TouchableOpacity onPress={onMenuPress} style={styles.menuBtn}>
          <Ionicons name="menu" size={24} color={Colors.light.text} />
        </TouchableOpacity>
      ) : <View style={{ width: 44 }} />}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {rightAction ? (
        <TouchableOpacity onPress={rightAction.onPress} style={styles.menuBtn}>
          <Ionicons name={rightAction.icon as any} size={22} color={Colors.light.text} />
        </TouchableOpacity>
      ) : <View style={{ width: 44 }} />}
    </View>
  );
}

interface StatCardProps {
  icon: string;
  iconColor?: string;
  value: string;
  label: string;
}

export function StatCard({ icon, iconColor = '#6366f1', value, label }: StatCardProps) {
  return (
    <View style={statStyles.card}>
      <View style={[statStyles.iconWrap, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon as any} size={22} color={iconColor} />
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <View style={emptyStyles.container}>
      <Ionicons name={icon as any} size={48} color="#d4d4d8" />
      <Text style={emptyStyles.title}>{title}</Text>
      {subtitle && <Text style={emptyStyles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

interface RoleBadgeProps {
  role: string;
}

const roleColors: Record<string, { bg: string; text: string }> = {
  admin: { bg: Colors.light.adminBg, text: Colors.light.admin },
  manager: { bg: Colors.light.managerBg, text: Colors.light.manager },
  teacher: { bg: Colors.light.teacherBg, text: Colors.light.teacher },
  caregiver: { bg: Colors.light.caregiverBg, text: Colors.light.caregiver },
  parent: { bg: Colors.light.parentBg, text: Colors.light.parent },
};

export function RoleBadge({ role }: RoleBadgeProps) {
  const colors = roleColors[role] || roleColors.parent;
  return (
    <View style={[badgeStyles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[badgeStyles.text, { color: colors.text }]}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: Colors.light.surfaceBorder,
  },
  menuBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: Colors.light.text, flex: 1, textAlign: 'center' },
});

const statStyles = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1,
    borderColor: Colors.light.surfaceBorder,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  value: { fontSize: 24, fontWeight: '800', color: Colors.light.text },
  label: { fontSize: 12, color: Colors.light.textSecondary, marginTop: 2 },
});

const emptyStyles = StyleSheet.create({
  container: { alignItems: 'center', padding: 40 },
  title: { fontSize: 16, fontWeight: '600', color: Colors.light.textSecondary, marginTop: 12 },
  subtitle: { fontSize: 13, color: Colors.light.textMuted, marginTop: 4, textAlign: 'center' },
});

const badgeStyles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  text: { fontSize: 11, fontWeight: '700' },
});
