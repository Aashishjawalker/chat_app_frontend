import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemTheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemTheme === 'dark');

  useEffect(() => {
    setIsDark(systemTheme === 'dark');
  }, [systemTheme]);

  const theme = {
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme: () => setIsDark(!isDark)
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

const lightColors = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  primary: '#6366F1',
  text: '#1F2937',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  bubbleMe: '#6366F1',
  bubbleOther: '#F3F4F6',
  bubbleMeText: '#FFFFFF',
  bubbleOtherText: '#1F2937'
};

const darkColors = {
  background: '#111827',
  surface: '#1F2937',
  primary: '#818CF8',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  border: '#374151',
  success: '#34D399',
  error: '#F87171',
  warning: '#FBBF24',
  bubbleMe: '#818CF8',
  bubbleOther: '#374151',
  bubbleMeText: '#FFFFFF',
  bubbleOtherText: '#F9FAFB'
};