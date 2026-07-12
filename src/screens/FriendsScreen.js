import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import Avatar from '../components/Avatar';

export default function FriendsScreen() {
  const [friends, setFriends] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { socket } = useSocket();

  const fetchFriends = async () => {
    try {
      const res = await api.get('/friend-requests/list');
      setFriends(res.data);
    } catch (err) { console.error(err); }
    finally { setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchFriends(); }, []));

  useEffect(() => {
    if (!socket) return;
    socket.on('user_presence', ({ userId, status }) => {
      setFriends(prev => prev.map(f => f._id === userId ? { ...f, status } : f));
    });
    return () => socket.off('user_presence');
  }, [socket]);

  const renderItem = ({ item }) => (
    <TouchableOpacity style={[styles.item, { borderBottomColor: colors.border }]} onPress={() => navigation.navigate('Chat', { friend: item })}>
      <Avatar uri={item.avatar} status={item.status} size={56} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{item.username}</Text>
        <Text style={[styles.status, { color: colors.textSecondary }]}>
          {item.status === 'online' ? 'Online' : `Last seen ${new Date(item.lastSeen).toLocaleDateString()}`}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TouchableOpacity style={[styles.requestsButton, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => navigation.navigate('FriendRequests')}>
        <Text style={{ color: colors.primary, fontWeight: '600' }}>View Friend Requests →</Text>
      </TouchableOpacity>
      <FlatList data={friends} renderItem={renderItem} keyExtractor={item => item._id} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFriends(); }} />} ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No friends yet. Search to add!</Text>} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  requestsButton: { margin: 16, padding: 16, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  info: { marginLeft: 12, flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  status: { fontSize: 13, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 60 }
});