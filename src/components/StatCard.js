import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStyles } from '../theme';
import { fmt } from '../utils/format';

export default function StatCard({ icon, color, label, value, unit, progress, caption, onUpdate, children }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.card}>
      <View style={s.head}>
        <View style={[s.icon, { backgroundColor: color + '22' }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={s.label}>{label}</Text>
        <Pressable onPress={onUpdate} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Update ${label}`}>
          <Text style={s.update}>Update</Text>
        </Pressable>
      </View>
      <Text style={s.value}>
        {fmt(value)} <Text style={s.unit}>{unit}</Text>
      </Text>
      {progress !== undefined && (
        <>
          <View style={s.track}>
            <View style={[s.fill, { width: `${Math.min(100, progress)}%`, backgroundColor: color }]} />
          </View>
          <Text style={s.caption}>{caption}</Text>
        </>
      )}
      {children}
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    card: { backgroundColor: c.card, borderRadius: 16, padding: 16, marginBottom: 14, elevation: 2 },
    head: { flexDirection: 'row', alignItems: 'center' },
    icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    label: { flex: 1, fontSize: 15, color: c.muted },
    update: { color: c.primary, fontWeight: '600', fontSize: 15 },
    value: { fontSize: 32, fontWeight: '700', color: c.text, marginTop: 10 },
    unit: { fontSize: 16, fontWeight: '400', color: c.muted },
    track: { height: 8, backgroundColor: c.track, borderRadius: 4, marginTop: 12, overflow: 'hidden' },
    fill: { height: 8, borderRadius: 4 },
    caption: { fontSize: 13, color: c.muted, marginTop: 6 },
  });
