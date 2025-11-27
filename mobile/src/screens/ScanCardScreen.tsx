import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { nfcService } from '@/services/nfc.service';
import { apiService } from '@/services/api.service';
import { AnimatedButton } from '@/components/AnimatedButton';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { NFCAnimation } from '@/components/NFCAnimation';
import { ErrorModal } from '@/components/ErrorModal';
import { colors, spacing, borderRadius } from '@/theme';

export const ScanCardScreen = ({ navigation }: any) => {
  const [isScanning, setIsScanning] = useState(false);
  const [nfcEnabled, setNfcEnabled] = useState(false);
  const [cardUid, setCardUid] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Processing...');
  const [error, setError] = useState<{ title: string; message: string } | null>(null);
  const [pendingRegistration, setPendingRegistration] = useState<string | null>(null);

  useEffect(() => {
    checkNFC();
  }, []);

  const checkNFC = async () => {
    const initialized = await nfcService.initialize();
    if (!initialized) {
      setError({
        title: 'NFC Not Supported',
        message: 'This device does not support NFC functionality. Please use a device with NFC capabilities.',
      });
      return;
    }

    const enabled = await nfcService.isEnabled();
    setNfcEnabled(enabled);

    if (!enabled) {
      setError({
        title: 'NFC Disabled',
        message: 'Please enable NFC in your device settings to program cards.',
      });
    }
  };

  const handleScan = async () => {
    if (!nfcEnabled) {
      setError({
        title: 'NFC Required',
        message: 'NFC must be enabled to scan cards. Please enable it in your device settings.',
      });
      return;
    }

    setIsScanning(true);
    setLoadingMessage('Hold card near phone...');
    try {
      const tag = await nfcService.scanTag();
      setCardUid(tag.id);
      setPendingRegistration(tag.id);
      setIsScanning(false);
    } catch (error: any) {
      setIsScanning(false);
      setError({
        title: 'Scan Failed',
        message: error.message || 'Failed to read NFC card. Please try again.',
      });
    }
  };

  const handleRegister = async () => {
    if (!pendingRegistration) return;

    try {
      setIsScanning(true);
      setLoadingMessage('Registering card...');

      // Generate random keys for NTAG424
      const k0 = nfcService.generateRandomHex(16);
      const k1 = nfcService.generateRandomHex(16);
      const k2 = nfcService.generateRandomHex(16);

      // Register card with backend
      const result = await apiService.registerCard({
        cardUid: pendingRegistration,
        k0,
        k1,
        k2,
      });

      // Proceed to write
      await handleWrite(result.card.lnurlw, { k0, k1, k2 });
    } catch (error: any) {
      setIsScanning(false);
      setError({
        title: 'Registration Failed',
        message: error.response?.data?.error || error.message || 'Failed to register card with server.',
      });
    }
  };

  const handleWrite = async (lnurl: string, keys: { k0: string; k1: string; k2: string }) => {
    try {
      setLoadingMessage('Writing to card...');
      await nfcService.writeCard(lnurl, keys);
      setIsScanning(false);
      setPendingRegistration(null);

      // Navigate back on success
      navigation.goBack();
    } catch (error: any) {
      setIsScanning(false);
      setError({
        title: 'Write Failed',
        message: error.message || 'Failed to write data to card. Please try again.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>NFC Card Programming</Text>
          <Text style={styles.subtitle}>NTAG424 DNA Configuration</Text>
        </View>

        {/* NFC Status */}
        {!nfcEnabled ? (
          <View style={styles.warningCard}>
            <Icon name="alert-circle" size={48} color={colors.warning} />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>NFC Disabled</Text>
              <Text style={styles.warningText}>Enable NFC in device settings to continue</Text>
            </View>
          </View>
        ) : (
          <View style={styles.statusCard}>
            <Icon name="check-circle" size={20} color={colors.success} />
            <Text style={styles.statusText}>NFC Ready</Text>
          </View>
        )}

        {/* NFC Animation */}
        <NFCAnimation isScanning={isScanning} size={160} />

        {/* Scan Status */}
        {isScanning && (
          <View style={styles.scanningBanner}>
            <Icon name="radar" size={24} color={colors.primary} />
            <View style={styles.scanningContent}>
              <Text style={styles.scanningText}>Scanning for card...</Text>
              <Text style={styles.scanningSubtext}>Hold your card close to the device</Text>
            </View>
          </View>
        )}

        {/* Card UID Display */}
        {cardUid && !isScanning && (
          <View style={styles.uidCard}>
            <View style={styles.uidHeader}>
              <Icon name="credit-card-check" size={24} color={colors.success} />
              <Text style={styles.uidLabel}>Card Detected</Text>
            </View>
            <Text style={styles.uidValue}>{cardUid}</Text>
            <View style={styles.uidChip}>
              <Icon name="chip" size={14} color={colors.primary} />
              <Text style={styles.uidChipText}>NTAG424 DNA</Text>
            </View>

            {pendingRegistration && (
              <View style={styles.actionButtons}>
                <AnimatedButton
                  title="Register Card"
                  onPress={handleRegister}
                  iconName="check"
                  iconSize={20}
                />
                <AnimatedButton
                  title="Scan Again"
                  onPress={() => {
                    setPendingRegistration(null);
                    setCardUid(null);
                    handleScan();
                  }}
                  variant="outline"
                  iconName="refresh"
                  iconSize={20}
                />
              </View>
            )}
          </View>
        )}

        {/* Action Button */}
        {!pendingRegistration && (
          <View style={styles.actionContainer}>
            <AnimatedButton
              title={isScanning ? 'Scanning...' : 'Start Scan'}
              onPress={handleScan}
              disabled={!nfcEnabled || isScanning}
              iconName={isScanning ? 'loading' : 'nfc-search-variant'}
              iconSize={24}
            />
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>Programming Steps</Text>
          <View style={styles.stepContainer}>
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.stepText}>Tap "Start Scan" button</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.stepText}>Hold card near device back</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={styles.stepText}>Wait for card detection</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <Text style={styles.stepText}>Confirm registration & write</Text>
            </View>
          </View>
        </View>

        {/* Tech Info */}
        <View style={styles.techInfo}>
          <Icon name="information" size={16} color={colors.textTertiary} style={styles.techIcon} />
          <View style={styles.techContent}>
            <Text style={styles.techLabel}>Supported: NTAG424 DNA</Text>
            <Text style={styles.techLabel}>Protocol: ISO 14443-4</Text>
            <Text style={styles.techLabel}>Encryption: AES-128</Text>
          </View>
        </View>

      </ScrollView>

      <LoadingOverlay visible={isScanning} message={loadingMessage} />

      <ErrorModal
        visible={!!error}
        title={error?.title || ''}
        message={error?.message || ''}
        onDismiss={() => setError(null)}
        onRetry={error?.title === 'Scan Failed' ? handleScan : error?.title === 'NFC Disabled' ? checkNFC : undefined}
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: spacing.xs,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.success,
    gap: spacing.sm,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
  },
  warningCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
    alignItems: 'center',
    gap: spacing.md,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.warning,
    marginBottom: spacing.xs,
  },
  warningText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  scanningBanner: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundElevated,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginVertical: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    alignItems: 'center',
    gap: spacing.md,
  },
  scanningContent: {
    flex: 1,
  },
  scanningText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  scanningSubtext: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  uidCard: {
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  uidHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  uidLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  uidValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }),
    marginBottom: spacing.md,
  },
  uidChip: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryGlow,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  uidChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  actionButtons: {
    gap: spacing.md,
  },
  actionContainer: {
    marginVertical: spacing.xl,
  },
  instructionsCard: {
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.lg,
  },
  stepContainer: {
    gap: spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.black,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
  },
  techInfo: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
  },
  techIcon: {
    marginTop: 2,
  },
  techContent: {
    flex: 1,
    gap: spacing.xs,
  },
  techLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }),
  },
});
