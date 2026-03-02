/**
 * RegisterScreen — New user registration
 *
 * Clean registration form with password strength indicator.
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
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  getPasswordStrength,
  PASSWORD_STRENGTH_LABELS,
  PASSWORD_STRENGTH_COLORS,
} from '../../utils/validators';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing, borderRadius} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import type {AuthStackParamList} from '../../types/navigation';

type RegisterNav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterNav>();
  const {register, loading, error, clearError} = useAuth();
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formErrors, setFormErrors] = useState<{
    displayName?: string | null;
    email?: string | null;
    password?: string | null;
    confirmPassword?: string | null;
  }>({});

  const passwordStrength = getPasswordStrength(password);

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

  const handleRegister = useCallback(() => {
    clearError();
    const nameError = !displayName.trim() ? 'Display name is required' : null;
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmError = validateConfirmPassword(password, confirmPassword);

    setFormErrors({
      displayName: nameError,
      email: emailError,
      password: passwordError,
      confirmPassword: confirmError,
    });

    if (nameError || emailError || passwordError || confirmError) {
      triggerShake();
      return;
    }

    register(email.trim(), password, displayName.trim());
  }, [displayName, email, password, confirmPassword, register, clearError]);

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
              Create your account
            </Text>
          </Animated.View>

          {/* Registration Card */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Animated.View style={shakeStyle}>
              <GlassCard style={styles.card}>
                <Text style={[styles.cardTitle, {color: colors.text}]}>
                  Get Started
                </Text>
                <Text style={[styles.cardSubtitle, {color: colors.textSecondary}]}>
                  Fill in your details below
                </Text>

                {error && (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>{error}</Text>
                  </View>
                )}

                <GlassInput
                  label="Display Name"
                  value={displayName}
                  onChangeText={text => {
                    setDisplayName(text);
                    if (formErrors.displayName) {
                      setFormErrors(prev => ({...prev, displayName: null}));
                    }
                  }}
                  error={formErrors.displayName}
                  autoCapitalize="words"
                />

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
                />

                {/* Password strength indicator */}
                {password.length > 0 && (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBar}>
                      {[1, 2, 3, 4].map(level => (
                        <View
                          key={level}
                          style={[
                            styles.strengthSegment,
                            {
                              backgroundColor:
                                passwordStrength >= level
                                  ? PASSWORD_STRENGTH_COLORS[passwordStrength]
                                  : colors.surfaceBorder,
                            },
                          ]}
                        />
                      ))}
                    </View>
                    <Text
                      style={[
                        styles.strengthLabel,
                        {color: PASSWORD_STRENGTH_COLORS[passwordStrength]},
                      ]}>
                      {PASSWORD_STRENGTH_LABELS[passwordStrength]}
                    </Text>
                  </View>
                )}

                <GlassInput
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={text => {
                    setConfirmPassword(text);
                    if (formErrors.confirmPassword) {
                      setFormErrors(prev => ({
                        ...prev,
                        confirmPassword: null,
                      }));
                    }
                  }}
                  error={formErrors.confirmPassword}
                  isPassword
                />

                <GlassButton
                  title="Create Account"
                  onPress={handleRegister}
                  loading={loading}
                  style={styles.registerButton}
                />

                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}
                  style={styles.linkContainer}>
                  <Text style={[styles.linkText, {color: colors.textSecondary}]}>
                    Already have an account?{' '}
                    <Text style={styles.linkHighlight}>Sign In</Text>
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
    paddingVertical: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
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
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: -spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  strengthBar: {
    flexDirection: 'row',
    flex: 1,
    gap: 4,
    marginRight: spacing.sm,
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    minWidth: 40,
  },
  registerButton: {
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

export default RegisterScreen;
