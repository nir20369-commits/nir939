package com.kids.coloring.learning.voice

import android.content.Context
import android.speech.tts.TextToSpeech
import android.util.Log
import com.kids.coloring.learning.localization.LocalizationManager
import java.util.Locale

class VoiceOverManager private constructor(context: Context) : TextToSpeech.OnInitListener {

    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private var isInitialized = false
    private var isMuted = false
    private var currentLocale: Locale = Locale.US

    var isVoiceoverEnabled: Boolean
        get() = !isMuted
        set(value) {
            setMuted(!value)
        }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            applyLocale(currentLocale)
            tts?.setPitch(1.15f) // Friendly kid-oriented cheerful pitch
            tts?.setSpeechRate(0.92f) // Slightly slower for clear child comprehension
            isInitialized = true
        }
    }

    private fun applyLocale(locale: Locale) {
        val result = tts?.setLanguage(locale)
        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
            Log.w("VoiceOverManager", "TTS locale ${locale.toLanguageTag()} unavailable, falling back to US English.")
            tts?.setLanguage(Locale.US)
        }
    }

    fun setLanguage(languageCode: String) {
        val target = LocalizationManager.speechLocaleMap[languageCode] ?: Locale.US
        currentLocale = target
        if (isInitialized) {
            applyLocale(target)
        }
    }

    fun setMuted(muted: Boolean) {
        isMuted = muted
        if (muted) {
            stop()
        }
    }

    fun speak(text: String, queueMode: Int = TextToSpeech.QUEUE_FLUSH) {
        if (isMuted || !isInitialized || text.isBlank()) return
        try {
            tts?.speak(text, queueMode, null, text.hashCode().toString())
        } catch (e: Exception) {
            Log.e("VoiceOverManager", "Error speaking: ${e.message}")
        }
    }

    fun speakMissionCheer(missionTitle: String, starsEarned: Int) {
        val cheers = listOf(
            "Hooray! Super star! You finished $missionTitle and won $starsEarned stars!",
            "Woohoo! Amazing job completing $missionTitle! Plus $starsEarned bonus stars!",
            "Yay! Champion! You completed $missionTitle for $starsEarned shiny stars!"
        )
        speak(cheers.random())
    }

    fun stop() {
        try {
            tts?.stop()
        } catch (_: Exception) {}
    }

    fun shutdown() {
        try {
            tts?.stop()
            tts?.shutdown()
            tts = null
            isInitialized = false
        } catch (_: Exception) {}
    }

    companion object {
        @Volatile
        private var instance: VoiceOverManager? = null

        fun getInstance(context: Context): VoiceOverManager {
            return instance ?: synchronized(this) {
                instance ?: VoiceOverManager(context.applicationContext).also { instance = it }
            }
        }

        fun speak(context: Context, text: String) {
            getInstance(context).speak(text)
        }
    }
}
