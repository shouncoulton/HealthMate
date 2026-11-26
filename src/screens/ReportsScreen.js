import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import SegmentedControl from '../components/SegmentedControl';
import WeeklyChart from '../components/WeeklyChart';
import { useStyles, useTheme } from '../theme';
import { METRICS, WATER_GOAL_ML } from '../models/healthRecord';
import { listRecords } from '../database/recordRepository';
import { addDays, daysEndingAt, shortDay, formatShort } from '../utils/date';
import { fmt } from '../utils/format';

const OPTIONS = [
  { value: 'steps', label: 'Steps' },
  { value: 'calories', label: 'Calories' },
  { value: 'water', label: 'Water' },
];

function Stat({ label, value, unit }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.stat}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statValue}>{fmt(value)}</Text>
      <Text style={s.statUnit}>{unit}</Text>
    </View>
  );
}

export default function ReportsScreen() {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const [metric, setMetric] = useState('water');
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState([]);

  const days = useMemo(() => daysEndingAt(addDays(new Date(), -7 * offset), 7), [offset]);

  const load = useCallback(async () => {
    try { setRows(await listRecords(db, days[0], days[6])); }
    catch { Alert.alert('Error', 'Could not load the report.'); }
  }, [db, days]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const byDate = useMemo(() => Object.fromEntries(rows.map((r) => [r.date, r])), [rows]);
  const data = days.map((d) => ({ label: shortDay(d), value: byDate[d] ? byDate[d][metric] : 0 }));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const logged = days.filter((d) => byDate[d]).length;
  const average = logged ? total / logged : 0;
  const best = Math.max(...data.map((d) => d.value));
  const goalDays = metric === 'water' ? data.filter((d) => d.value >= WATER_GOAL_ML).length : null;
  const m = METRICS[metric];

  return (
    <ScrollView contentContainerStyle={s.content}>
      <SegmentedControl options={OPTIONS} value={metric} onChange={setMetric} />

      <View style={s.nav}>
        <Pressable onPress={() => setOffset(offset + 1)} hitSlop={10} accessibilityLabel="Previous week">
          <Ionicons name="chevron-back" size={26} color={colors.primary} />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={s.range}>{formatShort(days[0])} - {formatShort(days[6])}</Text>
          <Text style={s.sub}>{offset === 0 ? 'Last 7 days' : `${offset} week${offset > 1 ? 's' : ''} ago`}</Text>
        </View>
        <Pressable disabled={offset === 0} onPress={() => setOffset(offset - 1)} hitSlop={10}
          style={{ opacity: offset === 0 ? 0.3 : 1 }} accessibilityLabel="Next week">
          <Ionicons name="chevron-forward" size={26} color={colors.primary} />
        </Pressable>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>{m.label} ({m.unit})</Text>
        <WeeklyChart data={data} color={colors[metric]} goal={metric === 'water' ? WATER_GOAL_ML : undefined} />
        {metric === 'water' && <Text style={s.note}>Line = {fmt(WATER_GOAL_ML)} ml daily goal</Text>}
      </View>

      <View style={s.stats}>
        <Stat label="Total" value={Math.round(total)} unit={m.unit} />
        <Stat label="Avg / logged day" value={Math.round(average)} unit={m.unit} />
        <Stat label="Best day" value={Math.round(best)} unit={m.unit} />
      </View>

      <Text style={s.note}>
        Days logged: {logged} of 7{goalDays !== null ? `   |   Goal met: ${goalDays} of 7 days` : ''}
      </Text>
      {logged === 0 && <Text style={s.empty}>No records in this period yet. Log something on the Home tab.</Text>}
    </ScrollView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    content: { padding: 16, paddingBottom: 32 },
    nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 14 },
    range: { fontSize: 17, fontWeight: '700', color: c.text },
    sub: { color: c.muted, fontSize: 13 },
    card: { backgroundColor: c.card, borderRadius: 16, padding: 16, elevation: 2 },
    cardTitle: { fontWeight: '700', color: c.text, marginBottom: 12 },
    note: { color: c.muted, fontSize: 13, marginTop: 10 },
    stats: { flexDirection: 'row', gap: 10, marginTop: 14 },
    stat: { flex: 1, backgroundColor: c.card, borderRadius: 14, padding: 12, elevation: 1 },
    statLabel: { color: c.muted, fontSize: 12 },
    statValue: { color: c.text, fontSize: 20, fontWeight: '700', marginTop: 4 },
    statUnit: { color: c.muted, fontSize: 12 },
    empty: { textAlign: 'center', color: c.muted, marginTop: 20 },
  });
