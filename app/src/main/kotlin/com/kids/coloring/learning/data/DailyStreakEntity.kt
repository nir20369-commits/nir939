package com.kids.coloring.learning.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "daily_streaks")
data class DailyStreakEntity(
    @PrimaryKey
    val dateString: String, // e.g. "2026-11-02"
    val completedActivities: Int = 0,
    val starsEarned: Int = 0,
    val checkedIn: Boolean = true
)
