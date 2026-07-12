import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import Avatar from '../components/Avatar';
import Button from '../components/Button';

export default function FriendRequestsScreen() {
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [activeTab, setActiveTab] = useState('incoming');
  const [loading, setLoading] = useState({});
  const { colors } = useTheme();

  const fetchRequests = async () => {
    try {
      const res = await api.get('/friend-requests');
      setRequests(res.data);
    } catch (err) { console.error(err); }
  };

  useFocusEffect(useCallback(() => { fetchRequests(); }, []));

  const handleAccept = async (id) => {
    setLoading(prev => ({ ...prev, [id]: 'accept' }));
    try { await api.put(`/friend-requests/${id}/accept`); fetchRequests(); }
    catch (err) { alert(err.response?.data?.message); }
    finally { setLoading(prev => ({ ...prev, [id]: null })); }
  };

  const handleReject = async (id) => {
    setLoading(prev => ({ ...prev, [id]: 'reject' }));
    try { await api.put(`/friend-requests/${id}/reject`); fetchRequests(); }
    catch (err) { alert(err.response?.data?.message); }
    finally { setLoading(prev => ({ ...prev, [id]: null })); }
  };

  const data = activeTab === 'incoming' ? requests.incoming : requests.outgoing;

  const renderItem = ({ item }) => {
    const person = activeTab === 'incoming' ? item.sender : item.receiver;
    return (
      <View style={[styles.item, { borderBottomColor: colors.border }]}>
        <Avatar uri={person.avatar} size={48} />
        <View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{person.username}</Text></View>
        {activeTab === 'incoming' ? (
          <View style={styles.actions}>
            <Button title="Accept" onPress={() => handleAccept(item._id)} loading={loading[item._id] === 'accept'} size="small" style={{ marginRight: 8 }} />
            <Button title="Reject" onPress={() => handleReject(item._id)} loading={loading[item._id] === 'reject'} size="small" variant="secondary" />
          </View>
        ) : <Text style={{ color: colors.textSecondary }}>Pending...</Text>}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.tabs}>
        {['incoming', 'outgoing'].map(tab => (
          <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, { color: activeTab === tab ? colors.primary : colors.textSecondary }]}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList data={data} renderItem={renderItem} keyExtractor={item => item._id} ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No {activeTab} requests</Text>} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  tabText: { fontSize: 14, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row' },
  empty: { textAlign: 'center', marginTop: 60 }
});