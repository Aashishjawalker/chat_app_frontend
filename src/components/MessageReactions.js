import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MessageReactions({ reactions }) {
  if (!reactions || reactions.length === 0) return null;
  return (
    <View style={styles.container}>
      {reactions.map((reaction, index) => (
        <View key={index} style={styles.reaction}><Text>{reaction.emoji}</Text></View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', marginTop: 2, flexWrap: 'wrap' },
  reaction: { backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 8, padding: 2, marginRight: 2 }
});