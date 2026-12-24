package com.kids.coloring.learning

import android.app.Application
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.RequestConfiguration
import com.kids.coloring.learning.data.AppDatabase
import com.kids.coloring.learning.haptics.HapticManager

class KidsApp : Application() {

    lateinit var database: AppDatabase
        private set

    lateinit var hapticManager: HapticManager
        private set

    override fun onCreate() {
        super.onCreate()
        instance = this

        // Initialize Local Device Room Database (100% on-device storage)
        database = AppDatabase.getInstance(this)

        // Initialize Tactile Android Haptic Engine
        hapticManager = HapticManager.getInstance(this)

        // Initialize Google Mobile Ads with strict COPPA & Designed-for-Families G-rated policy
        try {
            val requestConfig = RequestConfiguration.Builder()
                .setTagForChildDirectedTreatment(
                    RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE
                )
                .setTagForUnderAgeOfConsent(
                    RequestConfiguration.TAG_FOR_UNDER_AGE_OF_CONSENT_TRUE
                )
                .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                .build()
            MobileAds.setRequestConfiguration(requestConfig)
            MobileAds.initialize(this) {}
        } catch (_: Exception) {
            // Gracefully degrade in offline/emulator environments
        }
    }

    companion object {
        lateinit var instance: KidsApp
            private set
    }
}
