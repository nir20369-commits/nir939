package com.kids.coloring.learning.viewmodel

import android.app.Application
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

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val progressDao = db.progressDao()
    private val artworkDao = db.savedArtworkDao()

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

    init {
        loadProgress()
        loadArtworks()
    }

    private fun loadProgress() {
        viewModelScope.launch(Dispatchers.IO) {
            progressDao.getProgressFlow().collect { current ->
                if (current != null) {
                    _userProgress.value = current
                    val muteState = !current.soundEffectsEnabled && !current.voiceoverEnabled
                    _isMuted.value = muteState
                    VoiceOverManager.getInstance(getApplication()).setLanguage(current.languageCode)
                    VoiceOverManager.getInstance(getApplication()).setMuted(!current.voiceoverEnabled)
                    SoundManager.getInstance(getApplication()).setMuted(!current.soundEffectsEnabled)
                } else {
                    val defaultProgress = ProgressEntity()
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

    fun claimDailyCheckIn(bonusStars: Int = 15) {
        val current = _userProgress.value
        if (current.dailyCheckInClaimedToday) return
        val nextDay = (current.dailyStreak + 1).coerceAtMost(7)
        val daysSet = current.dailyRewardsClaimedDays
            .split(",")
            .mapNotNull { it.trim().toIntOrNull() }
            .toMutableSet()
        daysSet.add(nextDay)
        updateProgress(
            current.copy(
                stars = current.stars + bonusStars,
                dailyStreak = current.dailyStreak + 1,
                currentStreak = current.currentStreak + 1,
                dailyCheckInClaimedToday = true,
                dailyRewardsClaimedDays = daysSet.sorted().joinToString(",")
            )
        )
    }

    fun claimDailyRewardDay(day: Int, starsReward: Int) {
        val current = _userProgress.value
        val daysSet = current.dailyRewardsClaimedDays
            .split(",")
            .mapNotNull { it.trim().toIntOrNull() }
            .toMutableSet()
        if (daysSet.contains(day)) return
        daysSet.add(day)
        updateProgress(
            current.copy(
                stars = current.stars + starsReward,
                dailyStreak = maxOf(current.dailyStreak, day),
                dailyRewardsClaimedDays = daysSet.sorted().joinToString(",")
            )
        )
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
                dailyRewardsClaimedDays = "1"
            )
            progressDao.insertProgress(resetEntity)
            artworkDao.clearAllArtworks()
            _userProgress.value = resetEntity
        }
    }
}
