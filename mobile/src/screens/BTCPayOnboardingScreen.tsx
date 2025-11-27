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

export const BTCPayOnboardingScreen = ({ navigation, route }: any) => {
  const { wallets } = route?.params || {};
  const [currentStep, setCurrentStep] = useState(0);
  const [apiKey, setApiKey] = useState('');
  const [storeName, setStoreName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Connecting...');
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const steps = [
    {
      number: 1,
      title: 'Access BTCPay Server',
      description: 'Login to pay.afribit.africa or use your own BTCPay Server instance.',
      icon: 'server',
    },
    {
      number: 2,
      title: 'Generate API Key',
      description: 'Go to Account → API Keys → Create new key. Required permissions:\n• View stores\n• Create stores\n• Modify stores\n• Manage pull payments',
      icon: 'key-variant',
    },
    {
      number: 3,
      title: 'Configure Integration',
      description: 'We\'ll create a BTCPay store and link it to your Blink wallet automatically.',
      icon: 'link-variant',
    },
  ];

  const handleOpenBTCPay = async () => {
    try {
      const url = 'https://pay.afribit.africa';
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        setTimeout(() => setCurrentStep(1), 1000);
      } else {
        setError({
          title: 'Cannot Open Browser',
          message: 'Please manually visit pay.afribit.africa in your browser.',
        });
      }
    } catch (err) {
      setError({
        title: 'Error',
        message: 'Failed to open browser. Please visit pay.afribit.africa manually.',
      });
    }
  };

  const validateApiKey = (key: string): boolean => {
    return key.trim().length > 20;
  };

  const handleConfigure = async () => {
    if (!validateApiKey(apiKey)) {
      setError({
        title: 'Invalid API Key',
        message: 'Please enter a valid BTCPay Server API key.',
      });
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Creating BTCPay store...');

    try {
      // First, configure BTCPay
      setLoadingMessage('Linking Blink wallet...');
      await apiService.configureBTCPay(
        storeName.trim() || 'My NFC Card Store',
        apiKey.trim()
      );

      setLoadingMessage('Finalizing setup...');
      setIsLoading(false);

      // Navigate to card list (main app)
      navigation.replace('CardList');
    } catch (err: any) {
      setIsLoading(false);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to configure BTCPay';

      setError({
        title: 'Configuration Failed',
        message: errorMessage.includes('Blink first')
          ? 'Please configure Blink wallet first before setting up BTCPay.'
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
            <View style={styles.btcpayLogoCircle}>
              <Icon name="bitcoin" size={32} color={colors.primary} />
            </View>
          </View>
          <Text style={styles.title}>Connect BTCPay Server</Text>
          <Text style={styles.subtitle}>
            Link BTCPay to manage Lightning payments and NFC cards
          </Text>
        </View>

        {/* Blink Status */}
        <View style={styles.statusCard}>
          <Icon name="check-circle" size={20} color={colors.success} />
          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>Blink Wallet Connected</Text>
            {wallets?.btc && (
              <Text style={styles.statusText}>Wallet ID: {wallets.btc.substring(0, 12)}...</Text>
            )}
          </View>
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
                title="Open BTCPay Server"
                onPress={handleOpenBTCPay}
                iconName="open-in-new"
                iconSize={20}
              />
              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => setCurrentStep(1)}>
                <Text style={styles.skipButtonText}>I'm already logged in</Text>
                <Icon name="arrow-right" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 1 && (
            <View style={styles.actionContainer}>
              <View style={styles.instructionBox}>
                <Icon name="information" size={20} color={colors.primary} />
                <Text style={styles.instructionText}>
                  Create an API key with full store and pull payment permissions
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
                <Text style={styles.inputLabel}>Store Name (Optional)</Text>
                <View style={styles.inputWrapper}>
                  <Icon name="store" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="My NFC Card Store"
                    placeholderTextColor={colors.textTertiary}
                    value={storeName}
                    onChangeText={setStoreName}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>BTCPay API Key</Text>
                <View style={styles.inputWrapper}>
                  <Icon name="key" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter API key..."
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
                  We'll create a store and link your Blink wallet
                </Text>
              </View>

              <AnimatedButton
                title="Complete Setup"
                onPress={handleConfigure}
                disabled={!validateApiKey(apiKey)}
                iconName="check-all"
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

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Icon name="shield-check" size={20} color={colors.success} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Secure Integration</Text>
            <Text style={styles.infoText}>
              BTCPay will use your Blink wallet to send Lightning payments when customers tap your NFC cards. All keys are encrypted end-to-end.
            </Text>
          </View>
        </View>

      </ScrollView>

      <LoadingOverlay visible={isLoading} message={loadingMessage} />

      <ErrorModal
        visible={!!error}
        title={error?.title || ''}
        message={error?.message || ''}
        onDismiss={() => setError(null)}
        onRetry={error?.title === 'Configuration Failed' ? handleConfigure : undefined}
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
    marginBottom: spacing.xl,
  },
  logoContainer: {
    marginBottom: spacing.lg,
  },
  btcpayLogoCircle: {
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
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.success,
    gap: spacing.sm,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
    marginBottom: spacing.xs / 2,
  },
  statusText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'monospace',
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
  },
  inputValidIcon: {
    marginLeft: spacing.sm,
  },
  inputHint: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.md,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
