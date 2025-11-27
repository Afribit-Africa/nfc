import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { apiService } from '@/services/api.service';
import { StorageService } from '@/services/storage.service';
import { AnimatedButton } from '@/components/AnimatedButton';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';

export const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Skip authentication - go directly to main app for testing
    navigation.replace('Main');
  };

  const handleRegister = async () => {
    // Skip authentication - go directly to main app for testing
    navigation.replace('Main');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Afribit NFC Setup</Text>
          <Text style={styles.subtitle}>Bitcoin Bolt Card Programming</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!isLoading}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!isLoading}
          />

          <AnimatedButton
            title="Login"
            onPress={handleLogin}
            disabled={isLoading}
          />

          <AnimatedButton
            title="Register"
            variant="outline"
            onPress={handleRegister}
            disabled={isLoading}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Secure Bitcoin NFC Card Setup</Text>
        </View>
      </ScrollView>

      <LoadingOverlay
        visible={isLoading}
        message={isLoading ? 'Authenticating...' : 'Loading...'}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
  },
  title: {
    ...typography.styles.h1,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.textSecondary,
  },
  form: {
    marginBottom: spacing['3xl'],
  },
  input: {
    backgroundColor: colors.gray50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...typography.styles.body,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    ...typography.styles.caption,
    color: colors.textTertiary,
  },
});
