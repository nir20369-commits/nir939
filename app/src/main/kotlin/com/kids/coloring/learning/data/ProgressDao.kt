package com.kids.coloring.learning.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface ProgressDao {

    @Query("SELECT * FROM user_progress WHERE id = 1 LIMIT 1")
    fun getProgressFlow(): Flow<ProgressEntity?>

    @Query("SELECT * FROM user_progress WHERE id = 1 LIMIT 1")
    suspend fun getProgress(): ProgressEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProgress(progress: ProgressEntity)

    @Update
    suspend fun updateProgress(progress: ProgressEntity)

    @Query("UPDATE user_progress SET stars = stars + :amount WHERE id = 1")
    suspend fun addStars(amount: Int)

    @Query("UPDATE user_progress SET coloringPagesCompleted = coloringPagesCompleted + 1 WHERE id = 1")
    suspend fun incrementColoringCompleted()

    @Query("UPDATE user_progress SET abcLettersLearned = abcLettersLearned + 1 WHERE id = 1")
    suspend fun incrementAbcLearned()

    @Query("UPDATE user_progress SET numbersLearned = numbersLearned + 1 WHERE id = 1")
    suspend fun incrementNumbersLearned()

    @Query("UPDATE user_progress SET puzzlesSolved = puzzlesSolved + 1 WHERE id = 1")
    suspend fun incrementPuzzlesSolved()

    @Query("UPDATE user_progress SET minutesPlayedToday = minutesPlayedToday + :minutes WHERE id = 1")
    suspend fun addMinutesPlayed(minutes: Int)
}
