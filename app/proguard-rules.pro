# ProGuard rules for Kids Coloring & Learning Games

# Jetpack Compose
-keepclassmembers class * extends androidx.compose.ui.Modifier { *; }

# Room Database
-keepclassmembers class * extends androidx.room.RoomDatabase { *; }
-dontwarn androidx.room.paging.**

# Kotlin Coroutines
-keepnames class kotlinx.coroutines.internal.MainDispatcherFactory {}
-keepnames class kotlinx.coroutines.CoroutineExceptionHandler {}

# Google Play Billing
-keep class com.android.billingclient.api.** { *; }

# Google Mobile Ads (AdMob) & Mediation Adapters
-keep public class com.google.android.gms.ads.** { public *; }
-keep class com.google.ads.mediation.** { *; }
-dontwarn com.google.ads.mediation.**

# Meta Audience Network
-keep class com.facebook.ads.** { *; }
-dontwarn com.facebook.ads.**

# AppLovin
-keep class com.applovin.** { *; }
-dontwarn com.applovin.**

# Unity Ads
-keep class com.unity3d.** { *; }
-dontwarn com.unity3d.**

# ironSource (LevelPlay)
-keep class com.ironsource.** { *; }
-dontwarn com.ironsource.**

# Liftoff / Vungle
-keep class com.vungle.ads.** { *; }
-dontwarn com.vungle.ads.**

# Mintegral
-keep class com.mbridge.msdk.** { *; }
-dontwarn com.mbridge.msdk.**

# WebView & JavaScript Interface for AI Studio App
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclassmembers class * extends android.webkit.WebViewClient { *; }
-keepclassmembers class * extends android.webkit.WebChromeClient { *; }
-dontwarn android.webkit.**
