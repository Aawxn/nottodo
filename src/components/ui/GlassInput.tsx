/**
 * GlassInput — Clean Text Input
 *
 * A minimal text input with:
 * - Clean rounded border
 * - Floating label
 * - Focus highlight
 * - Error state
 * - Secure text toggle for passwords
 */

import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Text,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
import Colors from '../../constants/colors';
import {borderRadius, fontSize, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface GlassInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  isPassword?: boolean;
  icon?: React.ReactNode;
}

const GlassInput: React.FC<GlassInputProps> = ({
  label,
  error,
  isPassword = false,
  icon,
  value,
  onFocus,
  onBlur,
  ...rest
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];
  const [isFocused, setIsFocused] = useState(false);
  const [secureText, setSecureText] = useState(isPassword);

  const labelAnim = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    labelAnim.value = withTiming(isFocused || value ? 1 : 0, {duration: 200});
  }, [isFocused, value, labelAnim]);

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      {translateY: interpolate(labelAnim.value, [0, 1], [0, -22])},
      {scale: interpolate(labelAnim.value, [0, 1], [1, 0.8])},
    ],
    color: interpolateColor(
      labelAnim.value,
      [0, 1],
      [colors.textTertiary, error ? Colors.error : Colors.accent.cyan],
    ),
  }));

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.inputBackground,
            borderColor: error
              ? Colors.error
              : isFocused
              ? Colors.accent.cyan
              : colors.surfaceBorder,
          },
        ]}>
        {/* Floating label */}
        <Animated.Text style={[styles.label, labelStyle]}>
          {label}
        </Animated.Text>

        <View style={styles.inputRow}>
          {icon && <View style={styles.icon}>{icon}</View>}

          <TextInput
            style={[
              styles.input,
              {color: colors.text},
              icon && styles.inputWithIcon,
            ]}
            value={value}
            placeholderTextColor={colors.textTertiary}
            secureTextEntry={secureText}
            onFocus={e => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={e => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            {...rest}
          />

          {isPassword && (
            <TouchableOpacity
              onPress={() => setSecureText(!secureText)}
              style={styles.toggleButton}>
              <Ionicons
                name={secureText ? 'eye-outline' : 'lock-closed-outline'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  container: {
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    position: 'relative',
  },
  label: {
    position: 'absolute',
    left: spacing.md,
    top: 18,
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '500',
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  inputWithIcon: {
    marginLeft: spacing.xs,
  },
  toggleButton: {
    padding: spacing.xs,
  },
  errorBorder: {
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
});

export default GlassInput;
