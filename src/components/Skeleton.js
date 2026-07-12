import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Skeleton({ style }) {
  const { colors } = useTheme();
  return <View style={[styles.skeleton, { backgroundColor: colors.border }, style]} />;
}

const styles = StyleSheet.create({
  skeleton: { opacity: 0.5 }
});