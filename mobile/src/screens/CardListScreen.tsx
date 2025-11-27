import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AnimatedButton } from '@/components/AnimatedButton';
import { NavigationLoader } from '@/components/NavigationLoader';
import { BitcoinLogo } from '@/components/BitcoinLogo';
import { colors, spacing, borderRadius } from '@/theme';

export const CardListScreen = ({ navigation }: any) => {
  const [isNavigating, setIsNavigating] = useState(false);

  const handleProgramCard = () => {
    setIsNavigating(true);
    setTimeout(() => {
      navigation.navigate('ScanCard');
      setIsNavigating(false);
    }, 400);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      {isNavigating && <NavigationLoader />}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.bitcoinIconContainer}>
            <BitcoinLogo size={100} />
          </View>

          <Text style={styles.heroTitle}>Afribit</Text>
          <Text style={styles.heroSubtitle}>Circular Economy</Text>

          <View style={styles.divider} />

          <Text style={styles.tagline}>Bitcoin Bolt Card Programming</Text>
        </View>

        {/* Main Action */}
        <View style={styles.actionSection}>
          <AnimatedButton
            title="Program NFC Card"
            onPress={handleProgramCard}
            iconName="nfc-variant"
            iconSize={24}
          />

          {/* Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Icon name="check-circle" size={20} color={colors.success} />
              <Text style={styles.infoTitle}>Public Utility Tool</Text>
            </View>
            <Text style={styles.infoText}>
              Free tool for Afribit BTCPay Server integration. Program NTAG424 DNA cards for seamless Bitcoin payments in the circular economy.
            </Text>
          </View>

          {/* Features Grid */}
          <View style={styles.featuresGrid}>
            <View style={styles.featureCard}>
              <Icon name="flash" size={32} color={colors.primary} />
              <Text style={styles.featureLabel}>Instant</Text>
              <Text style={styles.featureSubtext}>Quick Setup</Text>
            </View>

            <View style={styles.featureCard}>
              <Icon name="lock" size={32} color={colors.primary} />
              <Text style={styles.featureLabel}>Secure</Text>
              <Text style={styles.featureSubtext}>AES Keys</Text>
            </View>

            <View style={styles.featureCard}>
              <Icon name="credit-card-chip" size={32} color={colors.primary} />
              <Text style={styles.featureLabel}>NTAG424</Text>
              <Text style={styles.featureSubtext}>DNA Support</Text>
            </View>
          </View>

          {/* Tech Specs */}
          <View style={styles.techSpecs}>
            <Text style={styles.techTitle}>Technical Specifications</Text>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Protocol</Text>
              <Text style={styles.specValue}>NFC Type 4</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Chip</Text>
              <Text style={styles.specValue}>NTAG424 DNA</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Server</Text>
              <Text style={styles.specValue}>Afribit BTCPay</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  scrollContent: {
    paddingBottom: spacing['3xl'],
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: spacing['4xl'],
    paddingBottom: spacing['3xl'],
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bitcoinIconContainer: {
    position: 'relative',
    marginBottom: spacing.xl,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    fontSize: 18,
    color: colors.textSecondary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.lg,
  },
  divider: {
    width: 60,
    height: 3,
    backgroundColor: colors.primary,
    marginVertical: spacing.lg,
  },
  tagline: {
    fontSize: 15,
    color: colors.textTertiary,
    letterSpacing: 0.5,
  },
  actionSection: {
    padding: spacing.xl,
  },
  infoCard: {
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  featuresGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  featureCard: {
    flex: 1,
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  featureSubtext: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  techSpecs: {
    backgroundColor: colors.backgroundCard,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  techTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  specLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  specValue: {
    fontSize: 13,
    color: colors.white,
    fontWeight: '500',
  },
});
