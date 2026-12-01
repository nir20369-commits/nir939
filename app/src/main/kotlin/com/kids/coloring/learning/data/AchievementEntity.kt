package com.kids.coloring.learning.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "achievements")
data class AchievementEntity(
    @PrimaryKey
    val id: String,
    val title: String,
    val description: String,
    val iconEmoji: String,
    val requiredCount: Int,
    val currentCount: Int = 0,
    val isUnlocked: Boolean = false,
    val unlockedTimestamp: Long = 0L
)
