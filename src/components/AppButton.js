import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useStyles, useTheme } from '../theme';

export default function AppButton({ title, onPress, variant = 'primary', small, style }) {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const outline = variant === 'outline';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.base, small && s.small, outline ? s.outline : s.primary, pressed && { opacity: 0.75 }, style]}
    >
      <Text style={[s.text, { color: outline ? colors.primary : colors.onPrimary }]}>{title}</Text>
    </Pressable>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    base: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    small: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
    primary: { backgroundColor: c.primary },
    outline: { borderWidth: 1.5, borderColor: c.primary },
    text: { fontSize: 16, fontWeight: '600' },
  });
