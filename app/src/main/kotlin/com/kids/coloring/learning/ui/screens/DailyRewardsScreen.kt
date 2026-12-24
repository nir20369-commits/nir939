package com.kids.coloring.learning.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.BalloonCelebrationOverlay
import com.kids.coloring.learning.ui.components.DailyStreakCalendarCard
import com.kids.coloring.learning.voice.VoiceOverManager

data class DailyCalendarRewardDef(
    val day: Int,
    val stars: Int,
    val surprise: String,
    val emoji: String
)

private val DAILY_CALENDAR_REWARDS = listOf(
    DailyCalendarRewardDef(1, 50, "Spiky Stego Sticker", "🦕"),
    DailyCalendarRewardDef(2, 75, "Super Rocket Sticker", "🚀"),
    DailyCalendarRewardDef(3, 100, "Champion Voice Effect", "🔊"),
    DailyCalendarRewardDef(4, 125, "Sparkle Unicorn Sticker", "🦄"),
    DailyCalendarRewardDef(5, 150, "Diamond Crown Sticker", "👑"),
    DailyCalendarRewardDef(6, 200, "Baby Dragon Sticker", "🐉"),
    DailyCalendarRewardDef(7, 300, "Grand Mystery Chest", "🎁")
)

@Composable
fun DailyRewardsScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    progress: ProgressEntity? = null,
    onClaimDay: ((Int, Int) -> Unit)? = null,
    loginDates: Set<String> = emptySet(),
    claimedDates: Set<String> = emptySet(),
    claimedMilestones: Set<Int> = emptySet(),
    onClaimCheckIn: ((Int) -> Unit)? = null,
    onClaimMilestone: (days: Int, bonusStars: Int) -> Unit = { _, _ -> },
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    val fallbackClaimedDays = remember { mutableStateListOf<Int>() }
    val fallbackClaimedMilestones = remember { mutableStateListOf<Int>() }
    val claimedDaysSet = remember(progress?.dailyRewardsClaimedDays) {
        progress?.dailyRewardsClaimedDays
            ?.split(",")
            ?.mapNotNull { it.trim().toIntOrNull() }
            ?.toSet()
    }

    val safeProgress = progress ?: ProgressEntity()
    val claimedDays = (claimedDaysSet ?: emptySet()) + fallbackClaimedDays
    val activeStreak = maxOf(safeProgress.dailyStreak, safeProgress.currentStreak).coerceAtLeast(1)
    val currentDay = ((activeStreak - 1) % 7) + 1
    val claimedToday = safeProgress.dailyCheckInClaimedToday
    val activeReward = DAILY_CALENDAR_REWARDS[currentDay - 1]
    val mergedMilestones = claimedMilestones + fallbackClaimedMilestones

    var claimedBanner by remember { mutableStateOf<DailyCalendarRewardDef?>(null) }
    var celebrationInfo by remember { mutableStateOf<Pair<String, Int>?>(null) }

    fun claimTodayReward(item: DailyCalendarRewardDef) {
        soundManager.playMissionCompleteCheer()
        voiceOver.speak("Yay! You opened Day ${item.day} and earned ${item.stars} stars!")
        if (onClaimDay != null) {
            onClaimDay(item.day, item.stars)
        } else {
            fallbackClaimedDays.add(item.day)
            onReward(item.stars)
        }
        claimedBanner = item
        celebrationInfo = Pair("Day ${item.day} Reward Claimed!", item.stars)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFFDF5))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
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
                        text = "Daily Rewards Calendar 🎁",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF1E293B)
                    )
                    Spacer(modifier = Modifier.width(48.dp))
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Hero Treasure Chest Banner
                if (!claimedToday) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(24.dp))
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFFFBBF24), Color(0xFFFACC15), Color(0xFFFB923C))
                                )
                            )
                            .border(2.dp, Color(0xFFF59E0B), RoundedCornerShape(24.dp))
                            .clickable { claimTodayReward(activeReward) }
                            .padding(16.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text("${activeReward.emoji} 👑", fontSize = 38.sp)
                            Text(
                                text = "Day ${activeReward.day} Treasure Chest Ready!",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF451A03)
                            )
                            Text(
                                text = "Tap to claim +${activeReward.stars} ⭐ & ${activeReward.surprise}",
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF78350F),
                                textAlign = TextAlign.Center
                            )
                            Button(
                                onClick = { claimTodayReward(activeReward) },
                                colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                                shape = RoundedCornerShape(16.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = "OPEN CHEST & CLAIM (+${activeReward.stars} ⭐)",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 12.sp,
                                    color = Color(0xFF78350F)
                                )
                            }
                        }
                    }
                } else {
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFFD1FAE5),
                        border = BorderStroke(1.5.dp, Color(0xFF6EE7B7)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "✓ Today's Daily Reward Claimed!",
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp,
                                color = Color(0xFF065F46)
                            )
                            Text(
                                text = "$activeStreak-day streak active! Claim consecutive milestone bonuses below!",
                                fontSize = 11.sp,
                                color = Color(0xFF047857),
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }

                claimedBanner?.let { banner ->
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color(0xFFFDF2F8),
                        border = BorderStroke(2.dp, Color(0xFFF9A8D4)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "🎉 +${banner.stars} ⭐ & ${banner.surprise}",
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFF9D174D),
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(onClick = { claimedBanner = null }) {
                                Text("OK", fontWeight = FontWeight.Black, color = Color(0xFF059669))
                            }
                        }
                    }
                }

                Text(
                    text = "🏆 7-DAY PROGRESSION CALENDAR",
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF78350F)
                )

                // 2-Column 7-Day Progression Grid (non-nested rows for smooth scroll)
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    DAILY_CALENDAR_REWARDS.chunked(2).forEach { pair ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            pair.forEach { item ->
                                val isClaimed = item.day < currentDay ||
                                    (item.day == currentDay && claimedToday) ||
                                    claimedDays.contains(item.day)
                                val isToday = item.day == currentDay && !claimedToday

                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = when {
                                        isClaimed -> Color(0xFFECFDF5)
                                        isToday -> Color(0xFFFEF3C7)
                                        else -> Color.White
                                    },
                                    border = BorderStroke(
                                        width = if (isToday) 2.5.dp else 1.5.dp,
                                        color = when {
                                            isToday -> Color(0xFFF59E0B)
                                            isClaimed -> Color(0xFF6EE7B7)
                                            else -> Color(0xFFE2E8F0)
                                        }
                                    ),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable(enabled = isToday) { claimTodayReward(item) }
                                ) {
                                    Column(
                                        modifier = Modifier.padding(12.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Surface(
                                                shape = RoundedCornerShape(50),
                                                color = when {
                                                    isClaimed -> Color(0xFFA7F3D0)
                                                    isToday -> Color(0xFFFBBF24)
                                                    else -> Color(0xFFE2E8F0)
                                                }
                                            ) {
                                                Text(
                                                    text = "Day ${item.day}",
                                                    fontSize = 10.sp,
                                                    fontWeight = FontWeight.Black,
                                                    color = Color(0xFF1E293B),
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                                )
                                            }
                                            if (isClaimed) {
                                                Text(
                                                    text = "✓ Claimed",
                                                    fontSize = 10.sp,
                                                    fontWeight = FontWeight.Black,
                                                    color = Color(0xFF059669)
                                                )
                                            }
                                        }

                                        Text(item.emoji, fontSize = 30.sp)

                                        Text(
                                            text = "+${item.stars} ⭐",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color(0xFF78350F)
                                        )
                                        Text(
                                            text = item.surprise,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF64748B),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            textAlign = TextAlign.Center
                                        )
                                    }
                                }
                            }
                            if (pair.size == 1) {
                                Spacer(modifier = Modifier.weight(1f))
                            }
                        }
                    }
                }

                // Interactive Monthly Login Streak Calendar & Milestone Bonus Chests
                DailyStreakCalendarCard(
                    streakDays = activeStreak,
                    claimedToday = claimedToday,
                    loginDates = loginDates,
                    claimedDates = claimedDates,
                    claimedMilestones = mergedMilestones,
                    onCheckInToday = {
                        if (onClaimCheckIn != null) {
                            onClaimCheckIn(activeReward.stars)
                        } else {
                            claimTodayReward(activeReward)
                        }
                    },
                    onClaimMilestone = { reqDays, bonusStars ->
                        if (progress != null) {
                            onClaimMilestone(reqDays, bonusStars)
                        } else {
                            fallbackClaimedMilestones.add(reqDays)
                            onReward(bonusStars)
                        }
                    },
                    onCelebrateBonus = { title, stars ->
                        celebrationInfo = Pair(title, stars)
                    }
                )
            }
        }

        celebrationInfo?.let { (title, stars) ->
            Dialog(
                onDismissRequest = { celebrationInfo = null },
                properties = DialogProperties(usePlatformDefaultWidth = false)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color.Black.copy(alpha = 0.55f))
                ) {
                    BalloonCelebrationOverlay(
                        onBonusStarEarned = { bonus -> onReward(bonus) }
                    )
                    Surface(
                        shape = RoundedCornerShape(28.dp),
                        color = Color(0xFFFFFBEB),
                        border = BorderStroke(3.dp, Color(0xFFF59E0B)),
                        modifier = Modifier
                            .align(Alignment.Center)
                            .padding(24.dp)
                            .fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(22.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text("🎉", fontSize = 44.sp)
                            Text(
                                text = title,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF78350F),
                                textAlign = TextAlign.Center
                            )
                            Text(
                                text = "+$stars Bonus Stars Awarded! Tap floating balloons for extra stars!",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF92400E),
                                textAlign = TextAlign.Center
                            )
                            Button(
                                onClick = { celebrationInfo = null },
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                            ) {
                                Text("AWESOME!", fontWeight = FontWeight.Black, color = Color.White)
                            }
                        }
                    }
                }
            }
        }
    }
}
