package com.kids.coloring.learning.viewmodel

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.kids.coloring.learning.data.AppDatabase
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.data.SavedArtwork
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.roundToInt

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val progressDao = db.progressDao()
    private val artworkDao = db.savedArtworkDao()
    private val calendarPrefs = application.getSharedPreferences(
        "kids_daily_streak_calendar_prefs",
        Context.MODE_PRIVATE
    )

    companion object {
        private val DAILY_CYCLE_REWARDS = listOf(50, 75, 100, 125, 150, 200, 300)
        private val DAILY_CYCLE_STICKERS = listOf(
            "dino_stego", "rocket", "music", "unicorn", "crown", "dragon", "trophy"
        )
    }

    private fun todayDateKey(): String {
        return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Calendar.getInstance().time)
    }

    private fun diffCalendarDays(earlierKey: String, laterKey: String): Int {
        return try {
            val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { isLenient = false }
            val d1 = fmt.parse(earlierKey) ?: return 0
            val d2 = fmt.parse(laterKey) ?: return 0
            ((d2.time - d1.time).toDouble() / 86_400_000.0).roundToInt()
        } catch (_: Exception) {
            0
        }
    }

    private fun readStringSetPref(key: String): Set<String> {
        val raw = calendarPrefs.getString(key, "") ?: ""
        return raw.split(",").map { it.trim() }.filter { it.isNotEmpty() }.toSet()
    }

    private fun readIntSetPref(key: String): Set<Int> {
        val raw = calendarPrefs.getString(key, "") ?: ""
        return raw.split(",").mapNotNull { it.trim().toIntOrNull() }.toSet()
    }

    private fun recordLoginCalendarDate(dateKey: String) {
        val current = readStringSetPref("login_dates_csv").toMutableSet()
        if (current.add(dateKey)) {
            val trimmed = current.sorted().takeLast(90)
            calendarPrefs.edit().putString("login_dates_csv", trimmed.joinToString(",")).apply()
            _loginCalendarDates.value = trimmed.toSet()
        }
    }

    private fun recordClaimedCalendarDate(dateKey: String) {
        val current = readStringSetPref("claimed_dates_csv").toMutableSet()
        if (current.add(dateKey)) {
            val trimmed = current.sorted().takeLast(90)
            calendarPrefs.edit().putString("claimed_dates_csv", trimmed.joinToString(",")).apply()
            _claimedCalendarDates.value = trimmed.toSet()
        }
    }

    private val _userProgress = MutableStateFlow(
        ProgressEntity(
            id = 1,
            stars = 150,
            level = 1,
            coloringPagesCompleted = 12,
            abcLettersLearned = 8,
            numbersLearned = 15,
            puzzlesSolved = 6,
            minutesPlayedToday = 14,
            currentStreak = 3,
            dailyStreak = 3,
            dailyCheckInClaimedToday = false,
            dailyMissionStep1Progress = 0.5f,
            dailyMissionStep2Progress = 1.0f,
            dailyMissionStep3Progress = 0.1f,
            dailyMissionStep1Claimed = false,
            dailyMissionStep2Claimed = true,
            dailyMissionStep3Claimed = false,
            languageCode = "en",
            ageGroup = "preschool",
            parentPinEnabled = false,
            parentPin = "1234",
            dailyRewardsClaimedDays = "1"
        )
    )
    val userProgress: StateFlow<ProgressEntity> = _userProgress.asStateFlow()

    private val _isMuted = MutableStateFlow(false)
    val isMuted: StateFlow<Boolean> = _isMuted.asStateFlow()

    private val _savedArtworks = MutableStateFlow<List<SavedArtwork>>(emptyList())
    val savedArtworks: StateFlow<List<SavedArtwork>> = _savedArtworks.asStateFlow()

    private val _loginCalendarDates = MutableStateFlow(readStringSetPref("login_dates_csv"))
    val loginCalendarDates: StateFlow<Set<String>> = _loginCalendarDates.asStateFlow()

    private val _claimedCalendarDates = MutableStateFlow(readStringSetPref("claimed_dates_csv"))
    val claimedCalendarDates: StateFlow<Set<String>> = _claimedCalendarDates.asStateFlow()

    private val _claimedStreakMilestones = MutableStateFlow(readIntSetPref("claimed_milestones_csv"))
    val claimedStreakMilestones: StateFlow<Set<Int>> = _claimedStreakMilestones.asStateFlow()

    init {
        recordLoginCalendarDate(todayDateKey())
        loadProgress()
        loadArtworks()
    }

    private fun loadProgress() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.getProgressFlow().collect { current ->
                val today = todayDateKey()
                recordLoginCalendarDate(today)
                if (current != null) {
                    var synced = current
                    var needsDbSync = false

                    if (current.lastActiveDate.isBlank()) {
                        synced = current.copy(lastActiveDate = today)
                        needsDbSync = true
                    } else if (current.lastActiveDate != today) {
                        val diffDays = diffCalendarDays(current.lastActiveDate, today)
                        val baseStreak = maxOf(current.dailyStreak, current.currentStreak).coerceAtLeast(1)
                        val nextStreak = if (diffDays == 1) baseStreak + 1 else if (diffDays > 1) 1 else baseStreak
                        synced = current.copy(
                            dailyStreak = nextStreak,
                            currentStreak = nextStreak,
                            dailyCheckInClaimedToday = false,
                            lastActiveDate = today
                        )
                        needsDbSync = true
                    }

                    if (needsDbSync) {
                        progressDao.insertProgress(synced)
                    }

                    _userProgress.value = synced
                    val muteState = !synced.soundEffectsEnabled && !synced.voiceoverEnabled
                    _isMuted.value = muteState
                    VoiceOverManager.getInstance(getApplication()).setLanguage(synced.languageCode)
                    VoiceOverManager.getInstance(getApplication()).setMuted(!synced.voiceoverEnabled)
                    SoundManager.getInstance(getApplication()).setMuted(!synced.soundEffectsEnabled)
                } else {
                    val defaultProgress = ProgressEntity(lastActiveDate = today)
                    progressDao.insertProgress(defaultProgress)
                    _userProgress.value = defaultProgress
                }
            }
        }
    }

    private fun loadArtworks() {
        viewModelScope.launch(Dispatchers.IO) {
            artworkDao.getAllArtworks().collect { list ->
                _savedArtworks.value = list
            }
        }
    }

    fun toggleMute() {
        val next = !_isMuted.value
        _isMuted.value = next
        val app = getApplication<Application>()
        SoundManager.getInstance(app).setMuted(next)
        VoiceOverManager.getInstance(app).setMuted(next)
        val updated = _userProgress.value.copy(
            soundEffectsEnabled = !next,
            voiceoverEnabled = !next
        )
        updateProgress(updated)
    }

    fun updateProgress(progress: ProgressEntity) {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.insertProgress(progress)
            _userProgress.value = progress
        }
    }

    fun setLanguage(code: String) {
        VoiceOverManager.getInstance(getApplication()).setLanguage(code)
        val updated = _userProgress.value.copy(languageCode = code)
        updateProgress(updated)
    }

    fun setAgeGroup(ageGroup: String) {
        updateProgress(_userProgress.value.copy(ageGroup = ageGroup))
    }

    fun setScreenTimeLimit(minutes: Int) {
        updateProgress(_userProgress.value.copy(screenTimeLimitMinutes = minutes))
    }

    fun setStreakAnimation(enabled: Boolean) {
        updateProgress(_userProgress.value.copy(streakAnimationEnabled = enabled))
    }

    fun setShowDailyStreak(enabled: Boolean) {
        updateProgress(_userProgress.value.copy(showDailyStreak = enabled))
    }

    fun setParentPin(enabled: Boolean, pin: String) {
        val sanitizedPin = pin.filter { it.isDigit() }.take(4).padEnd(4, '0')
        updateProgress(
            _userProgress.value.copy(
                parentPinEnabled = enabled,
                parentPin = if (sanitizedPin.length == 4) sanitizedPin else "1234"
            )
        )
    }

    fun claimDailyCheckIn(bonusStars: Int = -1) {
        val current = _userProgress.value
        val today = todayDateKey()
        recordLoginCalendarDate(today)
        if (current.dailyCheckInClaimedToday) return

        val activeStreak = maxOf(current.dailyStreak, current.currentStreak).coerceAtLeast(1)
        val cycleIndex = (activeStreak - 1) % DAILY_CYCLE_REWARDS.size
        val resolvedStars = if (bonusStars > 0) bonusStars else DAILY_CYCLE_REWARDS[cycleIndex]
        val cycleDay = cycleIndex + 1

        val daysSet = current.dailyRewardsClaimedDays
            .split(",")
            .mapNotNull { it.trim().toIntOrNull() }
            .toMutableSet()
        daysSet.add(cycleDay)

        val stickersSet = current.unlockedStickers
            .split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .toMutableSet()
        stickersSet.add(DAILY_CYCLE_STICKERS[cycleIndex])

        recordClaimedCalendarDate(today)

        updateProgress(
            current.copy(
                stars = current.stars + resolvedStars,
                dailyStreak = activeStreak,
                currentStreak = activeStreak,
                lastActiveDate = today,
                dailyCheckInClaimedToday = true,
                unlockedStickers = stickersSet.joinToString(","),
                dailyRewardsClaimedDays = daysSet.sorted().joinToString(",")
            )
        )
    }

    fun claimDailyRewardDay(day: Int, starsReward: Int) {
        val current = _userProgress.value
        val today = todayDateKey()
        recordLoginCalendarDate(today)
        val daysSet = current.dailyRewardsClaimedDays
            .split(",")
            .mapNotNull { it.trim().toIntOrNull() }
            .toMutableSet()
        if (daysSet.contains(day)) return
        daysSet.add(day)

        val stickerIdx = (day - 1).coerceIn(0, DAILY_CYCLE_STICKERS.lastIndex)
        val stickersSet = current.unlockedStickers
            .split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .toMutableSet()
        stickersSet.add(DAILY_CYCLE_STICKERS[stickerIdx])

        recordClaimedCalendarDate(today)

        val nextStreak = maxOf(current.dailyStreak, day)
        updateProgress(
            current.copy(
                stars = current.stars + starsReward,
                dailyStreak = nextStreak,
                currentStreak = nextStreak,
                lastActiveDate = today,
                dailyCheckInClaimedToday = true,
                unlockedStickers = stickersSet.joinToString(","),
                dailyRewardsClaimedDays = daysSet.sorted().joinToString(",")
            )
        )
    }

    fun claimStreakMilestoneBonus(requiredDays: Int, bonusStars: Int) {
        val current = _userProgress.value
        val activeStreak = maxOf(current.dailyStreak, current.currentStreak).coerceAtLeast(1)
        val claimed = readIntSetPref("claimed_milestones_csv").toMutableSet()
        if (activeStreak < requiredDays || claimed.contains(requiredDays)) return

        claimed.add(requiredDays)
        val sorted = claimed.sorted()
        calendarPrefs.edit().putString("claimed_milestones_csv", sorted.joinToString(",")).apply()
        _claimedStreakMilestones.value = sorted.toSet()

        updateProgress(current.copy(stars = current.stars + bonusStars))
    }

    fun claimMission(step: Int, rewardStars: Int = 15) {
        val current = _userProgress.value
        val updated = when (step) {
            1 -> if (!current.dailyMissionStep1Claimed) {
                current.copy(
                    stars = current.stars + rewardStars,
                    dailyMissionStep1Progress = 1.0f,
                    dailyMissionStep1Claimed = true
                )
            } else current
            2 -> if (!current.dailyMissionStep2Claimed) {
                current.copy(
                    stars = current.stars + rewardStars,
                    dailyMissionStep2Progress = 1.0f,
                    dailyMissionStep2Claimed = true
                )
            } else current
            3 -> if (!current.dailyMissionStep3Claimed) {
                current.copy(
                    stars = current.stars + rewardStars,
                    dailyMissionStep3Progress = 1.0f,
                    dailyMissionStep3Claimed = true
                )
            } else current
            else -> current
        }
        if (updated != current) {
            updateProgress(updated)
        }
    }

    fun addStars(amount: Int) {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.addStars(amount)
            val updated = _userProgress.value.copy(
                stars = _userProgress.value.stars + amount
            )
            _userProgress.value = updated
        }
    }

    fun recordColoringCompleted() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.incrementColoringCompleted()
            addStars(10)
        }
    }

    fun recordAbcLearned() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.incrementAbcLearned()
            addStars(5)
        }
    }

    fun recordNumbersLearned() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.incrementNumbersLearned()
            addStars(5)
        }
    }

    fun recordPuzzleSolved() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.incrementPuzzlesSolved()
            addStars(15)
        }
    }

    fun saveArtwork(title: String, category: String, templateId: String, dataUrl: String) {
        viewModelScope.launch(Dispatchers.IO) {
            val artwork = SavedArtwork(
                title = title,
                category = category,
                templateId = templateId,
                drawingDataUrl = dataUrl,
                previewThumbnail = dataUrl
            )
            artworkDao.saveArtwork(artwork)
            progressDao.incrementColoringCompleted()
            progressDao.addStars(10)
        }
    }

    fun deleteArtwork(id: Long) {
        viewModelScope.launch(Dispatchers.IO) {
            artworkDao.deleteArtworkById(id)
        }
    }

    fun resetAllProgress() {
        viewModelScope.launch(Dispatchers.IO) {
            val today = todayDateKey()
            calendarPrefs.edit()
                .putString("login_dates_csv", today)
                .putString("claimed_dates_csv", "")
                .putString("claimed_milestones_csv", "")
                .apply()
            _loginCalendarDates.value = setOf(today)
            _claimedCalendarDates.value = emptySet()
            _claimedStreakMilestones.value = emptySet()

            val currentLang = _userProgress.value.languageCode
            val resetEntity = ProgressEntity(
                id = 1,
                stars = 0,
                level = 1,
                coloringPagesCompleted = 0,
                abcLettersLearned = 0,
                numbersLearned = 0,
                puzzlesSolved = 0,
                minutesPlayedToday = 0,
                currentStreak = 1,
                dailyStreak = 1,
                lastActiveDate = today,
                dailyCheckInClaimedToday = false,
                dailyMissionStep1Progress = 0f,
                dailyMissionStep2Progress = 0f,
                dailyMissionStep3Progress = 0f,
                dailyMissionStep1Claimed = false,
                dailyMissionStep2Claimed = false,
                dailyMissionStep3Claimed = false,
                languageCode = currentLang,
                ageGroup = "preschool",
                parentPinEnabled = false,
                parentPin = "1234",
                dailyRewardsClaimedDays = ""
            )
            progressDao.insertProgress(resetEntity)
            artworkDao.clearAllArtworks()
            _userProgress.value = resetEntity
        }
    }
}
