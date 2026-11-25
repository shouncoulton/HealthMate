
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PlaceholderScreen({ route }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {route.name}
      </Text>

      <Text style={styles.subtitle}>
        This screen will be implemented
        in the next development stages.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6FA',
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E6FD9',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    color: '#5F6B7A',
    textAlign: 'center',
  },
});
