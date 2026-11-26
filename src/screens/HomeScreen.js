import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import StatCard from '../components/StatCard';
import AppButton from '../components/AppButton';
import ValueModal from '../components/ValueModal';
import { useStyles, useTheme } from '../theme';
import { WATER_GOAL_ML } from '../models/healthRecord';
import { findByDate, setMetric, addToMetric } from '../database/recordRepository';
import { toYMD, formatLong } from '../utils/date';
import { fmt } from '../utils/format';

const EMPTY = { steps: 0, calories: 0, water: 0 };

export default function HomeScreen({ navigation }) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const [today, setToday] = useState(toYMD());
  const [record, setRecord] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = toYMD();
      setToday(d);
      setRecord(await findByDate(db, d));
    } catch {
      Alert.alert('Error', "Could not load today's record.");
    }
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const run = async (action) => {
    try { await action(); await load(); }
    catch { Alert.alert('Error', 'Could not save. Please try again.'); }
  };

  const v = record || EMPTY;
  const pct = Math.round((v.water / WATER_GOAL_ML) * 100);

  return (
    <ScrollView contentContainerStyle={s.content}>
      <Text style={s.date}>{formatLong(today)}</Text>
      {!record && (
        <Text style={s.hint}>Nothing logged yet today. Tap a water button or update steps and calories any time.</Text>
      )}

      <StatCard icon="footsteps" color={colors.steps} label="Steps walked" value={v.steps} unit="steps"
        onUpdate={() => setEditing('steps')} />
      <StatCard icon="flame" color={colors.calories} label="Calories burned" value={v.calories} unit="kcal"
        onUpdate={() => setEditing('calories')} />
      <StatCard icon="water" color={colors.water} label="Water intake" value={v.water} unit="ml"
        progress={pct} caption={pct >= 100 ? 'Daily goal reached' : `${pct}% of ${fmt(WATER_GOAL_ML)} ml goal`}
        onUpdate={() => setEditing('water')}>
        <View style={s.chips}>
          <AppButton small variant="outline" title="-250" onPress={() => run(() => addToMetric(db, today, 'water', -250))} />
          <AppButton small title="+250 ml" onPress={() => run(() => addToMetric(db, today, 'water', 250))} />
          <AppButton small title="+500 ml" onPress={() => run(() => addToMetric(db, today, 'water', 500))} />
        </View>
      </StatCard>

      <AppButton variant="outline" title="Add a record for another date" onPress={() => navigation.navigate('RecordForm')} />

      <ValueModal
        metricKey={editing}
        initialValue={editing ? v[editing] : 0}
        onCancel={() => setEditing(null)}
        onSave={(value) => run(async () => { await setMetric(db, today, editing, value); setEditing(null); })}
      />
    </ScrollView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    content: { padding: 16, paddingBottom: 32 },
    date: { fontSize: 18, fontWeight: '600', color: c.text, marginBottom: 6 },
    hint: { color: c.muted, marginBottom: 14 },
    chips: { flexDirection: 'row', gap: 10, marginTop: 14 },
  });
