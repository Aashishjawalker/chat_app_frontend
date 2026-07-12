import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';

export default function ChatScreen() {
  const route = useRoute();
  const { friend } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const flatListRef = useRef(null);
  const { user } = useAuth();
  const { colors } = useTheme();
  const { socket, typingUsers, sendTyping, sendReadReceipt } = useSocket();
  const typingTimeoutRef = useRef(null);

  const fetchMessages = async (pageNum = 1, append = false) => {
    try {
      const res = await api.get(`/messages/${friend._id}?page=${pageNum}&limit=30`);
      if (res.data.length < 30) setHasMore(false);
      
      if (append) {
        setMessages(prev => [...res.data, ...prev]);
      } else {
        setMessages(res.data);
        res.data.forEach(msg => {
          if ((msg.receiver === user._id || msg.receiver._id === user._id) && msg.status !== 'read') {
            sendReadReceipt(msg._id, msg.sender._id || msg.sender);
          }
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    const handleNewMessage = (message) => {
      const senderId = message.sender._id || message.sender;
      const receiverId = message.receiver._id || message.receiver;
      if ((senderId === friend._id && receiverId === user._id) ||
          (senderId === user._id && receiverId === friend._id)) {
        setMessages(prev => [...prev, message]);
        if (senderId === friend._id) sendReadReceipt(message._id, senderId);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    };
    
    const handleEdited = (message) => {
      setMessages(prev => prev.map(m => m._id === message._id ? message : m));
    };
    
    const handleDeleted = ({ messageId }) => {
      setMessages(prev => prev.map(m => m._id === messageId ? { ...m, isDeleted: true, content: 'This message was deleted' } : m));
    };
    
    const handleReaction = (message) => {
      setMessages(prev => prev.map(m => m._id === message._id ? message : m));
    };
    
    socket.on('new_message', handleNewMessage);
    socket.on('message_edited', handleEdited);
    socket.on('message_deleted', handleDeleted);
    socket.on('message_reaction', handleReaction);
    
    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('message_edited', handleEdited);
      socket.off('message_deleted', handleDeleted);
      socket.off('message_reaction', handleReaction);
    };
  }, [socket, friend._id, user._id]);

  const handleSend = async () => {
    if (!text.trim()) return;
    setText('');
    try {
      await api.post('/messages', { receiverId: friend._id, content: text.trim() });
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = (value) => {
    setText(value);
    sendTyping(friend._id, true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => sendTyping(friend._id, false), 2000);
  };

  const loadMore = () => {
    if (!hasMore || loading) return;
    const next = page + 1;
    setPage(next);
    fetchMessages(next, true);
  };

  const renderMessage = ({ item }) => (
    <ChatBubble message={item} isMe={(item.sender._id || item.sender) === user._id} />
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item._id}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{ padding: 16 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />
      
      {typingUsers[friend._id] && <TypingIndicator username={friend.username} />}
      
      <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
          value={text}
          onChangeText={handleTyping}
          placeholder="Type a message..."
          placeholderTextColor={colors.textSecondary}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, { backgroundColor: colors.primary }]}
          onPress={handleSend}
          disabled={!text.trim()}
        >
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 100 },
  sendButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  sendText: { color: '#FFF', fontSize: 18 }
});