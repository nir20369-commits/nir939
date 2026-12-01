package com.kids.coloring.learning.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        SavedArtwork::class,
        ProgressEntity::class,
        AchievementEntity::class,
        DailyStreakEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {

    abstract fun savedArtworkDao(): SavedArtworkDao
    abstract fun progressDao(): ProgressDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "kids_learning_app_database"
                )
                    .fallbackToDestructiveMigration()
                    .addCallback(object : Callback() {
                        override fun onCreate(db: SupportSQLiteDatabase) {
                            super.onCreate(db)
                            // Seed default initial user progress
                            CoroutineScope(Dispatchers.IO).launch {
                                INSTANCE?.progressDao()?.insertProgress(
                                    ProgressEntity(
                                        id = 1,
                                        stars = 150,
                                        level = 1,
                                        coloringPagesCompleted = 0,
                                        abcLettersLearned = 0,
                                        numbersLearned = 0,
                                        puzzlesSolved = 0,
                                        minutesPlayedToday = 0,
                                        currentStreak = 1
                                    )
                                )
                            }
                        }
                    })
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
