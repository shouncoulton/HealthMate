import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, KeyboardAvoidingView, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { useStyles, useTheme, useUi } from '../theme';
import { METRICS, parseMetric } from '../models/healthRecord';

export default function ValueModal({ metricKey, initialValue, onSave, onCancel }) {
  const { colors } = useTheme();
  const ui = useUi();
  const s = useStyles(makeStyles);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (metricKey) { setText(String(initialValue ?? 0)); setError(''); }
  }, [metricKey]);

  const metric = metricKey ? METRICS[metricKey] : null;
  const submit = () => {
    const r = parseMetric(metricKey, text);
    if (r.error) setError(r.error);
    else onSave(r.value);
  };

  return (
    <Modal visible={!!metricKey} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior="padding" style={s.backdrop}>
        <View style={s.box}>
          <Text style={s.title}>{metric ? `Update ${metric.label.toLowerCase()}` : ''}</Text>
          <Text style={s.hint}>Enter today's total{metric ? ` in ${metric.unit}` : ''}.</Text>
          <TextInput
            style={[ui.input, { marginTop: 12 }]}
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            autoFocus
            selectTextOnFocus
            value={text}
            onChangeText={(t) => { setText(t); setError(''); }}
            onSubmitEditing={submit}
          />
          {!!error && <Text style={ui.error}>{error}</Text>}
          <View style={s.actions}>
            <AppButton title="Cancel" variant="outline" onPress={onCancel} style={{ flex: 1 }} />
            <AppButton title="Save" onPress={submit} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: c.overlay, justifyContent: 'center', padding: 24 },
    box: { backgroundColor: c.card, borderRadius: 16, padding: 20 },
    title: { fontSize: 18, fontWeight: '700', color: c.text },
    hint: { color: c.muted, marginTop: 4 },
    actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  });
