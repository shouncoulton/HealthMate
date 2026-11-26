import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useStyles } from '../theme';

const PLOT_H = 170;
const VALUE_H = 18;

const short = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '')}k` : String(Math.round(n)));

export default function WeeklyChart({ data, color, goal }) {
  const s = useStyles(makeStyles);
  const max = Math.max(1, goal || 0, ...data.map((d) => d.value));
  const barArea = PLOT_H - VALUE_H;
  return (
    <View>
      <View style={s.plot}>
        {goal ? <View style={[s.goal, { bottom: (goal / max) * barArea }]} /> : null}
        {data.map((d, i) => (
          <View key={i} style={s.col}>
            <Text style={s.val}>{d.value > 0 ? short(d.value) : ''}</Text>
            <View style={[s.bar, { height: d.value > 0 ? Math.max(4, (d.value / max) * barArea) : 0, backgroundColor: color }]} />
          </View>
        ))}
      </View>
      <View style={s.labels}>
        {data.map((d, i) => <Text key={i} style={s.lbl}>{d.label}</Text>)}
      </View>
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    plot: { height: PLOT_H, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: c.border },
    col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: PLOT_H },
    val: { fontSize: 11, color: c.muted, height: VALUE_H },
    bar: { width: '60%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
    goal: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: c.muted, opacity: 0.6 },
    labels: { flexDirection: 'row', marginTop: 6 },
    lbl: { flex: 1, textAlign: 'center', fontSize: 12, color: c.muted },
  });
