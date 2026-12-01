package com.kids.coloring.learning.services

import android.content.Context
import android.content.SharedPreferences

object StickerManager {
    private const val PREFS_NAME = "remix_kids_sticker_prefs"
    private const val KEY_UNLOCKED_STICKERS = "unlocked_sticker_ids"

    private var prefs: SharedPreferences? = null
    private val unlockedCache = mutableSetOf<String>()

    fun init(context: Context) {
        if (prefs == null) {
            prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val saved = prefs?.getStringSet(KEY_UNLOCKED_STICKERS, setOf("stk_1", "stk_5")) ?: setOf("stk_1", "stk_5")
            unlockedCache.clear()
            unlockedCache.addAll(saved)
        }
    }

    fun getUnlockedStickers(): Set<String> {
        return unlockedCache.toSet()
    }

    fun isUnlocked(id: String): Boolean {
        return unlockedCache.contains(id)
    }

    fun unlockSticker(id: String): Boolean {
        if (!unlockedCache.contains(id)) {
            unlockedCache.add(id)
            saveToPrefs()
            return true // Newly unlocked
        }
        return false // Already unlocked
    }

    fun unlockRandomSticker(allIds: List<String>): String? {
        val lockedIds = allIds.filter { !unlockedCache.contains(it) }
        if (lockedIds.isNotEmpty()) {
            val newlyUnlocked = lockedIds.random()
            unlockedCache.add(newlyUnlocked)
            saveToPrefs()
            return newlyUnlocked
        }
        return null
    }

    private fun saveToPrefs() {
        prefs?.edit()?.putStringSet(KEY_UNLOCKED_STICKERS, unlockedCache.toSet())?.apply()
    }
}
