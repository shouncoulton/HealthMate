import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useStyles } from '../theme';

export default function SegmentedControl({ options, value, onChange }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.wrap}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={String(o.value)} style={[s.seg, active && s.active]} onPress={() => onChange(o.value)}
            accessibilityRole="button" accessibilityState={{ selected: active }}>
            <Text style={[s.txt, active && s.txtActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    wrap: { flexDirection: 'row', backgroundColor: c.track, borderRadius: 12, padding: 3 },
    seg: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
    active: { backgroundColor: c.primary },
    txt: { color: c.muted, fontWeight: '600' },
    txtActive: { color: c.onPrimary },
  });
