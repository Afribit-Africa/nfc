import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Linking,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AnimatedButton } from '@/components/AnimatedButton';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ErrorModal } from '@/components/ErrorModal';
import { apiService } from '@/services/api.service';
import { colors, spacing, borderRadius } from '@/theme';

interface OnboardingStep {
  number: number;
  title: string;
  description: string;
  icon: string;
  action?: {
    label: string;
    url?: string;
    onPress?: () => void;
  };
}

export const BlinkOnboardingScreen = ({ navigation }: any) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const steps: OnboardingStep[] = [
    {
      number: 1,
      title: 'Create Blink Account',
      description: 'Register with your phone number at dashboard.blink.sv. Use the same account as the Blink wallet app if you already have one.',
      icon: 'account-plus',
      action: {
        label: 'Open Blink Dashboard',
        url: 'https://dashboard.blink.sv',
      },
    },
    {
      number: 2,
      title: 'Generate API Key',
      description: 'In the dashboard:\n• Click "API Keys" in the left menu\n• Click the + button\n• Enable "Read", "Receive", and "Write" scopes\n• Copy the API key (starts with blink_)',
      icon: 'key-variant',
    },
    {
      number: 3,
      title: 'Paste API Key',
      description: 'Paste your Blink API key below. We\'ll validate it and automatically fetch your wallet information.',
      icon: 'content-paste',
    },
  ];

  const handleOpenDashboard = async () => {
    try {
      const url = 'https://dashboard.blink.sv';
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        // Move to next step after opening
        setTimeout(() => setCurrentStep(1), 1000);
      } else {
        setError({
          title: 'Cannot Open Browser',
          message: 'Please manually visit dashboard.blink.sv in your browser.',
        });
      }
    } catch (err) {
      setError({
        title: 'Error',
        message: 'Failed to open browser. Please visit dashboard.blink.sv manually.',
      });
    }
  };

  const validateApiKey = (key: string): boolean => {
    return key.trim().startsWith('blink_') && key.trim().length > 20;
  };

  const handleValidateAndSave = async () => {
    const trimmedKey = apiKey.trim();

    if (!validateApiKey(trimmedKey)) {
      setError({
        title: 'Invalid API Key',
        message: 'API key must start with "blink_" and be a valid format. Please check and try again.',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Configure Blink with backend
      const result = await apiService.configureBlink(trimmedKey);

      setIsLoading(false);

      // Show success and navigate to BTCPay setup
      navigation.replace('BTCPayOnboarding', {
        blinkConfigured: true,
        wallets: result.wallets,
      });
    } catch (err: any) {
      setIsLoading(false);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to validate API key';

      setError({
        title: 'Configuration Failed',
        message: errorMessage === 'Invalid Blink API key'
          ? 'The API key could not be validated. Please ensure:\n• The key is copied correctly\n• All scopes (Read, Receive, Write) are enabled\n• The key is not expired'
          : errorMessage,
      });
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.blinkLogoCircle}>
              <Icon name="lightning-bolt" size={32} color={colors.primary} />
            </View>
          </View>
          <Text style={styles.title}>Connect Blink Wallet</Text>
          <Text style={styles.subtitle}>
            Link your Blink.sv account to enable Bitcoin payments on your NFC cards
          </Text>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          {steps.map((step, index) => (
            <View key={step.number} style={styles.progressItem}>
              <View style={[
                styles.progressDot,
                index < currentStep && styles.progressDotCompleted,
                index === currentStep && styles.progressDotActive,
              ]}>
                {index < currentStep ? (
                  <Icon name="check" size={16} color={colors.black} />
                ) : (
                  <Text style={[
                    styles.progressNumber,
                    index === currentStep && styles.progressNumberActive,
                  ]}>{step.number}</Text>
                )}
              </View>
              {index < steps.length - 1 && (
                <View style={[
                  styles.progressLine,
                  index < currentStep && styles.progressLineCompleted,
                ]} />
              )}
            </View>
          ))}
        </View>

        {/* Current Step Content */}
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <View style={styles.stepIconContainer}>
              <Icon name={currentStepData.icon} size={32} color={colors.primary} />
            </View>
            <View style={styles.stepHeaderText}>
              <Text style={styles.stepTitle}>{currentStepData.title}</Text>
              <Text style={styles.stepNumber}>Step {currentStepData.number} of {steps.length}</Text>
            </View>
          </View>

          <Text style={styles.stepDescription}>{currentStepData.description}</Text>

          {/* Step-specific content */}
          {currentStep === 0 && (
            <View style={styles.actionContainer}>
              <AnimatedButton
                title="Open Blink Dashboard"
                onPress={handleOpenDashboard}
                iconName="open-in-new"
                iconSize={20}
              />
              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => setCurrentStep(1)}>
                <Text style={styles.skipButtonText}>I already have an account</Text>
                <Icon name="arrow-right" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 1 && (
            <View style={styles.actionContainer}>
              <View style={styles.instructionBox}>
                <Icon name="information" size={20} color={colors.primary} />
                <Text style={styles.instructionText}>
                  Make sure to enable all three scopes: Read, Receive, and Write
                </Text>
              </View>
              <AnimatedButton
                title="I've Created My API Key"
                onPress={() => setCurrentStep(2)}
                iconName="check"
                iconSize={20}
              />
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setCurrentStep(0)}>
                <Icon name="arrow-left" size={16} color={colors.textSecondary} />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 2 && (
            <View style={styles.actionContainer}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Blink API Key</Text>
                <View style={styles.inputWrapper}>
                  <Icon name="key" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="blink_..."
                    placeholderTextColor={colors.textTertiary}
                    value={apiKey}
                    onChangeText={setApiKey}
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry
                    multiline={false}
                  />
                  {validateApiKey(apiKey) && (
                    <Icon name="check-circle" size={20} color={colors.success} style={styles.inputValidIcon} />
                  )}
                </View>
                <Text style={styles.inputHint}>
                  Your API key is encrypted and stored securely
                </Text>
              </View>

              <AnimatedButton
                title="Validate & Continue"
                onPress={handleValidateAndSave}
                disabled={!validateApiKey(apiKey)}
                iconName="arrow-right"
                iconSize={20}
              />
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setCurrentStep(1)}>
                <Icon name="arrow-left" size={16} color={colors.textSecondary} />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Help Card */}
        <View style={styles.helpCard}>
          <Icon name="help-circle" size={20} color={colors.primary} />
          <View style={styles.helpContent}>
            <Text style={styles.helpTitle}>Need Help?</Text>
            <Text style={styles.helpText}>
              Visit <Text style={styles.helpLink}>dev.blink.sv</Text> for detailed documentation or contact support at <Text style={styles.helpLink}>chat.blink.sv</Text>
            </Text>
          </View>
        </View>

      </ScrollView>

      <LoadingOverlay visible={isLoading} message="Validating API key..." />

      <ErrorModal
        visible={!!error}
        title={error?.title || ''}
        message={error?.message || ''}
        onDismiss={() => setError(null)}
        onRetry={error?.title === 'Configuration Failed' ? handleValidateAndSave : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  logoContainer: {
    marginBottom: spacing.lg,
  },
  blinkLogoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryGlow,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    paddingHorizontal: spacing.xl,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.backgroundElevated,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  progressDotCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  progressNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  progressNumberActive: {
    color: colors.black,
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: spacing.xs,
  },
  progressLineCompleted: {
    backgroundColor: colors.success,
  },
  stepCard: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepHeaderText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  stepNumber: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  stepDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  actionContainer: {
    gap: spacing.md,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  skipButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  backButtonText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  instructionBox: {
    flexDirection: 'row',
    backgroundColor: colors.primaryGlow,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  instructionText: {
    flex: 1,
    fontSize: 13,
    color: colors.primary,
    lineHeight: 18,
  },
  inputContainer: {
    gap: spacing.sm,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 14,
    color: colors.white,
    fontFamily: 'monospace',
  },
  inputValidIcon: {
    marginLeft: spacing.sm,
  },
  inputHint: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  helpCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.md,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  helpText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  helpLink: {
    color: colors.primary,
    fontWeight: '500',
  },
});
