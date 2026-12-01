package com.kids.coloring.learning.haptics

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

/**
 * Dedicated tactile Android haptic feedback vibration utility.
 * Delivers tactile sensation when a child clicks a button, places a sticker,
 * snaps a puzzle piece, or completes a game level.
 */
class HapticManager(private val context: Context) {

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val vibratorManager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        vibratorManager?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    var isHapticsEnabled: Boolean = true

    /**
     * Subtle tactile click for standard button taps, color selection,
     * card taps, and letter ribbons.
     */
    fun performClickHaptic() {
        if (!isHapticsEnabled || vibrator == null || !vibrator.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK))
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(18, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(18)
            }
        } catch (_: Exception) {}
    }

    /**
     * Celebratory rhythmic fanfare vibration pattern when a child successfully completes
     * a game level, solves a jigsaw puzzle, matches all memory cards, or saves a masterpiece.
     */
    fun performLevelCompleteHaptic() {
        if (!isHapticsEnabled || vibrator == null || !vibrator.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                // Rhythmic victory burst: tap, pause, tap, pause, triumphant long pulse
                val timings = longArrayOf(0, 35, 45, 50, 60, 130)
                val amplitudes = intArrayOf(0, 180, 0, 220, 0, 255)
                vibrator.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(longArrayOf(0, 40, 50, 60, 60, 130), -1)
            }
        } catch (_: Exception) {}
    }

    /**
     * Tactile snap sensation when a jigsaw piece snaps into place or a sticker is placed.
     */
    fun performSnapHaptic() {
        if (!isHapticsEnabled || vibrator == null || !vibrator.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK))
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(22, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(22)
            }
        } catch (_: Exception) {}
    }

    /**
     * Gentle double buzz for blocked action or invalid parent gate equation answer.
     */
    fun performWarningHaptic() {
        if (!isHapticsEnabled || vibrator == null || !vibrator.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val timings = longArrayOf(0, 45, 55, 45)
                val amplitudes = intArrayOf(0, 190, 0, 190)
                vibrator.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(longArrayOf(0, 45, 55, 45), -1)
            }
        } catch (_: Exception) {}
    }

    /**
     * Celebratory vibration pattern when a child succeeds.
     */
    fun performSuccessHaptic() {
        performLevelCompleteHaptic()
    }

    /**
     * Warning vibration pattern for errors.
     */
    fun performErrorHaptic() {
        performWarningHaptic()
    }

    companion object {
        @Volatile
        private var instance: HapticManager? = null

        fun getInstance(context: Context): HapticManager {
            return instance ?: synchronized(this) {
                instance ?: HapticManager(context.applicationContext).also { instance = it }
            }
        }
    }
}

fun performSuccessHaptic(context: Context) {
    HapticManager.getInstance(context).performSuccessHaptic()
}

fun performErrorHaptic(context: Context) {
    HapticManager.getInstance(context).performErrorHaptic()
}
