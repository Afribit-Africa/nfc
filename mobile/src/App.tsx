import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from './screens/LoginScreen';
import { ScanCardScreen } from './screens/ScanCardScreen';
import { CardListScreen } from './screens/CardListScreen';
import { BlinkOnboardingScreen } from './screens/BlinkOnboardingScreen';
import { BTCPayOnboardingScreen } from './screens/BTCPayOnboardingScreen';
import { LoadingOverlay } from './components/LoadingOverlay';
import { apiService } from './services/api.service';
import { StorageService } from './services/storage.service';
import { colors } from './theme';

const Stack = createNativeStackNavigator();

// Dark theme for navigation
const darkTheme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.black,
    card: colors.backgroundSecondary,
    text: colors.white,
    border: colors.border,
    notification: colors.primary,
  },
};

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState<string>('Main');

  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async () => {
    try {
      const token = await StorageService.getToken();

      if (!token) {
        setInitialRoute('Main');
        setIsLoading(false);
        return;
      }

      // Check if merchant has Blink and BTCPay configured
      const profile = await apiService.getMerchantProfile();

      if (!profile.hasBlinkConfig) {
        setInitialRoute('BlinkOnboarding');
      } else if (!profile.hasBTCPayConfig) {
        setInitialRoute('BTCPayOnboarding');
      } else {
        setInitialRoute('CardList');
      }
    } catch (error) {
      console.error('Configuration check error:', error);
      setInitialRoute('Main');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingOverlay visible={true} message="Loading..." />;
  }

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.black}
        translucent={false}
      />
      <NavigationContainer theme={darkTheme}>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            headerStyle: {
              backgroundColor: colors.backgroundSecondary,
            },
            headerTintColor: colors.white,
            headerTitleStyle: {
              fontWeight: '700',
              fontSize: 18,
              letterSpacing: 0.5,
            },
            headerShadowVisible: false,
            headerBackTitleVisible: false,
            animation: 'slide_from_right',
            contentStyle: {
              backgroundColor: colors.black,
            },
          }}>
          <Stack.Screen
            name="Main"
            component={CardListScreen}
            options={{
              headerShown: false,
              gestureEnabled: false,
              animation: 'fade',
            }}
          />
          <Stack.Screen
            name="BlinkOnboarding"
            component={BlinkOnboardingScreen}
            options={{
              title: 'Setup Blink Wallet',
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="BTCPayOnboarding"
            component={BTCPayOnboardingScreen}
            options={{
              title: 'Setup BTCPay Server',
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="CardList"
            component={CardListScreen}
            options={{
              title: 'Cards',
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen
            name="ScanCard"
            component={ScanCardScreen}
            options={{
              title: 'Program Card',
              animation: 'slide_from_bottom',
              headerStyle: {
                backgroundColor: colors.black,
              },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

export default App;
