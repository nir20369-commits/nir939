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
    private val prefs = appContext.getSharedPreferences("kids_audio_prefs", Context.MODE_PRIVATE)
    private val sampleRate = 44100
    private var isMuted: Boolean = false
    private var sfxVolume: Float = prefs.getFloat("sfx_volume", 0.85f).coerceIn(0f, 1f)
    private val activeTrackCount = AtomicInteger(0)
    private val hapticManager by lazy { com.kids.coloring.learning.haptics.HapticManager.getInstance(appContext) }

    fun isMusicEnabled(): Boolean = prefs.getBoolean("bg_music_enabled", true)

    fun setMusicEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("bg_music_enabled", enabled).apply()
    }

    fun setMuted(muted: Boolean) {
        isMuted = muted
    }

    fun getSfxVolume(): Float = sfxVolume

    fun setSfxVolume(vol: Float) {
        sfxVolume = vol.coerceIn(0f, 1f)
        prefs.edit().putFloat("sfx_volume", sfxVolume).apply()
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
        if (isMuted || sfxVolume <= 0.01f) return
        if (activeTrackCount.get() >= 6) return
        activeTrackCount.incrementAndGet()
        val scaledSamples = if (sfxVolume < 0.99f) {
            ShortArray(samples.size) { idx ->
                (samples[idx] * sfxVolume).toInt().toShort()
            }
        } else {
            samples
        }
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
                .setBufferSizeInBytes(scaledSamples.size * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setSessionId(AudioManager.AUDIO_SESSION_ID_GENERATE)
                .build()

            track.write(scaledSamples, 0, scaledSamples.size)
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

    /**
     * Play clean musical note for Animal Piano Band (supports wave shapes "sine", "triangle", "square")
     */
    fun playMusicalNote(freq: Double, waveType: String = "triangle") {
        hapticManager.performClickHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 360
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)

            for (i in 0 until numSamples) {
                val progress = i.toDouble() / numSamples
                val phase = (i * freq / sampleRate) % 1.0
                val rawWave = when (waveType) {
                    "square" -> if (phase < 0.5) 0.6 else -0.6
                    "triangle" -> 1.0 - 4.0 * kotlin.math.abs(phase - 0.5)
                    else -> sin(2.0 * Math.PI * phase)
                }
                val env = (1.0 - progress) * (1.0 - progress * 0.4)
                samples[i] = (rawWave * Short.MAX_VALUE * 0.42 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * Cute procedural animal band sound effect
     */
    fun playAnimalSynth(animal: String) {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val baseFreq = when (animal) {
                "cat" -> 660.0
                "dog" -> 260.0
                "duck" -> 420.0
                "bird" -> 1180.0
                "lion" -> 145.0
                "cow" -> 150.0
                "frog" -> 210.0
                "elephant" -> 310.0
                else -> 195.0
            }
            val durationMs = if (animal == "cow") 380 else 240
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val modFreq = when (animal) {
                    "cat" -> baseFreq + sin(p * Math.PI) * 190.0
                    "bird" -> baseFreq + sin(p * Math.PI * 5) * 320.0
                    "lion" -> baseFreq * (1.0 - 0.35 * p)
                    "cow" -> baseFreq + sin(p * Math.PI) * 32.0 - p * 28.0
                    "frog" -> baseFreq + p * 220.0
                    "elephant" -> baseFreq + sin(p * Math.PI) * 260.0
                    else -> baseFreq * (1.0 - 0.15 * p)
                }
                val angle = 2.0 * Math.PI * i * modFreq / sampleRate
                val env = (1.0 - p)
                samples[i] = (sin(angle) * Short.MAX_VALUE * 0.45 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playDrum() {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val numSamples = (sampleRate * 0.22).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 150.0 - 102.0 * p
                val env = (1.0 - p) * (1.0 - p)
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.72 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playGuitar() = playMusicalNote(329.63, "triangle")
    fun playBell() = playMusicalNote(880.0, "sine")
    fun playXylophone() = playChime()
    fun playTrumpet() = playMusicalNote(554.37, "square")

    fun playCartoonLaser() {
        hapticManager.performClickHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val numSamples = (sampleRate * 0.24).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 1200.0 * (1.0 - 0.84 * p)
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.42 * (1.0 - p)).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playWhistle() {
        hapticManager.performClickHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val numSamples = (sampleRate * 0.28).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 640.0 + sin(p * Math.PI) * 680.0
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.4 * (1.0 - p)).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * Celebratory joyful mission cheer & ascending triumph arpeggio
     */
    fun playMissionCompleteCheer() {
        hapticManager.performLevelCompleteHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val notes = doubleArrayOf(523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98)
            val noteDurationMs = 95
            val totalSamples = (sampleRate * (notes.size * noteDurationMs / 1000.0)).toInt()
            val samples = ShortArray(totalSamples)
            var idx = 0
            for (freq in notes) {
                val count = (sampleRate * (noteDurationMs / 1000.0)).toInt()
                for (i in 0 until count) {
                    val p = i.toDouble() / count
                    val env = (1.0 - p * 0.7)
                    val s = sin(2.0 * Math.PI * i * freq / sampleRate)
                    if (idx < totalSamples) {
                        samples[idx++] = (s * Short.MAX_VALUE * 0.5 * env).toInt().toShort()
                    }
                }
            }
            playPcmBuffer(samples)
        }
    }

    /**
     * Sparkling bubble pop when tapping interactive celebration stars
     */
    fun playStarPopBurst(pitchMultiplier: Float = 1.0f) {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 130
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = (720.0 + 700.0 * p) * pitchMultiplier
                val env = (1.0 - p)
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.48 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playCartoonBoing() {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 220
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 220.0 + sin(p * Math.PI * 5.0) * 160.0 + p * 180.0
                val env = (1.0 - p)
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.46 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playFunnySqueak() {
        hapticManager.performClickHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 135
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 880.0 + sin(p * Math.PI * 2.0) * 620.0
                val env = sin(p * Math.PI)
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.38 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playGiggleChime() {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val notes = doubleArrayOf(659.25, 783.99, 987.77, 1318.51)
            val noteMs = 60
            val total = (sampleRate * (notes.size * noteMs / 1000.0)).toInt()
            val samples = ShortArray(total)
            var idx = 0
            for (f in notes) {
                val cnt = (sampleRate * (noteMs / 1000.0)).toInt()
                for (i in 0 until cnt) {
                    val p = i.toDouble() / cnt
                    if (idx < total) {
                        samples[idx++] = (sin(2.0 * Math.PI * i * f / sampleRate) * Short.MAX_VALUE * 0.42 * (1.0 - p * 0.75)).toInt().toShort()
                    }
                }
            }
            playPcmBuffer(samples)
        }
    }

    fun playBalloonBounce() {
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val durationMs = 95
            val numSamples = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(numSamples)
            for (i in 0 until numSamples) {
                val p = i.toDouble() / numSamples
                val freq = 220.0 + sin(p * Math.PI) * 165.0
                val env = (1.0 - p) * 0.6
                samples[i] = (sin(2.0 * Math.PI * i * freq / sampleRate) * Short.MAX_VALUE * 0.25 * env).toInt().toShort()
            }
            playPcmBuffer(samples)
        }
    }

    fun playBubblePop(count: Int = 1, isGolden: Boolean = false) {
        val pitch = (0.9f + ((count.coerceIn(1, 12) - 1) * 0.06f))
        playStarPopBurst(pitch)
        if (isGolden) {
            playGiggleChime()
        }
    }

    fun playPuzzleSnapCheer() {
        hapticManager.performSnapHaptic()
        if (isMuted) return
        CoroutineScope(Dispatchers.Default).launch {
            val notes = doubleArrayOf(587.33, 880.0, 1174.66)
            val noteMs = 65
            val total = (sampleRate * (notes.size * noteMs / 1000.0)).toInt()
            val samples = ShortArray(total)
            var idx = 0
            for (f in notes) {
                val cnt = (sampleRate * (noteMs / 1000.0)).toInt()
                for (i in 0 until cnt) {
                    val p = i.toDouble() / cnt
                    if (idx < total) {
                        samples[idx++] = (sin(2.0 * Math.PI * i * f / sampleRate) * Short.MAX_VALUE * 0.45 * (1.0 - p)).toInt().toShort()
                    }
                }
            }
            playPcmBuffer(samples)
        }
    }

    fun playRandomCartoonStickerSfx() {
        when ((0..3).random()) {
            0 -> playCartoonBoing()
            1 -> playFunnySqueak()
            2 -> playGiggleChime()
            else -> playStarPopBurst(1.15f)
        }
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
