package com.kids.coloring.learning

import android.app.Application
import android.util.Log
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.RequestConfiguration

class KidsApp : Application() {

    override fun onCreate() {
        super.onCreate()
        instance = this

        // Initialize Google Mobile Ads & Mediation adapters with strict COPPA / G-rated policy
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
            MobileAds.initialize(this) { initializationStatus ->
                val statusMap = initializationStatus.adapterStatusMap
                for ((adapterClass, status) in statusMap) {
                    Log.d(
                        TAG,
                        "Mediation Adapter: $adapterClass | State: ${status.initializationState} | Latency: ${status.latency}ms | Info: ${status.description}"
                    )
                }
            }
        } catch (e: Exception) {
            // Gracefully degrade in offline/emulator environments
            Log.w(TAG, "MobileAds initialization skipped: ${e.message}")
        }
    }

    companion object {
        private const val TAG = "KidsAppAdMob"
        lateinit var instance: KidsApp
            private set
    }
}
