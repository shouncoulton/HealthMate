import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import SegmentedControl from '../components/SegmentedControl';
import { useStyles, useTheme } from '../theme';

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { mode, setMode } = useTheme();
  const s = useStyles(makeStyles);

  return (
    <ScrollView contentContainerStyle={s.content}>
      <Text style={s.heading}>Appearance</Text>
      <View style={s.card}>
        <SegmentedControl options={THEME_OPTIONS} value={mode} onChange={setMode} />
        <Text style={s.caption}>"System" follows your phone's dark mode setting.</Text>
      </View>
    </ScrollView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    content: { padding: 16, paddingBottom: 32 },
    heading: { fontSize: 14, fontWeight: '700', color: c.muted, marginTop: 8, marginBottom: 8, textTransform: 'uppercase' },
    card: { backgroundColor: c.card, borderRadius: 16, padding: 16, marginBottom: 16, elevation: 1 },
    caption: { color: c.muted, marginTop: 12 },
  });
