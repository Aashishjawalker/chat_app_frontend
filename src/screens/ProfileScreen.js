import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from '../components/Avatar';
import Button from '../components/Button';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isDark, colors, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Avatar uri={user?.avatar} size={100} />
        <Text style={[styles.name, { color: colors.text }]}>{user?.username}</Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
      </View>
      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={{ color: colors.text }}>Dark Mode</Text>
          <Switch value={isDark} onValueChange={toggleTheme} />
        </View>
      </View>
      <Button title="Logout" onPress={logout} variant="danger" style={{ marginTop: 24, marginHorizontal: 16 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', padding: 32, marginBottom: 16 },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 16 },
  email: { fontSize: 14, marginTop: 4 },
  section: { marginHorizontal: 16, borderRadius: 12, borderWidth: 1, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});