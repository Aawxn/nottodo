/**
 * LoginScreen — User authentication
 *
 * Clean minimal login screen with email/password inputs.
 */

import React, {useState, useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AnimatedBackground from '../../components/ui/AnimatedBackground';
import GlassCard from '../../components/ui/GlassCard';
import GlassInput from '../../components/ui/GlassInput';
import GlassButton from '../../components/ui/GlassButton';
import {useAuth} from '../../hooks/useAuth';
import {validateEmail, validatePassword} from '../../utils/validators';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import type {AuthStackParamList} from '../../types/navigation';

type LoginNav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginNav>();
  const {login, loading, error, clearError} = useAuth();
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formErrors, setFormErrors] = useState<{
    email?: string | null;
    password?: string | null;
  }>({});

  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{translateX: shakeX.value}],
  }));

  const triggerShake = () => {
    shakeX.value = withSequence(
      withTiming(-10, {duration: 50}),
      withTiming(10, {duration: 50}),
      withTiming(-10, {duration: 50}),
      withTiming(10, {duration: 50}),
      withTiming(0, {duration: 50}),
    );
  };

  const handleLogin = useCallback(() => {
    clearError();
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    setFormErrors({email: emailError, password: passwordError});
    if (emailError || passwordError) {
      triggerShake();
      return;
    }
    login(email.trim(), password);
  }, [email, password, login, clearError]);

  return (
    <AnimatedBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          {/* Header */}
          <Animated.View
            entering={FadeInUp.delay(200).springify()}
            style={styles.header}>
            <Text style={[styles.appName, {color: colors.text}]}>NotToDo</Text>
            <Text style={[styles.tagline, {color: colors.textSecondary}]}>
              Your tasks, beautifully organized
            </Text>
          </Animated.View>

          {/* Login Card */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Animated.View style={shakeStyle}>
              <GlassCard style={styles.card}>
                <Text style={[styles.cardTitle, {color: colors.text}]}>
                  Welcome Back
                </Text>
                <Text style={[styles.cardSubtitle, {color: colors.textSecondary}]}>
                  Sign in to your account
                </Text>

                {error && (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>{error}</Text>
                  </View>
                )}

                <GlassInput
                  label="Email"
                  value={email}
                  onChangeText={text => {
                    setEmail(text);
                    if (formErrors.email) {
                      setFormErrors(prev => ({...prev, email: null}));
                    }
                  }}
                  error={formErrors.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />

                <GlassInput
                  label="Password"
                  value={password}
                  onChangeText={text => {
                    setPassword(text);
                    if (formErrors.password) {
                      setFormErrors(prev => ({...prev, password: null}));
                    }
                  }}
                  error={formErrors.password}
                  isPassword
                  autoComplete="password"
                />

                <GlassButton
                  title="Sign In"
                  onPress={handleLogin}
                  loading={loading}
                  style={styles.loginButton}
                />

                <TouchableOpacity
                  onPress={() => navigation.navigate('Register')}
                  style={styles.linkContainer}>
                  <Text style={[styles.linkText, {color: colors.textSecondary}]}>
                    Don't have an account?{' '}
                    <Text style={styles.linkHighlight}>Sign Up</Text>
                  </Text>
                </TouchableOpacity>
              </GlassCard>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  appName: {
    fontSize: 36,
    fontWeight: fontWeight.heavy,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: fontSize.md,
    marginTop: spacing.xs,
  },
  card: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  cardTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorBannerText: {
    color: Colors.error,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  loginButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  linkContainer: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  linkText: {
    fontSize: fontSize.sm,
  },
  linkHighlight: {
    color: Colors.accent.cyan,
    fontWeight: fontWeight.semibold,
  },
});

export default LoginScreen;
