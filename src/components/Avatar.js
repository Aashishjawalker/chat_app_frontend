import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Avatar({ uri, size = 48, status }) {
  const { colors } = useTheme();
  const initials = '??';

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {uri ? (
        <Image source={{ uri }} style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]} />
      ) : (
        <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }]}>
          <Text style={[styles.text, { fontSize: size / 2.5 }]}>{initials}</Text>
        </View>
      )}
      {status && (
        <View style={[styles.status, { backgroundColor: status === 'online' ? colors.success : colors.textSecondary, width: size / 4, height: size / 4, borderRadius: size / 8, borderWidth: 2, borderColor: colors.background }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative' },
  image: { backgroundColor: '#E5E7EB' },
  fallback: { justifyContent: 'center', alignItems: 'center' },
  text: { color: '#FFF', fontWeight: 'bold' },
  status: { position: 'absolute', bottom: 0, right: 0 }
});