import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Input({ style, ...props }) {
  const { colors } = useTheme();
  return <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }, style]} placeholderTextColor={colors.textSecondary} {...props} />;
}

const styles = StyleSheet.create({
  input: { height: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, marginBottom: 12 }
});