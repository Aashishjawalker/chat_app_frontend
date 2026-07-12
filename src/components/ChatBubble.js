import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import MessageReactions from './MessageReactions';

export default function ChatBubble({ message, isMe }) {
  const { colors } = useTheme();
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  return (
    <View style={[styles.container, isMe ? styles.right : styles.left]}>
      <View style={[styles.bubble, { backgroundColor: isMe ? colors.bubbleMe : colors.bubbleOther, borderBottomRightRadius: isMe ? 4 : 16, borderBottomLeftRadius: isMe ? 16 : 4 }]}>
        <Text style={{ color: isMe ? colors.bubbleMeText : colors.bubbleOtherText, fontSize: 15 }}>{message.content}</Text>
        <View style={styles.meta}>
          <Text style={[styles.time, { color: isMe ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>{time}</Text>
          {isMe && <Text style={[styles.status, { color: isMe ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>{message.status === 'read' ? '✓✓' : message.status === 'delivered' ? '✓✓' : '✓'}</Text>}
        </View>
      </View>
      <MessageReactions reactions={message.reactions} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 4, maxWidth: '80%' },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end' },
  bubble: { padding: 12, borderRadius: 16 },
  meta: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 4 },
  time: { fontSize: 11, marginRight: 4 },
  status: { fontSize: 11 }
});