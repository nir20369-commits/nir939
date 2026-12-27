plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.kids.coloring.learning"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.kids.coloring.learning"
        minSdk = 24
        targetSdk = 35
        versionCode = 200
        versionName = "2.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        val geminiApiKey = System.getenv("GEMINI_API_KEY") ?: ""
        buildConfigField("String", "GEMINI_API_KEY", "\"$geminiApiKey\"")

        // Google AdMob Official Test App ID & Unit IDs (Override ADMOB_APP_ID via gradle.properties for release)
        val admobAppId = (project.findProperty("ADMOB_APP_ID") as? String)
            ?.takeIf { it.isNotBlank() }
            ?: "ca-app-pub-3940256099942544~3347511713"
        manifestPlaceholders["admobAppId"] = admobAppId
        buildConfigField("String", "ADMOB_BANNER_UNIT_ID", "\"ca-app-pub-3940256099942544/6300978111\"")
        buildConfigField("String", "ADMOB_INTERSTITIAL_UNIT_ID", "\"ca-app-pub-3940256099942544/1033173712\"")
        buildConfigField("String", "ADMOB_REWARDED_UNIT_ID", "\"ca-app-pub-3940256099942544/5224354917\"")
        buildConfigField("String", "ADMOB_NATIVE_UNIT_ID", "\"ca-app-pub-3940256099942544/2247696110\"")
        buildConfigField("String", "ADMOB_APP_OPEN_UNIT_ID", "\"ca-app-pub-3940256099942544/9257395921\"")
        buildConfigField("boolean", "COPPA_CHILD_DIRECTED", "true")
        buildConfigField("boolean", "COPPA_NON_PERSONALIZED_ONLY", "true")
    }

    signingConfigs {
        create("release") {
            val keystorePath = project.findProperty("RELEASE_STORE_FILE") as? String ?: "release-key.jks"
            storeFile = file(keystorePath)
            storePassword = project.findProperty("RELEASE_STORE_PASSWORD") as? String ?: ""
            keyAlias = project.findProperty("RELEASE_KEY_ALIAS") as? String ?: ""
            keyPassword = project.findProperty("RELEASE_KEY_PASSWORD") as? String ?: ""
        }
    }

    buildTypes {
        release {
            val keyFile = project.findProperty("RELEASE_STORE_FILE") as? String
            if (keyFile != null && file(keyFile).exists()) {
                signingConfig = signingConfigs.getByName("release")
            } else {
                signingConfig = signingConfigs.getByName("debug")
            }
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }

    androidResources {
        noCompress += listOf("mp3", "wav", "ogg", "json", "webmanifest", "png", "jpg", "jpeg", "webp", "js", "css", "html", "svg", "woff2")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.10.0")
    implementation("androidx.webkit:webkit:1.12.1")

    // Google AdMob (Configured strictly for COPPA & Google Play Designed for Families)
    implementation("com.google.android.gms:play-services-ads:23.6.0")

    // Google Mobile Ads Mediation Adapters (Multi-Network Bidding, compatible with GMA 23.6.0)
    // Link live network IDs & ad units inside the AdMob Console to activate bidding.
    implementation("com.google.ads.mediation:facebook:6.18.0.0")     // Meta Audience Network
    implementation("com.google.ads.mediation:applovin:13.1.0.0")     // AppLovin
    implementation("com.google.ads.mediation:unity:4.12.5.1")        // Unity Ads
    implementation("com.google.ads.mediation:ironsource:8.4.0.0")    // ironSource (LevelPlay)
    implementation("com.google.ads.mediation:vungle:7.4.0.0")        // Liftoff / Vungle
    implementation("com.google.ads.mediation:mintegral:16.8.11.0")   // Mintegral
}
