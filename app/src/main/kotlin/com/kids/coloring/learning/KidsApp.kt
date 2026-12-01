package com.kids.coloring.learning

import android.app.Application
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
    }

    companion object {
        lateinit var instance: KidsApp
            private set
    }
}
