import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Button({ title, onPress, loading, disabled, size = 'medium', variant = 'primary', style }) {
  const { colors } = useTheme();
  const bgColors = { primary: colors.primary, secondary: colors.surface, danger: colors.error };
  const textColors = { primary: '#FFF', secondary: colors.text, danger: '#FFF' };
  const sizes = { small: { paddingVertical: 8, paddingHorizontal: 16 }, medium: { paddingVertical: 14, paddingHorizontal: 24 }, large: { paddingVertical: 16, paddingHorizontal: 32 } };

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={[styles.button, { backgroundColor: bgColors[variant] }, sizes[size], (disabled || loading) && styles.disabled, style]}>
      {loading ? <ActivityIndicator color={textColors[variant]} /> : <Text style={[styles.text, { color: textColors[variant], fontSize: size === 'small' ? 14 : 16 }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.6 },
  text: { fontWeight: '600' }
});