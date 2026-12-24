package com.kids.coloring.learning.data

import android.content.Context

enum class CelebrationStyle(
    val id: String,
    val label: String,
    val emoji: String,
    val description: String
) {
    CONFETTI("confetti", "Classic Confetti", "🎊", "Colorful rainbow confetti rain"),
    STARS("stars", "Starry Fireworks", "🌟", "Golden shining star bursts"),
    BALLOONS("balloons", "Party Balloons", "🎈", "Floating joyful party balloons"),
    MAGIC("magic", "Magic Sparkles", "✨", "Twinkling fairy dust & swirls"),
    OFF("off", "Calm Mode (Off)", "🌙", "No flashing particles for sensitive eyes");

    companion object {
        fun fromId(id: String?): CelebrationStyle =
            entries.firstOrNull { it.id == id } ?: CONFETTI
    }
}

object CelebrationPreferences {
    private const val PREFS_NAME = "kids_celebration_prefs"
    private const val KEY_STYLE = "celebration_style"
    private const val KEY_PARTICLES = "particles_enabled"
    private const val KEY_MUSIC = "bg_music_enabled"

    fun getStyle(context: Context): CelebrationStyle {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val enabled = prefs.getBoolean(KEY_PARTICLES, true)
        if (!enabled) return CelebrationStyle.OFF
        return CelebrationStyle.fromId(prefs.getString(KEY_STYLE, CelebrationStyle.CONFETTI.id))
    }

    fun setStyle(context: Context, style: CelebrationStyle) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(KEY_STYLE, style.id)
            .putBoolean(KEY_PARTICLES, style != CelebrationStyle.OFF)
            .apply()
    }

    fun isParticlesEnabled(context: Context): Boolean {
        return getStyle(context) != CelebrationStyle.OFF
    }

    fun isMusicEnabled(context: Context): Boolean {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getBoolean(KEY_MUSIC, true)
    }

    fun setMusicEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_MUSIC, enabled)
            .apply()
    }
}
