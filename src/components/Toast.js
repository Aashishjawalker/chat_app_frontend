import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

let toastRef = null;
export const showToast = (message, type = 'error') => toastRef?.show(message, type);

export default function Toast() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState('error');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { colors } = useTheme();

  useEffect(() => {
    toastRef = {
      show: (msg, t) => {
        setMessage(msg); setType(t); setVisible(true);
        Animated.sequence([
          Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.delay(3000),
          Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true })
        ]).start(() => setVisible(false));
      }
    };
  }, []);

  if (!visible) return null;
  const bgColors = { error: colors.error, success: colors.success, warning: colors.warning };

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColors[type], opacity: fadeAnim }]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 50, left: 16, right: 16, padding: 16, borderRadius: 12, zIndex: 1000 },
  text: { color: '#FFF', fontWeight: '600', textAlign: 'center' }
});