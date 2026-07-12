import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Skeleton from '../components/Skeleton';

export default function ChatListScreen() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { socket, connected } = useSocket();

  const fetchConversations = async () => {
    try {
      const friendsRes = await api.get('/friend-requests/list');
      const friends = friendsRes.data;
      
      const convs = await Promise.all(friends.map(async (friend) => {
        const messagesRes = await api.get(`/messages/${friend._id}?limit=1`);
        const lastMessage = messagesRes.data[0];
        return { friend, lastMessage, unread: 0 };
      }));
      
      const sortedConvs = convs.sort((a, b) => {
        if (a.lastMessage && b.lastMessage) {
          return new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt);
        }
        if (a.lastMessage) return -1;
        if (b.lastMessage) return 1;
        return a.friend.username.localeCompare(b.friend.username);
      });
      setConversations(sortedConvs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchConversations(); }, []));

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = () => fetchConversations();
    socket.on('new_message', handleNewMessage);
    socket.on('message_read', handleNewMessage);
    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('message_read', handleNewMessage);
    };
  }, [socket]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.item, { borderBottomColor: colors.border }]}
      onPress={() => navigation.navigate('Chat', { friend: item.friend })}
    >
      <Avatar uri={item.friend.avatar} status={item.friend.status} size={56} />
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.friend.username}</Text>
          {item.lastMessage && (
            <Text style={[styles.time, { color: colors.textSecondary }]}>
              {new Date(item.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          )}
        </View>
        <View style={styles.row}>
          <Text style={[styles.preview, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.lastMessage 
              ? (item.lastMessage.isDeleted ? 'Message deleted' : item.lastMessage.content) 
              : 'No messages yet. Tap to chat!'}
          </Text>
          {item.unread > 0 && <Badge count={item.unread} />}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {[1, 2, 3].map(i => <Skeleton key={i} style={{ height: 72, marginHorizontal: 16, marginVertical: 8, borderRadius: 12 }} />)}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={conversations}
        renderItem={renderItem}
        keyExtractor={item => item.friend._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchConversations(); }} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: colors.textSecondary }}>No conversations yet</Text>
            <Text style={{ color: colors.primary, marginTop: 8 }} onPress={() => navigation.navigate('Search')}>
              Find friends to chat
            </Text>
          </View>
        }
      />
      {!connected && (
        <View style={[styles.banner, { backgroundColor: colors.warning + '20' }]}>
          <Text style={{ color: colors.warning }}>Reconnecting...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  info: { flex: 1, marginLeft: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '600', flex: 1 },
  time: { fontSize: 12, marginLeft: 8 },
  preview: { fontSize: 14, marginTop: 4, flex: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  banner: { padding: 8, alignItems: 'center' }
});