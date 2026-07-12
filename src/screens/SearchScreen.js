import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import Avatar from '../components/Avatar';
import Button from '../components/Button';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [requesting, setRequesting] = useState({});
  const { colors } = useTheme();
  const timeoutRef = useRef(null);

  const search = async (text) => {
    if (text.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await api.get(`/users/search?query=${encodeURIComponent(text)}`);
      setResults(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleChange = (text) => {
    setQuery(text);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => search(text), 300);
  };

  const sendRequest = async (userId) => {
    setRequesting(prev => ({ ...prev, [userId]: true }));
    try {
      await api.post(`/friend-requests/${userId}`);
      setResults(prev => prev.map(u => u._id === userId ? { ...u, requestSent: true } : u));
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
    finally { setRequesting(prev => ({ ...prev, [userId]: false })); }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.item, { borderBottomColor: colors.border }]}>
      <Avatar uri={item.avatar} size={48} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{item.username}</Text>
        <Text style={[styles.status, { color: colors.textSecondary }]}>{item.status}</Text>
      </View>
      <Button title={item.requestSent ? 'Sent' : 'Add'} onPress={() => sendRequest(item._id)} loading={requesting[item._id]} disabled={item.requestSent} size="small" />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput style={[styles.input, { color: colors.text }]} placeholder="Search users..." placeholderTextColor={colors.textSecondary} value={query} onChangeText={handleChange} autoCapitalize="none" />
      </View>
      {loading && <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />}
      <FlatList data={results} renderItem={renderItem} keyExtractor={item => item._id} ListEmptyComponent={!loading && query.length > 1 ? <Text style={[styles.empty, { color: colors.textSecondary }]}>No users found</Text> : null} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBox: { margin: 16, borderRadius: 12, borderWidth: 1, paddingHorizontal: 16 },
  input: { height: 48, fontSize: 16 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '600' },
  status: { fontSize: 13, marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 40 }
});