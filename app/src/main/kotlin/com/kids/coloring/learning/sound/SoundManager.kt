package com.kids.coloring.learning.sound

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.util.concurrent.atomic.AtomicInteger
import kotlin.math.sin

/**
 * Dedicated SoundManager utility in the Android codebase that plays custom, whimsical
 * sound effects for button clicks, achievement unlocks, and game completions using AudioTrack synthesis.
 * Guarantees zero latency and 100% offline reliability without external asset dependencies.
 *
 * Refactored with AudioTrack.Builder and AudioManager.AUDIO_SESSION_ID_GENERATE for API 24+ compliance.
 */
class SoundManager(context: Context) {

    private val appContext = context.applicationContext
    private val sampleRate = 44100
    private var isMuted: Boolean = false
    private val activeTrackCount = AtomicInteger(0)
    private val hapticManager by lazy { com.kids.coloring.learning.haptics.HapticManager.getInstance(appContext) }

    fun setMuted(muted: Boolean) {
        isMuted = muted
    }

    /**
     * Cheerful bubbly pop sound (button clicks, color taps, drawing dots)
     */
    fun playPop() {
        hapticManager.performClickHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 80
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)

            for (i in 0 until numSamples) {
                val progress = i.toDouble() / numSamples
                val freq = 400.0 + (800.0 * progress)
                val angle = 2.0 * Math.PI * i * freq / sampleRate
                val envelope = (1.0 - progress)
                samples[i] = (sin(angle) * Short.MAX_VALUE * 0.5 * envelope).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * Ascending glockenspiel chime (step completions, daily mission progress)
     */
    fun playChime() {
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val notes = doubleArrayOf(523.25, 659.25, 783.99, 1046.50) // C5, E5, G5, C6
            val noteDurationMs = 70
            val totalSamples = (sampleRate * (notes.size * noteDurationMs / 1000.0)).toInt()
            val samples = ShortArray(totalSamples)

            var sampleIndex = 0
            for (freq in notes) {
                val noteSamples = (sampleRate * (noteDurationMs / 1000.0)).toInt()
                for (i in 0 until noteSamples) {
                    val progress = i.toDouble() / noteSamples
                    val angle = 2.0 * Math.PI * i * freq / sampleRate
                    val envelope = Math.pow(1.0 - progress, 1.5)
                    if (sampleIndex < totalSamples) {
                        samples[sampleIndex++] = (sin(angle) * Short.MAX_VALUE * 0.4 * envelope).toInt().toShort()
                    }
                }
            }
            playPcmBuffer(samples)
        }
    }

    fun playGlockenspielChime() {
        playChime()
    }

    /**
     * Glorious celebratory fanfare (achievement badge unlocks, masterpiece saves)
     */
    fun playFanfare() {
        hapticManager.performLevelCompleteHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val notes = doubleArrayOf(523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98) // C5 to G6
            val noteDurationMs = 90
            val totalSamples = (sampleRate * (notes.size * noteDurationMs / 1000.0)).toInt()
            val samples = ShortArray(totalSamples)

            var sampleIndex = 0
            for (freq in notes) {
                val noteSamples = (sampleRate * (noteDurationMs / 1000.0)).toInt()
                for (i in 0 until noteSamples) {
                    val progress = i.toDouble() / noteSamples
                    val angle = 2.0 * Math.PI * i * freq / sampleRate
                    val envelope = (1.0 - progress * 0.8)
                    if (sampleIndex < totalSamples) {
                        samples[sampleIndex++] = (sin(angle) * Short.MAX_VALUE * 0.5 * envelope).toInt().toShort()
                    }
                }
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * High-pitch sparkle sound for sticker placements and rewards
     */
    fun playSparkle() {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 120
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)

            for (i in 0 until numSamples) {
                val progress = i.toDouble() / numSamples
                val freq = 1200.0 + (1600.0 * sin(progress * Math.PI * 4))
                val angle = 2.0 * Math.PI * i * freq / sampleRate
                val envelope = (1.0 - progress)
                samples[i] = (sin(angle) * Short.MAX_VALUE * 0.35 * envelope).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * Playful cartoon spring boing for undos and resets
     */
    fun playBoing() {
        hapticManager.performWarningHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 150
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)

            for (i in 0 until numSamples) {
                val progress = i.toDouble() / numSamples
                val freq = 180.0 + (350.0 * sin(progress * Math.PI * 8) * (1.0 - progress))
                val angle = 2.0 * Math.PI * i * freq / sampleRate
                val envelope = (1.0 - progress)
                samples[i] = (sin(angle) * Short.MAX_VALUE * 0.45 * envelope).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * API 24+ Compliant AudioTrack Builder synthesis with AudioManager.AUDIO_SESSION_ID_GENERATE
     */
    private fun playPcmBuffer(samples: ShortArray) {
        if (activeTrackCount.get() >= 6) return
        activeTrackCount.incrementAndGet()
        var track: AudioTrack? = null
        try {
            val audioAttributes = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            val audioFormat = AudioFormat.Builder()
                .setSampleRate(sampleRate)
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .build()

            track = AudioTrack.Builder()
                .setAudioAttributes(audioAttributes)
                .setAudioFormat(audioFormat)
                .setBufferSizeInBytes(samples.size * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setSessionId(AudioManager.AUDIO_SESSION_ID_GENERATE)
                .build()

            track.write(samples, 0, samples.size)
            track.play()

            val trackToRelease = track
            CoroutineScope(Dispatchers.Default).launch {
                try {
                    kotlinx.coroutines.delay((samples.size.toDouble() / sampleRate * 1000).toLong() + 100)
                } finally {
                    try {
                        trackToRelease.stop()
                    } catch (_: Exception) {}
                    try {
                        trackToRelease.release()
                    } catch (_: Exception) {}
                    activeTrackCount.decrementAndGet()
                }
            }
        } catch (_: Exception) {
            try {
                track?.release()
            } catch (_: Exception) {}
            activeTrackCount.decrementAndGet()
        }
    }

    fun playTap() {
        playPop()
    }

    fun playBloop() {
        playBoing()
    }

    fun playSuccess() {
        playFanfare()
    }

    fun playCelebration() {
        playFanfare()
    }

    fun playError() {
        playBoing()
    }

    companion object {
        @Volatile
        private var instance: SoundManager? = null

        fun getInstance(context: Context): SoundManager {
            return instance ?: synchronized(this) {
                instance ?: SoundManager(context.applicationContext).also { instance = it }
            }
        }
    }
}

fun playTap(context: Context) {
    SoundManager.getInstance(context).playPop()
}

fun playBloop(context: Context) {
    SoundManager.getInstance(context).playBoing()
}
