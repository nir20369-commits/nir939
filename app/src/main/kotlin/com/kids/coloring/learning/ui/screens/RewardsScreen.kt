package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.DAILY_STREAK_CYCLE_REWARDS
import com.kids.coloring.learning.ui.components.DailyStreakCalendarCard
import com.kids.coloring.learning.ui.components.DailyStreakComponent
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin

data class BadgeDisplay(
    val id: String,
    val title: String,
    val description: String,
    val iconEmoji: String,
    val category: String, // "coloring", "learning", "games", "explorer"
    val current: Int,
    val target: Int,
    val unlocked: Boolean
)

private data class StreakGoldMedalDef(
    val id: String,
    val requiredDays: Int,
    val title: String,
    val emblem: String,
    val rewardStars: Int,
    val ribbonColor: Color
)

private val STREAK_GOLD_MEDALS = listOf(
    StreakGoldMedalDef("streak_medal_1", 1, "First Spark", "🌟", 10, Color(0xFF0EA5E9)),
    StreakGoldMedalDef("streak_medal_3", 3, "Rising Sun", "🏅", 20, Color(0xFFF43F5E)),
    StreakGoldMedalDef("streak_medal_5", 5, "Super Scholar", "🎖️", 35, Color(0xFF8B5CF6)),
    StreakGoldMedalDef("streak_medal_7", 7, "Royal Crown", "👑", 50, Color(0xFFE11D48)),
    StreakGoldMedalDef("streak_medal_14", 14, "Star Legend", "💎", 100, Color(0xFF059669))
)

private data class RewardsPlacedSticker(
    val uid: Long,
    val emoji: String,
    val xFrac: Float,
    val yFrac: Float
)

@Composable
fun RewardsScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    progress: ProgressEntity? = null,
    onClaimCheckIn: ((Int) -> Unit)? = null,
    loginDates: Set<String> = emptySet(),
    claimedDates: Set<String> = emptySet(),
    claimedMilestones: Set<Int> = emptySet(),
    onClaimMilestone: (days: Int, bonusStars: Int) -> Unit = { _, _ -> },
    showTopBar: Boolean = false,
    initialModule: String = "all"
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOverManager = remember { VoiceOverManager.getInstance(context) }
    val safeProgress = progress ?: ProgressEntity()

    var selectedModule by remember { mutableStateOf(initialModule) }
    var celebratoryBanner by remember { mutableStateOf<String?>(null) }
    val coroutineScope = rememberCoroutineScope()
    val stickerSheetOptions = remember { listOf("⭐", "👑", "🦄", "🦁", "🚀", "🌈", "🎈", "🧁") }
    var peelingStickerEmoji by remember { mutableStateOf("⭐") }
    var rewardsStickers by remember {
        mutableStateOf(
            listOf(
                RewardsPlacedSticker(1L, "👑", 0.25f, 0.45f),
                RewardsPlacedSticker(2L, "🌈", 0.72f, 0.42f)
            )
        )
    }
    var rewardsBurstPoint by remember { mutableStateOf<Pair<Float, Float>?>(null) }
    var lastStampedUid by remember { mutableStateOf<Long?>(null) }

    val medalPrefs = remember {
        context.getSharedPreferences("kids_streak_medals_prefs", Context.MODE_PRIVATE)
    }
    var collectedMedalIds by remember {
        mutableStateOf(
            medalPrefs.getStringSet("collected_ids", emptySet())?.toSet() ?: emptySet()
        )
    }

    val unlockedStickersCount = remember(safeProgress.unlockedStickers) {
        safeProgress.unlockedStickers.split(",").count { it.isNotBlank() }
    }

    val badges = remember(safeProgress, unlockedStickersCount) {
        listOf(
            BadgeDisplay(
                id = "first_art",
                title = "Color Explorer",
                description = "Color 1 artwork",
                iconEmoji = "🖌️",
                category = "coloring",
                current = safeProgress.coloringPagesCompleted.coerceAtMost(1),
                target = 1,
                unlocked = safeProgress.coloringPagesCompleted >= 1
            ),
            BadgeDisplay(
                id = "color_master",
                title = "Color Master",
                description = "Color 5 artworks",
                iconEmoji = "🎨",
                category = "coloring",
                current = safeProgress.coloringPagesCompleted.coerceAtMost(5),
                target = 5,
                unlocked = safeProgress.coloringPagesCompleted >= 5
            ),
            BadgeDisplay(
                id = "abc_hero",
                title = "Alphabet Hero",
                description = "Learn 10 ABC letters",
                iconEmoji = "🔤",
                category = "abc",
                current = safeProgress.abcLettersLearned.coerceAtMost(10),
                target = 10,
                unlocked = safeProgress.abcLettersLearned >= 10
            ),
            BadgeDisplay(
                id = "abc_master",
                title = "Phonics Star",
                description = "Master all 26 letters",
                iconEmoji = "🗣️",
                category = "abc",
                current = safeProgress.abcLettersLearned.coerceAtMost(26),
                target = 26,
                unlocked = safeProgress.abcLettersLearned >= 26
            ),
            BadgeDisplay(
                id = "number_wizard",
                title = "Number Wizard",
                description = "Practice 10 numbers",
                iconEmoji = "🔢",
                category = "math",
                current = safeProgress.numbersLearned.coerceAtMost(10),
                target = 10,
                unlocked = safeProgress.numbersLearned >= 10
            ),
            BadgeDisplay(
                id = "math_pro",
                title = "Counting Genius",
                description = "Practice 25 numbers",
                iconEmoji = "🧮",
                category = "math",
                current = safeProgress.numbersLearned.coerceAtMost(25),
                target = 25,
                unlocked = safeProgress.numbersLearned >= 25
            ),
            BadgeDisplay(
                id = "puzzle_champ",
                title = "Puzzle Champion",
                description = "Solve 5 puzzles",
                iconEmoji = "🧩",
                category = "puzzles",
                current = safeProgress.puzzlesSolved.coerceAtMost(5),
                target = 5,
                unlocked = safeProgress.puzzlesSolved >= 5
            ),
            BadgeDisplay(
                id = "quiz_whiz",
                title = "Quiz Superstar",
                description = "Earn 100 stars",
                iconEmoji = "🌟",
                category = "puzzles",
                current = safeProgress.stars.coerceAtMost(100),
                target = 100,
                unlocked = safeProgress.stars >= 100
            ),
            BadgeDisplay(
                id = "streak_champ",
                title = "Streak Champion",
                description = "Reach 3-day streak",
                iconEmoji = "🔥",
                category = "explorer",
                current = safeProgress.dailyStreak.coerceAtMost(3),
                target = 3,
                unlocked = safeProgress.dailyStreak >= 3
            ),
            BadgeDisplay(
                id = "sticker_collector",
                title = "Sticker Collector",
                description = "Collect 8 stickers",
                iconEmoji = "👑",
                category = "explorer",
                current = unlockedStickersCount.coerceAtMost(8),
                target = 8,
                unlocked = unlockedStickersCount >= 8
            )
        )
    }

    val earnedCount = remember(badges) { badges.count { it.unlocked } }
    val filteredBadges = remember(badges, selectedModule) {
        if (selectedModule == "all") badges else badges.filter { it.category == selectedModule }
    }

    val moduleFilters = listOf(
        Triple("all", "🏆", "All Modules"),
        Triple("abc", "🔤", "ABC"),
        Triple("math", "🔢", "Math"),
        Triple("puzzles", "🧩", "Puzzles"),
        Triple("coloring", "🎨", "Coloring"),
        Triple("explorer", "🌟", "Explorer")
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFF9F0))
    ) {
        if (showTopBar) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                IconButton(onClick = onBack) {
                    Text("⬅️", fontSize = 18.sp)
                }
                Text(
                    text = "Sticker Badge Trophy Room 🏆",
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF78350F)
                )
                Spacer(modifier = Modifier.width(44.dp))
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            val activeStreakDays = maxOf(safeProgress.dailyStreak, safeProgress.currentStreak).coerceAtLeast(1)
            val todayRewardStars = DAILY_STREAK_CYCLE_REWARDS[(activeStreakDays - 1) % DAILY_STREAK_CYCLE_REWARDS.size]

            DailyStreakComponent(
                streakDays = activeStreakDays,
                claimedToday = safeProgress.dailyCheckInClaimedToday,
                onClaimReward = {
                    if (onClaimCheckIn != null) onClaimCheckIn(todayRewardStars) else onReward(todayRewardStars)
                }
            )

            // Shiny Metallic Trophy Room Hero Banner
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .shadow(4.dp, RoundedCornerShape(24.dp))
                    .clip(RoundedCornerShape(24.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(Color(0xFFF59E0B), Color(0xFFD97706), Color(0xFFB45309))
                        )
                    )
                    .border(2.dp, Color(0xFFFDE68A), RoundedCornerShape(24.dp))
                    .padding(16.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(58.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Color.White.copy(alpha = 0.22f))
                            .border(1.5.dp, Color(0xFFFDE68A), RoundedCornerShape(18.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🏆", fontSize = 34.sp)
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "SHINY TROPHY ROOM",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFFFEF3C7),
                            letterSpacing = 1.sp
                        )
                        Text(
                            text = "$earnedCount of ${badges.size} Trophies Unlocked!",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Black,
                            color = Color.White
                        )
                        Text(
                            text = celebratoryBanner ?: "Tap any shiny badge to celebrate!",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFFEF3C7),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            // Module Filter Chips
            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(moduleFilters) { (modId, emoji, label) ->
                    val isSel = selectedModule == modId
                    Surface(
                        onClick = {
                            soundManager.playTap()
                            selectedModule = modId
                        },
                        shape = RoundedCornerShape(16.dp),
                        color = if (isSel) Color(0xFFD97706) else Color.White,
                        border = BorderStroke(1.5.dp, if (isSel) Color(0xFFB45309) else Color(0xFFFDE68A))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Text(emoji, fontSize = 13.sp)
                            Text(
                                text = label,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = if (isSel) Color.White else Color(0xFF78350F)
                            )
                        }
                    }
                }
            }

            // 2-Column Golden Pedestal Trophy Grid + Streak Gold Medal Shelf
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                item(span = { GridItemSpan(2) }) {
                    val activeStreak = maxOf(safeProgress.dailyStreak, safeProgress.currentStreak)
                    val collectedCount = STREAK_GOLD_MEDALS.count { collectedMedalIds.contains(it.id) }
                    Surface(
                        shape = RoundedCornerShape(24.dp),
                        color = Color(0xFFFFFBEB),
                        border = BorderStroke(2.dp, Color(0xFFFCD34D)),
                        shadowElevation = 3.dp
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(
                                        text = "Streak Gold Medal Shelf",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 15.sp,
                                        color = Color(0xFF78350F)
                                    )
                                    Text(
                                        text = "Keep streaks to collect gold medals · $collectedCount/${STREAK_GOLD_MEDALS.size}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF92400E)
                                    )
                                }
                                Text(
                                    text = "🔥 ${activeStreak}d",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 13.sp,
                                    color = Color(0xFFB45309)
                                )
                            }

                            LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                items(STREAK_GOLD_MEDALS, key = { it.id }) { medal ->
                                    val isUnlocked = activeStreak >= medal.requiredDays
                                    val isCollected = collectedMedalIds.contains(medal.id)
                                    Surface(
                                        shape = RoundedCornerShape(18.dp),
                                        color = when {
                                            isCollected -> Color(0xFFFEF3C7)
                                            isUnlocked -> Color(0xFFFFF7ED)
                                            else -> Color(0xFFF8FAFC)
                                        },
                                        border = BorderStroke(
                                            2.dp,
                                            when {
                                                isCollected -> Color(0xFF10B981)
                                                isUnlocked -> Color(0xFFF59E0B)
                                                else -> Color(0xFFE2E8F0)
                                            }
                                        ),
                                        modifier = Modifier
                                            .width(116.dp)
                                            .clickable {
                                                if (!isUnlocked) {
                                                    soundManager.playTap()
                                                    val left = medal.requiredDays - activeStreak
                                                    celebratoryBanner = "${medal.title}: $left more day(s) to unlock!"
                                                    voiceOverManager.speak(
                                                        "Play $left more days to unlock the ${medal.title} gold medal!"
                                                    )
                                                } else if (isCollected) {
                                                    soundManager.playFanfare()
                                                    celebratoryBanner = "🏅 ${medal.title} Gold Medal Collected!"
                                                    voiceOverManager.speak("${medal.title} gold medal already collected!")
                                                } else {
                                                    val nextSet = collectedMedalIds + medal.id
                                                    collectedMedalIds = nextSet
                                                    medalPrefs.edit().putStringSet("collected_ids", nextSet).apply()
                                                    soundManager.playMissionCompleteCheer()
                                                    onReward(medal.rewardStars)
                                                    celebratoryBanner = "🎉 Collected ${medal.title} (+${medal.rewardStars} ⭐)!"
                                                    voiceOverManager.speak(
                                                        "Hooray! You collected the ${medal.title} gold medal and earned ${medal.rewardStars} bonus stars!"
                                                    )
                                                }
                                            }
                                    ) {
                                        Column(
                                            modifier = Modifier.padding(10.dp),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(5.dp)
                                        ) {
                                            Box(
                                                modifier = Modifier.size(60.dp),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Canvas(modifier = Modifier.fillMaxSize()) {
                                                    val w = size.width
                                                    val h = size.height
                                                    val ribbonClr = if (isUnlocked) medal.ribbonColor else Color(0xFF94A3B8)
                                                    val leftRibbon = Path().apply {
                                                        moveTo(w * 0.28f, 0f)
                                                        lineTo(w * 0.45f, 0f)
                                                        lineTo(w * 0.50f, h * 0.34f)
                                                        lineTo(w * 0.34f, h * 0.34f)
                                                        close()
                                                    }
                                                    val rightRibbon = Path().apply {
                                                        moveTo(w * 0.55f, 0f)
                                                        lineTo(w * 0.72f, 0f)
                                                        lineTo(w * 0.66f, h * 0.34f)
                                                        lineTo(w * 0.50f, h * 0.34f)
                                                        close()
                                                    }
                                                    drawPath(leftRibbon, color = ribbonClr)
                                                    drawPath(rightRibbon, color = ribbonClr.copy(alpha = 0.85f))

                                                    val center = Offset(w * 0.5f, h * 0.62f)
                                                    val radius = w * 0.34f
                                                    drawCircle(
                                                        brush = Brush.radialGradient(
                                                            colors = if (isUnlocked) {
                                                                listOf(Color(0xFFFEF08A), Color(0xFFF59E0B), Color(0xFFB45309))
                                                            } else {
                                                                listOf(Color(0xFFF1F5F9), Color(0xFFCBD5E1))
                                                            },
                                                            center = center,
                                                            radius = radius
                                                        ),
                                                        radius = radius,
                                                        center = center
                                                    )
                                                    drawCircle(
                                                        color = if (isCollected) Color(0xFF059669) else if (isUnlocked) Color(0xFF92400E) else Color(0xFF64748B),
                                                        radius = radius,
                                                        center = center,
                                                        style = Stroke(width = 3.5f)
                                                    )
                                                }
                                                Text(
                                                    text = if (isUnlocked) medal.emblem else "🔒",
                                                    fontSize = 20.sp,
                                                    modifier = Modifier.padding(top = 14.dp)
                                                )
                                            }
                                            Text(
                                                text = medal.title,
                                                fontWeight = FontWeight.Black,
                                                fontSize = 11.5.sp,
                                                color = Color(0xFF1E293B),
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "${minOf(activeStreak, medal.requiredDays)}/${medal.requiredDays} Days",
                                                fontSize = 9.5.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFF64748B)
                                            )
                                            Surface(
                                                shape = RoundedCornerShape(10.dp),
                                                color = when {
                                                    isCollected -> Color(0xFFD1FAE5)
                                                    isUnlocked -> Color(0xFFF59E0B)
                                                    else -> Color(0xFFE2E8F0)
                                                },
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Text(
                                                    text = when {
                                                        isCollected -> "Collected ✓"
                                                        isUnlocked -> "Collect +${medal.rewardStars} ⭐"
                                                        else -> "+${medal.rewardStars} ⭐"
                                                    },
                                                    fontSize = 10.sp,
                                                    fontWeight = FontWeight.Black,
                                                    color = when {
                                                        isCollected -> Color(0xFF065F46)
                                                        isUnlocked -> Color.White
                                                        else -> Color(0xFF475569)
                                                    },
                                                    textAlign = TextAlign.Center,
                                                    modifier = Modifier.padding(vertical = 4.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }

                            // Golden Oak Display Shelf Ledge
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(10.dp)
                                    .clip(RoundedCornerShape(bottomStart = 10.dp, bottomEnd = 10.dp))
                                    .background(
                                        Brush.verticalGradient(
                                            listOf(Color(0xFFD97706), Color(0xFF92400E), Color(0xFF78350F))
                                        )
                                    )
                            )
                        }
                    }
                }

                // Daily Login Streak Calendar & Milestone Bonus Chests
                item(span = { GridItemSpan(2) }) {
                    val activeStreak = maxOf(safeProgress.dailyStreak, safeProgress.currentStreak).coerceAtLeast(1)
                    val todayStars = DAILY_STREAK_CYCLE_REWARDS[(activeStreak - 1) % DAILY_STREAK_CYCLE_REWARDS.size]
                    DailyStreakCalendarCard(
                        streakDays = activeStreak,
                        claimedToday = safeProgress.dailyCheckInClaimedToday,
                        loginDates = loginDates,
                        claimedDates = claimedDates,
                        claimedMilestones = claimedMilestones,
                        onCheckInToday = {
                            if (onClaimCheckIn != null) onClaimCheckIn(todayStars) else onReward(todayStars)
                            celebratoryBanner = "🔥 Day $activeStreak Check-In Claimed (+$todayStars ⭐)!"
                        },
                        onClaimMilestone = { days, bonusStars ->
                            onClaimMilestone(days, bonusStars)
                            celebratoryBanner = "🎉 $days-Day Streak Bonus Unlocked (+$bonusStars ⭐)!"
                        }
                    )
                }

                // Peel & Place Sticker Playground Card
                item(span = { GridItemSpan(2) }) {
                    Surface(
                        shape = RoundedCornerShape(24.dp),
                        color = Color.White,
                        border = BorderStroke(2.dp, Color(0xFFFBCFE8)),
                        shadowElevation = 3.dp
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Peel & Place Sticker Sheet 🎨",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color(0xFF9D174D)
                                )
                                Surface(
                                    onClick = {
                                        soundManager.playBoing()
                                        rewardsStickers = emptyList()
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFFFE4E6)
                                ) {
                                    Text(
                                        text = "Clear",
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color(0xFFBE123C),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                            }

                            // Interactive Tap-to-Stamp Board
                            BoxWithConstraints(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(120.dp)
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(
                                        Brush.horizontalGradient(
                                            listOf(Color(0xFFFDF2F8), Color(0xFFF5F3FF), Color(0xFFECFDF5))
                                        )
                                    )
                                    .border(1.5.dp, Color(0xFFF9A8D4), RoundedCornerShape(18.dp))
                                    .clickable {
                                        val nextUid = System.currentTimeMillis()
                                        val rx = (15..85).random() / 100f
                                        val ry = (22..78).random() / 100f
                                        rewardsStickers = rewardsStickers + RewardsPlacedSticker(nextUid, peelingStickerEmoji, rx, ry)
                                        lastStampedUid = nextUid
                                        rewardsBurstPoint = rx to ry
                                        soundManager.playStarPopBurst(1.18f)
                                        coroutineScope.launch {
                                            delay(460L)
                                            if (lastStampedUid == nextUid) lastStampedUid = null
                                            rewardsBurstPoint = null
                                        }
                                    }
                            ) {
                                val boardW = maxWidth
                                val boardH = maxHeight

                                rewardsBurstPoint?.let { (bx, by) ->
                                    Canvas(modifier = Modifier.fillMaxSize().zIndex(20f)) {
                                        val cx = bx * size.width
                                        val cy = by * size.height
                                        for (i in 0 until 10) {
                                            val rad = (i / 10f) * (2f * Math.PI.toFloat())
                                            drawCircle(
                                                color = if (i % 2 == 0) Color(0xFFEC4899) else Color(0xFFFACC15),
                                                radius = 6f,
                                                center = Offset(cx + cos(rad) * 38f, cy + sin(rad) * 38f)
                                            )
                                        }
                                    }
                                }

                                if (rewardsStickers.isEmpty()) {
                                    Text(
                                        text = "Pick a sticker below & tap here to peel & place!",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF9D174D),
                                        modifier = Modifier.align(Alignment.Center)
                                    )
                                }

                                rewardsStickers.forEach { placed ->
                                    val isPopping = placed.uid == lastStampedUid
                                    val scaleAnim by animateFloatAsState(
                                        targetValue = if (isPopping) 1.38f else 1f,
                                        animationSpec = spring(
                                            dampingRatio = Spring.DampingRatioMediumBouncy,
                                            stiffness = Spring.StiffnessMediumLow
                                        ),
                                        label = "peelBounce"
                                    )
                                    Text(
                                        text = placed.emoji,
                                        fontSize = 30.sp,
                                        modifier = Modifier
                                            .offset(
                                                x = (boardW * placed.xFrac - 18.dp).coerceIn(4.dp, boardW - 38.dp),
                                                y = (boardH * placed.yFrac - 18.dp).coerceIn(4.dp, boardH - 38.dp)
                                            )
                                            .scale(scaleAnim)
                                    )
                                }
                            }

                            // Peel Sheet Tray
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(stickerSheetOptions) { stEmoji ->
                                    val sel = peelingStickerEmoji == stEmoji
                                    Surface(
                                        onClick = {
                                            soundManager.playBoing()
                                            peelingStickerEmoji = stEmoji
                                        },
                                        shape = RoundedCornerShape(14.dp),
                                        color = if (sel) Color(0xFFFCE7F3) else Color(0xFFF8FAFC),
                                        border = BorderStroke(if (sel) 2.dp else 1.dp, if (sel) Color(0xFFEC4899) else Color(0xFFE2E8F0))
                                    ) {
                                        Text(
                                            text = stEmoji,
                                            fontSize = 24.sp,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
                items(filteredBadges, key = { it.id }) { badge ->
                    val pct = if (badge.target > 0) (badge.current.toFloat() / badge.target.toFloat()).coerceIn(0f, 1f) else 0f
                    Card(
                        shape = RoundedCornerShape(22.dp),
                        colors = CardDefaults.cardColors(containerColor = Color.Transparent),
                        modifier = Modifier
                            .fillMaxWidth()
                            .shadow(if (badge.unlocked) 4.dp else 1.dp, RoundedCornerShape(22.dp))
                            .clip(RoundedCornerShape(22.dp))
                            .background(
                                if (badge.unlocked) {
                                    Brush.verticalGradient(
                                        listOf(Color(0xFFFFFBEB), Color(0xFFFEF3C7), Color(0xFFFDE68A))
                                    )
                                } else {
                                    Brush.verticalGradient(
                                        listOf(Color(0xFFF8FAFC), Color(0xFFF1F5F9))
                                    )
                                }
                            )
                            .border(
                                width = 2.dp,
                                color = if (badge.unlocked) Color(0xFFF59E0B) else Color(0xFFE2E8F0),
                                shape = RoundedCornerShape(22.dp)
                            )
                            .clickable {
                                if (badge.unlocked) {
                                    soundManager.playFanfare()
                                    celebratoryBanner = "🎉 ${badge.title} — Shiny Badge Earned!"
                                    voiceOverManager.speak("Hooray! You earned the ${badge.title} trophy badge!")
                                } else {
                                    soundManager.playTap()
                                    celebratoryBanner = "${badge.title}: ${badge.current}/${badge.target} (${badge.description})"
                                    voiceOverManager.speak("${badge.title}. ${badge.description}")
                                }
                            }
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            // Top status ribbon
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (badge.unlocked) Color(0xFFD97706) else Color(0xFFCBD5E1))
                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = if (badge.unlocked) "★ EARNED" else "LOCKED",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (badge.unlocked) Color.White else Color(0xFF475569)
                                )
                            }

                            // Trophy Medallion
                            Box(
                                modifier = Modifier
                                    .size(62.dp)
                                    .clip(CircleShape)
                                    .background(
                                        if (badge.unlocked) {
                                            Brush.radialGradient(listOf(Color.White, Color(0xFFFCD34D)))
                                        } else {
                                            Brush.radialGradient(listOf(Color(0xFFE2E8F0), Color(0xFFCBD5E1)))
                                        }
                                    )
                                    .border(
                                        2.dp,
                                        if (badge.unlocked) Color(0xFFD97706) else Color(0xFF94A3B8),
                                        CircleShape
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (badge.unlocked) badge.iconEmoji else "🔒",
                                    fontSize = 30.sp
                                )
                            }

                            // Golden Pedestal Base Bar
                            Box(
                                modifier = Modifier
                                    .width(56.dp)
                                    .height(7.dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(
                                        if (badge.unlocked) Color(0xFFB45309) else Color(0xFFCBD5E1)
                                    )
                            )

                            Text(
                                text = badge.title,
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp,
                                color = if (badge.unlocked) Color(0xFF78350F) else Color(0xFF64748B),
                                textAlign = TextAlign.Center,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = badge.description,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (badge.unlocked) Color(0xFF92400E) else Color(0xFF64748B),
                                textAlign = TextAlign.Center,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )

                            // Progress Bar
                            Column(
                                modifier = Modifier.fillMaxWidth().padding(top = 2.dp),
                                verticalArrangement = Arrangement.spacedBy(2.dp)
                            ) {
                                LinearProgressIndicator(
                                    progress = { pct },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(3.dp)),
                                    color = if (badge.unlocked) Color(0xFF10B981) else Color(0xFFF59E0B),
                                    trackColor = Color.White.copy(alpha = 0.7f)
                                )
                                Text(
                                    text = "${badge.current}/${badge.target}",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (badge.unlocked) Color(0xFF065F46) else Color(0xFF64748B),
                                    modifier = Modifier.align(Alignment.End)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
