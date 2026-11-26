import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Pressable,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import DateField from '../components/DateField';

import {
  validateRecord,
} from '../models/healthRecord';

import {
  findByDate,
  createRecord,
  updateRecord,
} from '../database/recordRepository';

import { toYMD } from '../utils/date';

const COLORS = {
  background: '#F4F6FA',
  card: '#FFFFFF',
  text: '#14181F',
  muted: '#5F6B7A',
  border: '#D9DEE6',
  primary: '#1E6FD9',
  danger: '#D32F2F',
};

export default function RecordFormScreen({
  navigation,
  route,
}) {
  const db = useSQLiteContext();

  const insets = useSafeAreaInsets();

  // If a record is provided, this is edit mode.
  const record = route.params?.record;

  const [date, setDate] = useState(
    record?.date ?? toYMD()
  );

  const [steps, setSteps] = useState(
    record ? String(record.steps) : ''
  );

  const [calories, setCalories] = useState(
    record ? String(record.calories) : ''
  );

  const [water, setWater] = useState(
    record ? String(record.water) : ''
  );

  const [error, setError] = useState('');

  const [saving, setSaving] = useState(false);

  const caloriesRef = useRef(null);
  const waterRef = useRef(null);

  // Clear validation error when user changes input.
  const updateInput = (setter) => (value) => {
    setter(value);
    setError('');
  };

  // Save health record.
  const saveRecord = async () => {
    if (saving) return;

    const result = validateRecord({
      date,
      steps,
      calories,
      water,
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    setError('');
    setSaving(true);

    try {
      const existing = await findByDate(
        db,
        result.values.date
      );

      // Prevent duplicate dates.
      if (existing && existing.id !== record?.id) {
        setSaving(false);

        Alert.alert(
          'Record already exists',
          `There is already a health record for ${date}.`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Edit existing record',
              onPress: () => {
                navigation.replace(
                  'RecordForm',
                  { record: existing }
                );
              },
            },
          ]
        );

        return;
      }

      // Add or update depending on the mode.
      if (record) {
        await updateRecord(
          db,
          record.id,
          result.values
        );
      } else {
        await createRecord(
          db,
          result.values
        );
      }

      navigation.goBack();

    } catch (err) {
      console.error('Save record error:', err);

      setError(
        'Could not save the record. Please try again.'
      );

    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.infoCard}>
          <Ionicons
            name="fitness-outline"
            size={28}
            color={COLORS.primary}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>
              {record
                ? 'Update your health record'
                : 'Track your daily health'}
            </Text>

            <Text style={styles.infoSubtitle}>
              Enter your health information
              for the selected day.
            </Text>
          </View>
        </View>

        {/* Date selection */}
        <DateField
          label="Date"
          value={date}
          onChange={(value) => {
            setDate(value);
            setError('');
          }}
          maximumDate={new Date()}
        />

        {/* Steps */}
        <Text style={styles.label}>
          Steps walked (steps)
        </Text>

        <TextInput
          style={inputStyle}
          placeholder="e.g. 7850"
          placeholderTextColor={COLORS.muted}
          keyboardType="number-pad"
          value={steps}
          onChangeText={updateInput(setSteps)}
          returnKeyType="next"
          onSubmitEditing={() =>
            caloriesRef.current?.focus()
          }
        />

        {/* Calories */}
        <Text style={styles.label}>
          Calories burned (kcal)
        </Text>

        <TextInput
          ref={caloriesRef}
          style={inputStyle}
          placeholder="e.g. 420"
          placeholderTextColor={COLORS.muted}
          keyboardType="decimal-pad"
          value={calories}
          onChangeText={updateInput(setCalories)}
          returnKeyType="next"
          onSubmitEditing={() =>
            waterRef.current?.focus()
          }
        />

        {/* Water */}
        <Text style={styles.label}>
          Water intake (ml)
        </Text>

        <TextInput
          ref={waterRef}
          style={inputStyle}
          placeholder="e.g. 2000"
          placeholderTextColor={COLORS.muted}
          keyboardType="number-pad"
          value={water}
          onChangeText={updateInput(setWater)}
          returnKeyType="done"
          onSubmitEditing={saveRecord}
        />

        {/* Validation error */}
        {!!error && (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={19}
              color={COLORS.danger}
            />

            <Text style={styles.errorText}>
              {error}
            </Text>
          </View>
        )}

        {/* Save button */}
        <Pressable
          style={[
            styles.saveButton,
            saving && { opacity: 0.6 },
          ]}
          onPress={saveRecord}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving
              ? 'Saving...'
              : record
                ? 'Save changes'
                : 'Save record'}
          </Text>
        </Pressable>

        {/* Cancel button */}
        <Pressable
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>
            Cancel
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 16,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  infoSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 8,
  },

  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    flex: 1,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 28,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  cancelButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.primary,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  cancelButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
