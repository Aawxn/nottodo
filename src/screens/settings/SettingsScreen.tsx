/**
 * SettingsScreen — User preferences and account management
 *
 * Clean settings screen with profile, theme toggle, notifications, and about.
 */

import React, {useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AnimatedBackground from '../../components/ui/AnimatedBackground';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {useAppSelector, useAppDispatch} from '../../store/hooks';
import {toggleTheme, toggleNotifications} from '../../store/slices/uiSlice';
import {useAuth} from '../../hooks/useAuth';

const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector(state => state.ui.theme);
  const notificationsEnabled = useAppSelector(
    state => state.ui.notificationsEnabled,
  );
  const user = useAppSelector(state => state.auth.user);
  const isDark = theme === 'dark';
  const colors = Colors[theme];
  const {logout} = useAuth();

  const handleThemeToggle = useCallback(() => {
    dispatch(toggleTheme());
  }, [dispatch]);

  const handleNotificationsToggle = useCallback(() => {
    dispatch(toggleNotifications());
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  }, [logout]);

  return (
    <AnimatedBackground>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInUp.delay(50).springify()}>
          <Text style={[styles.screenTitle, {color: colors.text}]}>
            Settings
          </Text>
        </Animated.View>

        {/* Profile Card */}
        <Animated.View entering={FadeInUp.delay(100).springify()}>
          <GlassCard style={styles.profileCard}>
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatar, {backgroundColor: Colors.accent.cyan + '18'}]}>
                <Text style={[styles.avatarText, {color: Colors.accent.cyan}]}>
                  {user?.displayName
                    ? user.displayName.charAt(0).toUpperCase()
                    : '?'}
                </Text>
              </View>
            </View>
            <Text style={[styles.profileName, {color: colors.text}]}>
              {user?.displayName || 'User'}
            </Text>
            <Text style={[styles.profileEmail, {color: colors.textSecondary}]}>
              {user?.email || 'No email'}
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Preferences */}
        <Animated.View entering={FadeInUp.delay(200).springify()}>
          <Text style={[styles.sectionTitle, {color: colors.textSecondary}]}>
            PREFERENCES
          </Text>
          <GlassCard style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons
                  name={isDark ? 'moon-outline' : 'sunny-outline'}
                  size={22}
                  color={colors.text}
                />
                <View>
                  <Text style={[styles.settingLabel, {color: colors.text}]}>
                    Dark Mode
                  </Text>
                  <Text
                    style={[styles.settingDesc, {color: colors.textTertiary}]}>
                    {isDark ? 'Night owl mode' : 'Light and bright'}
                  </Text>
                </View>
              </View>
              <Switch
                trackColor={{
                  false: colors.surfaceBorder,
                  true: Colors.accent.cyan + '50',
                }}
                thumbColor={isDark ? Colors.accent.cyan : '#f4f3f4'}
                onValueChange={handleThemeToggle}
                value={isDark}
              />
            </View>

            <View style={[styles.divider, {backgroundColor: colors.surfaceBorder}]} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="notifications-outline" size={22} color={colors.text} />
                <View>
                  <Text style={[styles.settingLabel, {color: colors.text}]}>
                    Deadline Reminders
                  </Text>
                  <Text
                    style={[styles.settingDesc, {color: colors.textTertiary}]}>
                    Get notified before deadlines
                  </Text>
                </View>
              </View>
              <Switch
                trackColor={{
                  false: colors.surfaceBorder,
                  true: Colors.accent.purple + '50',
                }}
                thumbColor={
                  notificationsEnabled ? Colors.accent.purple : '#f4f3f4'
                }
                onValueChange={handleNotificationsToggle}
                value={notificationsEnabled}
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* About */}
        <Animated.View entering={FadeInUp.delay(300).springify()}>
          <Text style={[styles.sectionTitle, {color: colors.textSecondary}]}>
            ABOUT
          </Text>
          <GlassCard style={styles.settingsCard}>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, {color: colors.textSecondary}]}>
                App Name
              </Text>
              <Text style={[styles.aboutValue, {color: colors.text}]}>
                NotToDo
              </Text>
            </View>

            <View style={[styles.divider, {backgroundColor: colors.surfaceBorder}]} />

            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, {color: colors.textSecondary}]}>
                Version
              </Text>
              <Text style={[styles.aboutValue, {color: colors.text}]}>
                1.0.0
              </Text>
            </View>

            <View style={[styles.divider, {backgroundColor: colors.surfaceBorder}]} />

            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, {color: colors.textSecondary}]}>
                Architecture
              </Text>
              <Text style={[styles.aboutValue, {color: colors.text}]}>
                React Native CLI + NestJS
              </Text>
            </View>

            <View style={[styles.divider, {backgroundColor: colors.surfaceBorder}]} />

            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, {color: colors.textSecondary}]}>
                State
              </Text>
              <Text style={[styles.aboutValue, {color: colors.text}]}>
                Redux Toolkit
              </Text>
            </View>

            <View style={[styles.divider, {backgroundColor: colors.surfaceBorder}]} />

            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, {color: colors.textSecondary}]}>
                Auth
              </Text>
              <Text style={[styles.aboutValue, {color: colors.text}]}>
                Firebase + JWT
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Sign Out */}
        <Animated.View entering={FadeInUp.delay(400).springify()}>
          <GlassButton
            title="Sign Out"
            onPress={handleLogout}
            variant="danger"
            style={styles.logoutButton}
          />
        </Animated.View>

        <Text style={[styles.footer, {color: colors.textTertiary}]}>
          Made with React Native
        </Text>
      </ScrollView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 20,
    paddingBottom: 100,
    paddingHorizontal: spacing.md,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: fontWeight.heavy,
    marginBottom: spacing.lg,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    marginBottom: spacing.lg,
  },
  avatarWrapper: {
    marginBottom: spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: fontWeight.heavy,
  },
  profileName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: fontSize.sm,
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    letterSpacing: 1.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  settingsCard: {
    marginBottom: spacing.lg,
    paddingVertical: spacing.xs,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  settingLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  settingDesc: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: spacing.xs,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  aboutLabel: {
    fontSize: fontSize.sm,
  },
  aboutValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  logoutButton: {
    marginTop: spacing.md,
    marginHorizontal: spacing.md,
  },
  footer: {
    textAlign: 'center',
    fontSize: fontSize.xs,
    marginTop: spacing.xl,
  },
});

export default SettingsScreen;
