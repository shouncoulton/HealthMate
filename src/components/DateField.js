import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';

import { Ionicons } from '@expo/vector-icons';

import { fromYMD, toYMD } from '../utils/date';

const COLORS = {
  primary: '#1E6FD9',
  text: '#14181F',
  muted: '#5F6B7A',
  border: '#D9DEE6',
  card: '#FFFFFF',
};

export default function DateField({
  label,
  value,
  onChange,
  maximumDate,
}) {
  const [show, setShow] = useState(false);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        style={styles.input}
        onPress={() => setShow(true)}
        accessibilityRole="button"
        accessibilityLabel="Choose record date"
      >
        <Ionicons
          name="calendar-outline"
          size={20}
          color={COLORS.primary}
        />

        <Text style={styles.dateText}>
          {value || 'Select date'}
        </Text>

        <View style={{ flex: 1 }} />

        <Ionicons
          name="chevron-down"
          size={18}
          color={COLORS.muted}
        />
      </Pressable>

      {show && (
        <DateTimePicker
          value={value ? fromYMD(value) : new Date()}
          mode="date"
          display={
            Platform.OS === 'ios'
              ? 'spinner'
              : 'default'
          }
          maximumDate={maximumDate}
          onChange={(event, selectedDate) => {
            setShow(false);

            if (
              event.type === 'set' &&
              selectedDate
            ) {
              onChange(toYMD(selectedDate));
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },

  input: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },

  dateText: {
    fontSize: 16,
    color: COLORS.text,
  },
});
