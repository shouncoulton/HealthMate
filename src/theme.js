import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { getSetting, setSetting } from './database/settingsRepository';

export const lightColors = {
  bg: '#F4F6FA', card: '#FFFFFF', text: '#14181F', muted: '#5F6B7A', border: '#D9DEE6', track: '#E3E8EF',
  primary: '#1E6FD9', onPrimary: '#FFFFFF', danger: '#D32F2F', overlay: 'rgba(0,0,0,0.45)',
  steps: '#2E9E5B', calories: '#F08A24', water: '#1E88E5',
};

export const darkColors = {
  bg: '#0F1319', card: '#1A2029', text: '#E8ECF2', muted: '#9AA6B5', border: '#2E3846', track: '#2A3340',
  primary: '#4C8DF6', onPrimary: '#0B1220', danger: '#EF6B6B', overlay: 'rgba(0,0,0,0.65)',
  steps: '#4CC380', calories: '#F5A04A', water: '#4DA6F2',
};

const ThemeContext = createContext({ colors: lightColors, isDark: false, mode: 'system', setMode: () => {} });

export function ThemeProvider({ children }) {
  const db = useSQLiteContext();
  const system = useColorScheme();
  const [mode, setModeState] = useState('system');

  useEffect(() => {
    getSetting(db, 'theme_mode', 'system').then(setModeState).catch(() => {});
  }, [db]);

  const setMode = useCallback(async (m) => {
    setModeState(m);
    try { await setSetting(db, 'theme_mode', m); } catch { /* keep UI choice even if save fails */ }
  }, [db]);

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const value = useMemo(
    () => ({ colors: isDark ? darkColors : lightColors, isDark, mode, setMode }),
    [isDark, mode, setMode]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

export function useStyles(factory) {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [colors, factory]);
}

export const makeUi = (c) =>
  StyleSheet.create({
    label: { fontSize: 14, fontWeight: '600', color: c.text, marginTop: 16, marginBottom: 6 },
    input: {
      backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: 12,
      paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: c.text,
    },
    error: { color: c.danger, marginTop: 12 },
  });
export const useUi = () => useStyles(makeUi);
