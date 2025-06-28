import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, Lock, Shield, HelpCircle, Mail } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import Colors from '@/constants/Colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';

const AnimatedSwitch = Animated.createAnimatedComponent(TouchableOpacity);

const SettingsItem = ({
  title,
  icon,
  onPress,
  rightComponent
}: {
  title: string;
  icon: React.ReactNode;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
}) => {
  const { isDark } = useTheme();
  const theme = isDark ? Colors.dark : Colors.light;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderBottomWidth: 1,
        borderBottomColor: theme.border
      }}
    >
      <View style={{ marginRight: 16 }}>
        {icon}
      </View>
      <Text style={{
        flex: 1,
        fontSize: 16,
        fontFamily: 'Poppins-Medium',
        color: theme.text
      }}>
        {title}
      </Text>
      {rightComponent}
    </TouchableOpacity>
  );
};

const ThemeToggle = ({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) => {
  const togglePosition = useSharedValue(isDark ? 1 : 0);
  const theme = isDark ? Colors.dark : Colors.light;
  const common = Colors.common;

  useEffect(() => {
    togglePosition.value = withTiming(isDark ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  }, [isDark]);

  const animatedTrackStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        togglePosition.value,
        [0, 1],
        [theme.inputBackground, Colors.primary]
      ),
    };
  });

  const animatedThumbStyle = useAnimatedStyle(() => {
    return {
      transform: [{
        translateX: withTiming(togglePosition.value * 20, {
          duration: 300,
          easing: Easing.out(Easing.cubic),
        })
      }],
    };
  });

  return (
    <AnimatedSwitch
      onPress={onToggle}
      activeOpacity={0.8}
      style={[{
        width: 50,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        paddingHorizontal: 2,
      }, animatedTrackStyle]}
    >
      <Animated.View
        style={[{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: common.white,
          shadowColor: common.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 2.5,
          elevation: 2,
        }, animatedThumbStyle]}
      />
    </AnimatedSwitch>
  );
};

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggleTheme, isDark } = useTheme();
  const colorsTheme = isDark ? Colors.dark : Colors.light;
  const common = Colors.common;

  const handleGoBack = () => {
    router.back();
  };

  return (
    <View style={{
      flex: 1,
      backgroundColor: colorsTheme.background
    }}>
      {/* Header */}
      <View style={{
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: colorsTheme.border
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity
            onPress={handleGoBack}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: colorsTheme.inputBackground,
              marginRight: 12
            }}
          >
            <ArrowLeft
              size={24}
              color={colorsTheme.text}
            />
          </TouchableOpacity>
          <Text style={{
            fontSize: 28,
            fontFamily: 'Poppins-Bold',
            color: colorsTheme.text
          }}>
            Settings
          </Text>
        </View>
      </View>

      <ScrollView>
        {/* Theme Settings */}
        <View style={{ marginTop: 24 }}>
          <Text style={{
            paddingHorizontal: 24,
            fontSize: 14,
            fontFamily: 'Poppins-Medium',
            color: colorsTheme.secondaryText,
            marginBottom: 12
          }}>
            APPEARANCE
          </Text>

          <SettingsItem
            title="Dark Mode"
            icon={<View style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: isDark ? Colors.primary : colorsTheme.inputBackground,
              borderWidth: 1,
              borderColor: isDark ? Colors.primary : colorsTheme.border,
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              {isDark ? (
                <View style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: common.white
                }} />
              ) : null}
            </View>}
            onPress={toggleTheme}
            rightComponent={
              <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
            }
          />
        </View>

        {/* Account Settings */}
        <View style={{ marginTop: 32 }}>
          <Text style={{
            paddingHorizontal: 24,
            fontSize: 14,
            fontFamily: 'Poppins-Medium',
            color: colorsTheme.secondaryText,
            marginBottom: 12
          }}>
            ACCOUNT
          </Text>

          <SettingsItem
            title="Notifications"
            icon={<Bell size={24} color={colorsTheme.secondaryText} />}
            rightComponent={
              <ThemeToggle isDark={true} onToggle={() => { }} />
            }
          />

          <SettingsItem
            title="Change Password"
            icon={<Lock size={24} color={colorsTheme.secondaryText} />}
            onPress={() => router.push('/pages/change-password')}
          />

          <SettingsItem
            onPress={() => router.push('/pages/settings/privacySettings')}
            title="Privacy Settings"
            icon={<Shield size={24} color={colorsTheme.secondaryText} />}
          />
        </View>

        {/* Support */}
        <View style={{ marginTop: 32 }}>
          <Text style={{
            paddingHorizontal: 24,
            fontSize: 14,
            fontFamily: 'Poppins-Medium',
            color: colorsTheme.secondaryText,
            marginBottom: 12
          }}>
            SUPPORT
          </Text>

          {/* <SettingsItem
            title="Help Center"
            icon={<HelpCircle size={24} color={colorsTheme.secondaryText} />}
          /> */}

          <SettingsItem
            onPress={() => router.push('/pages/settings/contact')}
            title="Contact Us"
            icon={<Mail size={24} color={colorsTheme.secondaryText} />}
          />

          <SettingsItem
            onPress={() => router.push('/pages/settings/about')}
            title="About"
            icon={
              <View style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: Colors.primaryLight,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Text style={{
                  color: common.white,
                  fontFamily: 'Poppins-Bold',
                  fontSize: 12
                }}>i</Text>
              </View>
            }
          />
        </View>

        {/* Legal */}
        <View style={{ marginTop: 32, marginBottom: 40 }}>
          <Text style={{
            paddingHorizontal: 24,
            fontSize: 14,
            fontFamily: 'Poppins-Medium',
            color: colorsTheme.secondaryText,
            marginBottom: 12
          }}>
            LEGAL
          </Text>

          <SettingsItem
            onPress={() => router.push('/pages/settings/terms')}
            title="Terms of Service"
            icon={<Text style={{
              fontFamily: 'Poppins-Bold',
              fontSize: 16,
              color: colorsTheme.secondaryText
            }}>TOS</Text>}
          />

          <SettingsItem
            onPress={() => router.push('/pages/settings/privacy')}
            title="Privacy Policy"
            icon={<Text style={{
              fontFamily: 'Poppins-Bold',
              fontSize: 16,
              color: colorsTheme.secondaryText
            }}>PP</Text>}
          />
        </View>
      </ScrollView>
    </View>
  );
}