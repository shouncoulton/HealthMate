import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import DateField from '../components/DateField';
import { useStyles, useTheme } from '../theme';
import { listRecords, deleteRecord } from '../database/recordRepository';
import { formatLong } from '../utils/date';
import { fmt } from '../utils/format';

function Metric({ icon, color, text }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.metric}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={s.metricTxt}>{text}</Text>
    </View>
  );
}

function RecordItem({ item, onEdit, onDelete }) {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <View style={s.item}>
      <View style={s.itemTop}>
        <Text style={s.itemDate}>{formatLong(item.date)}</Text>
        <View style={{ flexDirection: 'row', gap: 18 }}>
          <Pressable onPress={onEdit} hitSlop={8} accessibilityLabel="Edit record">
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </Pressable>
          <Pressable onPress={onDelete} hitSlop={8} accessibilityLabel="Delete record">
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        </View>
      </View>
      <View style={s.metrics}>
        <Metric icon="footsteps" color={colors.steps} text={`${fmt(item.steps)} steps`} />
        <Metric icon="flame" color={colors.calories} text={`${fmt(item.calories)} kcal`} />
        <Metric icon="water" color={colors.water} text={`${fmt(item.water)} ml`} />
      </View>
    </View>
  );
}

export default function HistoryScreen({ navigation }) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState([]);
  const filtered = !!(from || to);

  const load = useCallback(async () => {
    try {
      let lo = from || to; // only one date picked = search that single day
      let hi = to || from;
      if (lo && hi && lo > hi) [lo, hi] = [hi, lo];
      setRows(await listRecords(db, lo, hi));
    } catch {
      Alert.alert('Error', 'Could not load records.');
    }
  }, [db, from, to]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmDelete = (item) =>
    Alert.alert('Delete record', `Delete the record for ${item.date}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await deleteRecord(db, item.id); await load(); }
          catch { Alert.alert('Error', 'Could not delete the record.'); }
        },
      },
    ]);

  return (
    <View style={s.screen}>
      <View style={s.filters}>
        <DateField label="From" value={from} onChange={setFrom} style={{ flex: 1 }} />
        <DateField label="To" value={to} onChange={setTo} style={{ flex: 1 }} />
      </View>
      <View style={s.bar}>
        <Text style={s.count}>{rows.length} record{rows.length === 1 ? '' : 's'}{filtered ? ' found' : ''}</Text>
        {filtered && (
          <Pressable onPress={() => { setFrom(''); setTo(''); }} hitSlop={8}>
            <Text style={s.clear}>Clear filter</Text>
          </Pressable>
        )}
      </View>
      <FlatList
        data={rows}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="document-text-outline" size={48} color={colors.border} />
            <Text style={s.emptyTxt}>{filtered ? 'No records for these dates.' : 'No records yet. Tap + to add one.'}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <RecordItem item={item} onEdit={() => navigation.navigate('RecordForm', { record: item })} onDelete={() => confirmDelete(item)} />
        )}
      />
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    screen: { flex: 1, paddingHorizontal: 16 },
    filters: { flexDirection: 'row', gap: 12 },
    bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 },
    count: { color: c.muted },
    clear: { color: c.primary, fontWeight: '600' },
    item: { backgroundColor: c.card, borderRadius: 14, padding: 14, marginBottom: 10, elevation: 1 },
    itemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    itemDate: { fontWeight: '700', fontSize: 15, color: c.text, flex: 1, marginRight: 8 },
    metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 },
    metric: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    metricTxt: { color: c.text },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 60 },
    emptyTxt: { color: c.muted, textAlign: 'center' },
  });
