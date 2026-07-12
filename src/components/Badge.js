import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Badge({ count }) {
  const { colors } = useTheme();
  if (!count || count <= 0) return null;
  return (
    <View style={[styles.badge, { backgroundColor: colors.error }]}>
      <Text style={styles.text}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { minWidth: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  text: { color: '#FFF', fontSize: 11, fontWeight: 'bold' }
});