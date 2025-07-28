# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# ViroAR specific rules
-keep class com.viromedia.bridge.** { *; }
-keep class com.viro.core.** { *; }
-dontwarn com.viromedia.**
-dontwarn com.viro.**

# Google AR Core
-keep class com.google.ar.core.** { *; }
-dontwarn com.google.ar.core.**

# Add any project specific keep options here:
