package com.kids.coloring.learning.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "user_progress")
data class ProgressEntity(
    @PrimaryKey
    val id: Int = 1,
    val stars: Int = 150,
    val level: Int = 1,
    val coloringPagesCompleted: Int = 0,
    val abcLettersLearned: Int = 0,
    val numbersLearned: Int = 0,
    val puzzlesSolved: Int = 0,
    val minutesPlayedToday: Int = 0,
    val currentStreak: Int = 1,
    val dailyStreak: Int = 1,
    val lastActiveDate: String = "",
    val soundEffectsEnabled: Boolean = true,
    val voiceoverEnabled: Boolean = true,
    val hapticsEnabled: Boolean = true,
    val streakAnimationEnabled: Boolean = true,
    val showDailyStreak: Boolean = true,
    val dailyCheckInClaimedToday: Boolean = false,
    val dailyMissionStep1Progress: Float = 0.5f,
    val dailyMissionStep2Progress: Float = 1.0f,
    val dailyMissionStep3Progress: Float = 0.1f,
    val dailyMissionStep1Claimed: Boolean = false,
    val dailyMissionStep2Claimed: Boolean = false,
    val dailyMissionStep3Claimed: Boolean = false,
    val screenTimeLimitMinutes: Int = 30,
    val unlockedStickers: String = "star_gold,crown,heart,rainbow",
    val languageCode: String = "en",
    val ageGroup: String = "preschool",
    val parentPinEnabled: Boolean = false,
    val parentPin: String = "1234",
    val dailyRewardsClaimedDays: String = "1"
)
