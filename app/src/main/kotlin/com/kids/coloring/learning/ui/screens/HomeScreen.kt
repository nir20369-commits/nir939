package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.R
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.AdMobBannerView
import com.kids.coloring.learning.ui.components.ParentalGateDialog
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.launch
import kotlin.random.Random

@Composable
fun HomeScreen(
    progress: ProgressEntity? = null,
    onNavigate: (String) -> Unit = {},
    onSelectActivity: (String) -> Unit = onNavigate,
    showTopBar: Boolean = false,
    showBottomBar: Boolean = false,
    strings: AppStrings = LocalizationManager.getStrings(progress?.languageCode ?: "en"),
    onAddStars: (Int) -> Unit = {},
    onClaimCheckIn: (Int) -> Unit = {},
    onClaimMission: (Int, Int) -> Unit = { _, _ -> },
    onOpenParentGate: ((String) -> Unit)? = null
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOverManager = remember { VoiceOverManager.getInstance(context) }

    // --- Dynamic Live State Management synced with Room ProgressEntity ---
    var fallbackStars by remember { mutableIntStateOf(progress?.stars ?: 150) }
    var fallbackStreak by remember { mutableIntStateOf(progress?.dailyStreak ?: 1) }
    var fallbackClaimedToday by remember { mutableStateOf(progress?.dailyCheckInClaimedToday ?: false) }
    var fallbackM1 by remember { mutableStateOf(progress?.dailyMissionStep1Claimed ?: false) }
    var fallbackM2 by remember { mutableStateOf(progress?.dailyMissionStep2Claimed ?: false) }
    var fallbackM3 by remember { mutableStateOf(progress?.dailyMissionStep3Claimed ?: false) }

    val liveStars = progress?.stars ?: fallbackStars
    val liveStreak = (progress?.dailyStreak ?: fallbackStreak).coerceAtLeast(1)
    val streakClaimedToday = progress?.dailyCheckInClaimedToday ?: fallbackClaimedToday
    val mission1Claimed = progress?.dailyMissionStep1Claimed ?: fallbackM1
    val mission2Claimed = progress?.dailyMissionStep2Claimed ?: fallbackM2
    val mission3Claimed = progress?.dailyMissionStep3Claimed ?: fallbackM3
    var isMuted by remember { mutableStateOf(progress?.soundEffectsEnabled == false) }

    // Modals visibility states
    var showCheckInModal by remember { mutableStateOf(false) }
    var showLuckyWheelModal by remember { mutableStateOf(false) }
    var showParentGateModal by remember { mutableStateOf(false) }
    var pendingParentDestination by remember { mutableStateOf("parent_dashboard") }

    // Design System Color Tokens (Kids Studio Pro Max)
    val warmBg = Color(0xFFF5F8FF)
    val mainText = Color(0xFF263650)
    val mutedText = Color(0xFF77859A)

    val rootModifier = if (showTopBar) {
        Modifier.fillMaxSize().background(warmBg).statusBarsPadding().navigationBarsPadding()
    } else {
        Modifier.fillMaxSize().background(warmBg)
    }

    Column(
        modifier = rootModifier
    ) {
        // =========================================================================
        // SECTION A: TOP APP BAR (Optional for standalone preview)
        // =========================================================================
        if (showTopBar) {
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color.White.copy(alpha = 0.94f),
            shadowElevation = 3.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                // Explore Pill
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFF4C91E8),
                    shadowElevation = 1.dp
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Home,
                            contentDescription = "Explore",
                            tint = Color.White,
                            modifier = Modifier.size(15.dp)
                        )
                        Text(
                            text = "Explore",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 11.5.sp
                        )
                    }
                }

                // Middle & Right Controls
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Daily Streak Flame Pill (interactive: opens check-in modal)
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFFEA580C),
                        shadowElevation = 1.dp,
                        modifier = Modifier.clickable {
                            soundManager.playPop()
                            showCheckInModal = true
                        }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text("🔥", fontSize = 12.sp)
                            Text(
                                text = "${liveStreak}d",
                                color = Color.White,
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp
                            )
                        }
                    }

                    // Star Balance Pill (interactive: plays chime)
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
                        shadowElevation = 1.dp,
                        modifier = Modifier.clickable {
                            soundManager.playChime()
                            onSelectActivity("rewards")
                        }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text("⭐", fontSize = 13.sp)
                            Text(
                                text = "$liveStars",
                                color = mainText,
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp
                            )
                        }
                    }

                    // Sound Toggle Icon
                    Surface(
                        shape = CircleShape,
                        color = Color.White,
                        shadowElevation = 1.dp,
                        modifier = Modifier
                            .size(32.dp)
                            .clickable {
                                isMuted = !isMuted
                                soundManager.setMuted(isMuted)
                                if (!isMuted) soundManager.playPop()
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (isMuted) Icons.Default.VolumeMute else Icons.Default.VolumeUp,
                                contentDescription = "Sound Toggle",
                                tint = Color(0xFF0D9488),
                                modifier = Modifier.size(17.dp)
                            )
                        }
                    }

                    // Parents Gate Button (interactive: opens parental gate modal)
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFF6EE7B7),
                        border = BorderStroke(1.dp, Color(0xFF10B981)),
                        shadowElevation = 1.dp,
                        modifier = Modifier.clickable {
                            soundManager.playTap()
                            pendingParentDestination = "parent_dashboard"
                            showParentGateModal = true
                        }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Shield,
                                contentDescription = "Parents",
                                tint = Color(0xFF065F46),
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = "Parents",
                                color = Color(0xFF065F46),
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            }
        }
        }

        // =========================================================================
        // SECTION B: MAIN SCROLLING CONTENT
        // =========================================================================
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(top = 10.dp, bottom = 12.dp)
        ) {
            // 1. Profile / Explorer Branding Card (Full Span)
            item(span = { GridItemSpan(2) }) {
                Surface(
                    shape = RoundedCornerShape(28.dp),
                    color = Color.White,
                    border = BorderStroke(1.5.dp, Color(0xFFDCE6F7)),
                    shadowElevation = 2.dp
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(48.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFDCEEFF))
                                    .border(1.5.dp, Color(0xFF4C91E8), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("🦁", fontSize = 26.sp)
                            }
                            Column {
                                Text(
                                    text = strings.appName,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Black,
                                    color = mainText,
                                    lineHeight = 18.sp
                                )
                                Text(
                                    text = strings.tagline,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = mutedText
                                )
                            }
                        }

                        // Settings Icon Button (48dp touch target, opens parental gate)
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFF5F8FF),
                            border = BorderStroke(1.5.dp, Color(0xFFDCE6F7)),
                            modifier = Modifier
                                .size(48.dp)
                                .clickable {
                                    soundManager.playTap()
                                    if (onOpenParentGate != null) {
                                        onOpenParentGate("settings")
                                    } else {
                                        pendingParentDestination = "settings"
                                        showParentGateModal = true
                                    }
                                }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.Settings,
                                    contentDescription = strings.settingNav,
                                    tint = Color(0xFF4C91E8),
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                    }
                }
            }

            // 1.5 Dynamic Explorer Rank & Learning Boost Card (Full Span)
            item(span = { GridItemSpan(2) }) {
                val (rankEmoji, rankTitle, nextTitle, minTarget, nextTarget) = when {
                    liveStars >= 600 -> listOf("👑", "Super Legend", "Max Rank!", 300, 600)
                    liveStars >= 300 -> listOf("🚀", "Galaxy Genius", "Super Legend", 300, 600)
                    liveStars >= 150 -> listOf("🌟", "Star Cadet", "Galaxy Genius", 150, 300)
                    liveStars >= 50 -> listOf("🎨", "Creative Cub", "Star Cadet", 50, 150)
                    else -> listOf("🐣", "Little Sprout", "Creative Cub", 0, 50)
                }
                val minVal = minTarget as Int
                val maxVal = nextTarget as Int
                val pctFraction = if (liveStars >= 600) 1f else ((liveStars - minVal).toFloat() / (maxVal - minVal).coerceAtLeast(1)).coerceIn(0.08f, 1f)
                val starsLeft = (maxVal - liveStars).coerceAtLeast(0)

                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color(0xFFEEF2FF),
                    border = BorderStroke(2.dp, Color(0xFFC7D2FE)),
                    shadowElevation = 1.5.dp,
                    modifier = Modifier.clickable {
                        soundManager.playChime()
                        val msg = if (liveStars >= 600) {
                            "Wow! You are a Super Legend with $liveStars stars!"
                        } else {
                            "You are a $rankTitle with $liveStars stars! Earn $starsLeft more stars to become a $nextTitle!"
                        }
                        voiceOverManager.speak(msg)
                    }
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Brush.horizontalGradient(listOf(Color(0xFFEEF2FF), Color(0xFFFDF2F8))))
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Brush.linearGradient(listOf(Color(0xFF6366F1), Color(0xFFEC4899)))),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(rankEmoji as String, fontSize = 18.sp)
                                }
                                Column {
                                    Text(
                                        text = "EXPLORER RANK • $liveStars ⭐",
                                        fontSize = 9.5.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color(0xFF4F46E5)
                                    )
                                    Text(
                                        text = rankTitle as String,
                                        fontSize = 13.5.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color(0xFF1E1B4B)
                                    )
                                }
                            }
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFF4F46E5)
                            ) {
                                Text(
                                    text = "🔊 Cheer",
                                    fontSize = 9.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(CircleShape)
                                .background(Color.White)
                                .border(1.dp, Color(0xFFC7D2FE), CircleShape)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(pctFraction)
                                    .clip(CircleShape)
                                    .background(Brush.horizontalGradient(listOf(Color(0xFF6366F1), Color(0xFFEC4899))))
                            )
                        }
                        Text(
                            text = if (liveStars >= 600) "Highest Explorer Rank Unlocked!" else "$starsLeft ⭐ to $nextTitle",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF4338CA)
                        )
                    }
                }
            }

            // 2. 1-Day Learning Streak Card (Full Span) - Clicking opens Daily Check-In
            item(span = { GridItemSpan(2) }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color(0xFFF59E0B),
                    shadowElevation = 2.dp,
                    modifier = Modifier.clickable {
                        soundManager.playPop()
                        showCheckInModal = true
                    }
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(Color(0xFFF59E0B), Color(0xFFD97706))
                                )
                            )
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        // Title row with CLAIMED badge
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .background(Color.White.copy(alpha = 0.25f), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("🔥", fontSize = 18.sp)
                                }
                                Text(
                                    text = "$liveStreak-Day Learning Streak!",
                                    color = Color.White,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Black
                                )
                            }
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = if (streakClaimedToday) Color(0xFF059669) else Color(0xFFEA580C)
                            ) {
                                Text(
                                    text = if (streakClaimedToday) "CLAIMED ✓" else "CLAIM REWARD 🎁",
                                    color = Color.White,
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Black,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        Text(
                            text = "Play every day to keep your streak glowing & earn bonus stars!",
                            color = Color.White.copy(alpha = 0.9f),
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.SemiBold
                        )

                        // 7 Days Timeline Row
                        val cycleDayRewards = listOf(50, 75, 100, 125, 150, 200, 300)
                        val activeCycleDay = ((liveStreak - 1) % 7) + 1
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            for (day in 1..7) {
                                val isPassed = day < activeCycleDay || (day == activeCycleDay && streakClaimedToday)
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (isPassed) Color(0xFF10B981) else Color.White.copy(alpha = 0.2f),
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(58.dp)
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxSize().padding(2.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.Center
                                    ) {
                                        Text(
                                            text = "DAY $day",
                                            fontSize = 7.5.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color.White
                                        )
                                        Spacer(modifier = Modifier.height(2.dp))
                                        Text(
                                            text = "⭐",
                                            fontSize = 12.sp
                                        )
                                        Text(
                                            text = if (isPassed) "✓" else "+${cycleDayRewards[day - 1]}⭐",
                                            fontSize = 7.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = Color.White
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 3. DAILY MISSION MAP (Full Span) - With working claim mechanics
            item(span = { GridItemSpan(2) }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFFFDE68A)),
                    shadowElevation = 1.5.dp
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFFFFFBEB), Color(0xFFFEF3C7), Color(0xFFFFF7ED))
                                )
                            )
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text("🗺️", fontSize = 15.sp)
                                Text(
                                    text = "DAILY MISSION MAP",
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF78350F)
                                )
                            }
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color(0xFFFBBF24),
                                border = BorderStroke(1.dp, Color(0xFFD97706)),
                                modifier = Modifier.clickable {
                                    soundManager.playFanfare()
                                    if (progress != null) onAddStars(25) else fallbackStars += 25
                                }
                            ) {
                                Text(
                                    text = "🎁 2x Star Multiplier Chest",
                                    fontSize = 8.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF78350F),
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        // 3 Mission Cards in a row (Clicking claims or toggles progress)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            DailyMissionCard(
                                step = "Step 1",
                                emoji = "🎹",
                                stars = "+15 ⭐",
                                title = "Play notes in Piano Band...",
                                progressText = if (mission1Claimed) "1 / 1" else "0 / 1",
                                progress = if (mission1Claimed) 1.0f else (progress?.dailyMissionStep1Progress ?: 0.0f),
                                isClaimed = mission1Claimed,
                                modifier = Modifier.weight(1f),
                                onClaim = {
                                    if (!mission1Claimed) {
                                        if (progress != null) onClaimMission(1, 15) else {
                                            fallbackM1 = true
                                            fallbackStars += 15
                                        }
                                        soundManager.playMissionCompleteCheer()
                                        voiceOverManager.speakMissionCheer("Animal Piano Band", 15)
                                    }
                                }
                            )
                            DailyMissionCard(
                                step = "Step 2",
                                emoji = "🎴",
                                stars = "+15 ⭐",
                                title = "Win 1 Memory Card...",
                                progressText = if (mission2Claimed) "1 / 1" else "0 / 1",
                                progress = if (mission2Claimed) 1.0f else (progress?.dailyMissionStep2Progress ?: 0.0f),
                                isClaimed = mission2Claimed,
                                modifier = Modifier.weight(1f),
                                onClaim = {
                                    if (!mission2Claimed) {
                                        if (progress != null) onClaimMission(2, 15) else {
                                            fallbackM2 = true
                                            fallbackStars += 15
                                        }
                                        soundManager.playMissionCompleteCheer()
                                        voiceOverManager.speakMissionCheer("Memory Cards", 15)
                                    }
                                }
                            )
                            DailyMissionCard(
                                step = "Step 3",
                                emoji = "🔤",
                                stars = "+15 ⭐",
                                title = "Master 2 letters in A to...",
                                progressText = if (mission3Claimed) "2 / 2" else "0 / 2",
                                progress = if (mission3Claimed) 1.0f else (progress?.dailyMissionStep3Progress ?: 0.0f),
                                isClaimed = mission3Claimed,
                                modifier = Modifier.weight(1f),
                                onClaim = {
                                    if (!mission3Claimed) {
                                        if (progress != null) onClaimMission(3, 15) else {
                                            fallbackM3 = true
                                            fallbackStars += 15
                                        }
                                        soundManager.playMissionCompleteCheer()
                                        voiceOverManager.speakMissionCheer("ABC Learning", 15)
                                    }
                                }
                            )
                        }
                    }
                }
            }

            // 4. DAILY REWARDS & STICKER STORE HUB (Full Span)
            item(span = { GridItemSpan(2) }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFFE9D5FF)),
                    shadowElevation = 1.5.dp
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFFFDF4FF), Color(0xFFF5F3FF), Color(0xFFEEF2FF))
                                )
                            )
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text("🎁", fontSize = 16.sp)
                                Text(
                                    text = "DAILY REWARDS & STICKER STORE",
                                    fontSize = 11.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF581C87)
                                )
                            }
                            Surface(
                                onClick = {
                                    soundManager.playPop()
                                    onSelectActivity("rewards")
                                },
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFFFEF3C7),
                                border = BorderStroke(1.dp, Color(0xFFF59E0B))
                            ) {
                                Text(
                                    text = "🏆 Trophy Room",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF92400E),
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        // 4 Cartoon Buttons Row
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            RewardHubButton(
                                emoji = "🎁",
                                title = "Daily\nRewards",
                                subtitle = "7-Day Gifts",
                                bgGradient = listOf(Color(0xFFFBBF24), Color(0xFFF59E0B)),
                                shadowColor = Color(0xFFB45309),
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    soundManager.playPop()
                                    showCheckInModal = true
                                }
                            )
                            RewardHubButton(
                                emoji = "📖",
                                title = "Sticker\nAlbum",
                                subtitle = "My Collection",
                                bgGradient = listOf(Color(0xFF818CF8), Color(0xFF6366F1)),
                                shadowColor = Color(0xFF4338CA),
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    soundManager.playPop()
                                    onSelectActivity("sticker_album")
                                }
                            )
                            RewardHubButton(
                                emoji = "🛍️",
                                title = "Sticker\nStore",
                                subtitle = "Buy Packs",
                                bgGradient = listOf(Color(0xFFF43F5E), Color(0xFFE11D48)),
                                shadowColor = Color(0xFF9F1239),
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    soundManager.playPop()
                                    onSelectActivity("sticker_store")
                                }
                            )
                            RewardHubButton(
                                emoji = "🎡",
                                title = "Spin & Win\nLucky Wheel",
                                subtitle = "Lucky Wheel",
                                bgGradient = listOf(Color(0xFF10B981), Color(0xFF059669)),
                                shadowColor = Color(0xFF047857),
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    soundManager.playPop()
                                    showLuckyWheelModal = true
                                }
                            )
                        }
                    }
                }
            }

            // 5. Learning Progress Bar Card (Full Span)
            item(span = { GridItemSpan(2) }) {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFFFDE68A)),
                    shadowElevation = 1.dp,
                    modifier = Modifier.clickable {
                        soundManager.playTap()
                        onSelectActivity("progress")
                    }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                val overallPct = if (progress != null) {
                                    val totalItems = progress.coloringPagesCompleted +
                                        progress.abcLettersLearned +
                                        progress.numbersLearned +
                                        progress.puzzlesSolved
                                    ((totalItems * 100f) / 100f).toInt().coerceIn(0, 100)
                                } else 0
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("📊", fontSize = 14.sp)
                                    Text(
                                        text = strings.learningProgress,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 13.sp,
                                        color = mainText
                                    )
                                }
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFFEF3C7),
                                    border = BorderStroke(1.dp, Color(0xFFFDE68A))
                                ) {
                                    Text(
                                        text = "$overallPct%",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFFB45309),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            val barFill = if (progress != null) {
                                ((progress.coloringPagesCompleted + progress.abcLettersLearned + progress.numbersLearned + progress.puzzlesSolved) / 100f)
                                    .coerceIn(0.05f, 1.0f)
                            } else 0.08f
                            // Progress bar
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(8.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFF1F5F9))
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxHeight()
                                        .fillMaxWidth(barFill)
                                        .clip(CircleShape)
                                        .background(
                                            Brush.horizontalGradient(
                                                listOf(Color(0xFF73DDB3), Color(0xFF54C8F5), Color(0xFFFFD65A))
                                            )
                                        )
                                )
                            }
                        }

                        // Right Chevron Arrow
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFFFEF3C7)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                                contentDescription = null,
                                tint = Color(0xFFB45309),
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }

            // 6. CORE LEARNING SECTION HEADER (Full Span)
            item(span = { GridItemSpan(2) }) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 2.dp, vertical = 2.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("⭐", fontSize = 13.sp)
                        Text(
                            text = "CORE LEARNING",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = mainText,
                            letterSpacing = 0.5.sp
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFD1FAE5)
                    ) {
                        Text(
                            text = "Educational Foundations",
                            fontSize = 9.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color(0xFF065F46),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                        )
                    }
                }
            }

            // Card 1: 1. Coloring Book (Full Span)
            item(span = { GridItemSpan(2) }) {
                FullWidthLearningCard(
                    number = "1",
                    numberBg = Color(0xFFEC4899),
                    emoji = "🎨",
                    title = "1. Coloring Book",
                    subtitle = "265 Unique Coloring Pages & Magic Fill",
                    progressBadge = "${progress?.coloringPagesCompleted ?: 0} / 265 Pages Completed",
                    cardBgGradient = listOf(Color(0xFFFFF1F2), Color(0xFFFFE4E6)),
                    borderColor = Color(0xFFF472B6),
                    shadowColor = Color(0xFFFB7185),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("coloring")
                    }
                )
            }

            // Card 2: 2. ABC Learning (Full Span)
            item(span = { GridItemSpan(2) }) {
                FullWidthLearningCard(
                    number = "2",
                    numberBg = Color(0xFF059669),
                    emoji = "🍎",
                    title = "2. ABC Learning",
                    subtitle = "26 Letters A–Z, Phonics & Tracing",
                    progressBadge = "${progress?.abcLettersLearned ?: 0} / 26 Letters Mastered",
                    cardBgGradient = listOf(Color(0xFFECFDF5), Color(0xFFD1FAE5)),
                    borderColor = Color(0xFF86EFAC),
                    shadowColor = Color(0xFF34D399),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("abc")
                    }
                )
            }

            // Card 3: 3. Numbers 123 (1–100) (Full Span)
            item(span = { GridItemSpan(2) }) {
                FullWidthLearningCard(
                    number = "3",
                    numberBg = Color(0xFFEA580C),
                    emoji = "🔢",
                    title = "3. Numbers 123 (1–100)",
                    subtitle = "100 Full Lessons, Counting & Color Pages",
                    progressBadge = "${progress?.numbersLearned ?: 0} / 100 Numbers Completed",
                    cardBgGradient = listOf(Color(0xFFFFFBEB), Color(0xFFFEF3C7)),
                    borderColor = Color(0xFFFCD34D),
                    shadowColor = Color(0xFFF59E0B),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("numbers")
                    }
                )
            }

            // =========================================================================
            // SECTION C: 2-COLUMN ACTIVITY CARDS GRID (Games & Puzzles)
            // =========================================================================

            // Card 4: Jigsaw Puzzles (Sky Blue)
            item {
                ActivityGridCard(
                    emoji = "🧩",
                    title = "Jigsaw Puzzles",
                    subtitleBadge = "4, 9, 16 & 25 Pcs Drag",
                    cardBg = listOf(Color(0xFFF0F9FF), Color(0xFFE0F2FE)),
                    borderColor = Color(0xFF38BDF8),
                    shadowColor = Color(0xFF0284C7),
                    badgeBg = Color(0xFFE0F2FE),
                    badgeTextColor = Color(0xFF0369A1),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("jigsaw")
                    }
                )
            }

            // Card 5: Shapes & Colors (Orange)
            item {
                ActivityGridCard(
                    emoji = "🔺",
                    title = "Shapes & Colors",
                    subtitleBadge = "Play & Learn",
                    cardBg = listOf(Color(0xFFFFF7ED), Color(0xFFFFEDD5)),
                    borderColor = Color(0xFFFB923C),
                    shadowColor = Color(0xFFC2410C),
                    badgeBg = Color(0xFFFFEDD5),
                    badgeTextColor = Color(0xFF9A3412),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("shapes")
                    }
                )
            }

            // Card 6: Matching Game (Teal / Mint)
            item {
                ActivityGridCard(
                    emoji = "🐮",
                    title = "Matching Game",
                    subtitleBadge = "Find & Match Animals",
                    cardBg = listOf(Color(0xFFF0FDFA), Color(0xFFCCFBF1)),
                    borderColor = Color(0xFF2DD4BF),
                    shadowColor = Color(0xFF0F766E),
                    badgeBg = Color(0xFFCCFBF1),
                    badgeTextColor = Color(0xFF115E59),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("matching")
                    }
                )
            }

            // Card 7: Memory Game (Purple)
            item {
                ActivityGridCard(
                    emoji = "🎴",
                    title = "Memory Game",
                    subtitleBadge = "Remember & Win",
                    cardBg = listOf(Color(0xFFFAF5FF), Color(0xFFF3E8FF)),
                    borderColor = Color(0xFFC084FC),
                    shadowColor = Color(0xFF7E22CE),
                    badgeBg = Color(0xFFF3E8FF),
                    badgeTextColor = Color(0xFF6B21A8),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("memory")
                    }
                )
            }

            // Card 8: Fun Mini-Games (Rose Coral)
            item {
                ActivityGridCard(
                    emoji = "🎮",
                    title = "Fun Mini-Games",
                    subtitleBadge = "Pop, Sort & Music",
                    cardBg = listOf(Color(0xFFFFF1F2), Color(0xFFFFE4E6)),
                    borderColor = Color(0xFFFDA4AF),
                    shadowColor = Color(0xFFBE123C),
                    badgeBg = Color(0xFFFFE4E6),
                    badgeTextColor = Color(0xFF9F1239),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("minigames")
                    }
                )
            }

            // Card 9: My Saved Artworks (Emerald Mint)
            item {
                ActivityGridCard(
                    emoji = "🖼️",
                    title = "My Saved Artworks",
                    subtitleBadge = "Saved Masterpieces",
                    cardBg = listOf(Color(0xFFECFDF5), Color(0xFFD1FAE5)),
                    borderColor = Color(0xFF5EEAD4),
                    shadowColor = Color(0xFF047857),
                    badgeBg = Color(0xFFD1FAE5),
                    badgeTextColor = Color(0xFF065F46),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("my_artwork")
                    }
                )
            }

            // =========================================================================
            // SECTION D: MUSIC & EXPLORER ZONE (Animal Piano Band & Space Dino Quiz)
            // =========================================================================
            item(span = { GridItemSpan(2) }) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(1.5.dp)
                            .background(Color(0xFFFDE68A))
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("🚀", fontSize = 14.sp)
                            Text(
                                text = strings.musicExplorerSection,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Black,
                                color = mainText
                            )
                        }
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFCCFBF1)
                        ) {
                            Text(
                                text = "11 Worlds!",
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF0F766E),
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    // Illustrated Storybook Explorer Banner
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(92.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .border(2.dp, Color(0xFFA5B4FC), RoundedCornerShape(22.dp))
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.explorer_adventure_banner),
                            contentDescription = "Music, Space, Clocks and Science Lab",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.horizontalGradient(
                                        listOf(Color(0xCC1E1B4B), Color(0x551E1B4B), Color.Transparent)
                                    )
                                )
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            contentAlignment = Alignment.CenterStart
                        ) {
                            Column {
                                Text(
                                    text = "EXPLORE & DISCOVER",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFFFDE047)
                                )
                                Text(
                                    text = "Music, Space, Clocks & Science!",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.White
                                )
                                Text(
                                    text = "Tap any card to play & earn stars ⭐",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFE0E7FF)
                                )
                            }
                        }
                    }
                }
            }

            // Card 10: Animal Piano Band (Magenta Purple)
            item {
                ActivityGridCard(
                    emoji = "🎹",
                    title = strings.musicPiano,
                    subtitleBadge = "Songs & Animal Sounds",
                    cardBg = listOf(Color(0xFFFDF4FF), Color(0xFFFAE8FF)),
                    borderColor = Color(0xFFE879F9),
                    shadowColor = Color(0xFF9333EA),
                    badgeBg = Color(0xFFFAE8FF),
                    badgeTextColor = Color(0xFF7E22CE),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("music_piano")
                    }
                )
            }

            // Card 11: Space & Dino Quiz (Teal Cyan)
            item {
                ActivityGridCard(
                    emoji = "🦕",
                    title = strings.spaceDino,
                    subtitleBadge = "Planets, Dinos & Quiz",
                    cardBg = listOf(Color(0xFFF0FDFA), Color(0xFFCCFBF1)),
                    borderColor = Color(0xFF2DD4BF),
                    shadowColor = Color(0xFF0F766E),
                    badgeBg = Color(0xFFCCFBF1),
                    badgeTextColor = Color(0xFF115E59),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("space_dino")
                    }
                )
            }

            // Card 12: Soundboard Studio (Warm Amber Orange)
            item {
                ActivityGridCard(
                    emoji = "🔊",
                    title = strings.soundboard,
                    subtitleBadge = "Animals & Cartoon SFX",
                    cardBg = listOf(Color(0xFFFFFBEB), Color(0xFFFEF3C7)),
                    borderColor = Color(0xFFFBBF24),
                    shadowColor = Color(0xFFD97706),
                    badgeBg = Color(0xFFFEF3C7),
                    badgeTextColor = Color(0xFF92400E),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("soundboard")
                    }
                )
            }

            // Card 13: Voice Quiz Mode (Indigo Violet)
            item {
                ActivityGridCard(
                    emoji = "🧠",
                    title = strings.quizMode,
                    subtitleBadge = "ABCs, Numbers & Colors",
                    cardBg = listOf(Color(0xFFEEF2FF), Color(0xFFE0E7FF)),
                    borderColor = Color(0xFF818CF8),
                    shadowColor = Color(0xFF4F46E5),
                    badgeBg = Color(0xFFE0E7FF),
                    badgeTextColor = Color(0xFF3730A3),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("quiz_mode")
                    }
                )
            }

            // Card 14: Word Builder Spelling Lab (Warm Orange)
            item {
                ActivityGridCard(
                    emoji = "📖",
                    title = strings.wordBuilder,
                    subtitleBadge = "Phonics & Spelling",
                    cardBg = listOf(Color(0xFFFFF7ED), Color(0xFFFFEDD5)),
                    borderColor = Color(0xFFFB923C),
                    shadowColor = Color(0xFFEA580C),
                    badgeBg = Color(0xFFFFEDD5),
                    badgeTextColor = Color(0xFF9A3412),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("word_builder")
                    }
                )
            }

            // Card 15: Pattern & Logic Train (Cyan Sky)
            item {
                ActivityGridCard(
                    emoji = "🚂",
                    title = strings.patternTrain,
                    subtitleBadge = "Logic & Sequences",
                    cardBg = listOf(Color(0xFFECFEFF), Color(0xFFCFFAFE)),
                    borderColor = Color(0xFF22D3EE),
                    shadowColor = Color(0xFF0891B2),
                    badgeBg = Color(0xFFCFFAFE),
                    badgeTextColor = Color(0xFF155E75),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("pattern_train")
                    }
                )
            }

            // Card 16: Clock & Time Hero (Rose Coral)
            item {
                ActivityGridCard(
                    emoji = "⏰",
                    title = strings.clockGame,
                    subtitleBadge = "Tell Time & Routines",
                    cardBg = listOf(Color(0xFFFFF1F2), Color(0xFFFFE4E6)),
                    borderColor = Color(0xFFFB7185),
                    shadowColor = Color(0xFFE11D48),
                    badgeBg = Color(0xFFFFE4E6),
                    badgeTextColor = Color(0xFF9F1239),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("clock_game")
                    }
                )
            }

            // Card 17: Nature & Science Lab (Emerald Leaf)
            item {
                ActivityGridCard(
                    emoji = "🌱",
                    title = strings.scienceLab,
                    subtitleBadge = "Plants, Float & Eco",
                    cardBg = listOf(Color(0xFFECFDF5), Color(0xFFD1FAE5)),
                    borderColor = Color(0xFF34D399),
                    shadowColor = Color(0xFF059669),
                    badgeBg = Color(0xFFD1FAE5),
                    badgeTextColor = Color(0xFF065F46),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("science_lab")
                    }
                )
            }

            // Card 18: Custom Sticker Studio (Lavender Pink)
            item {
                ActivityGridCard(
                    emoji = "🪄",
                    title = strings.stickerDesigner,
                    subtitleBadge = "Mix & Create Stickers",
                    cardBg = listOf(Color(0xFFFDF2F8), Color(0xFFFCE7F3)),
                    borderColor = Color(0xFFF472B6),
                    shadowColor = Color(0xFFDB2777),
                    badgeBg = Color(0xFFFCE7F3),
                    badgeTextColor = Color(0xFF9D174D),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("sticker_designer")
                    }
                )
            }

            // Card 19: Balloon Pop & Bubble Counting (Sky Blue)
            item {
                ActivityGridCard(
                    emoji = "🎈",
                    title = strings.balloonCounting,
                    subtitleBadge = "Pop & Count 1–10",
                    cardBg = listOf(Color(0xFFF0F9FF), Color(0xFFE0F2FE)),
                    borderColor = Color(0xFF38BDF8),
                    shadowColor = Color(0xFF0284C7),
                    badgeBg = Color(0xFFE0F2FE),
                    badgeTextColor = Color(0xFF075985),
                    onClick = {
                        soundManager.playBubblePop(1)
                        onSelectActivity("balloon_counting")
                    }
                )
            }

            // Card 20: Sticker Badge Trophy Room (Golden Amber)
            item {
                ActivityGridCard(
                    emoji = "🏆",
                    title = strings.trophyRoom,
                    subtitleBadge = "ABC, Math & Puzzle Awards",
                    cardBg = listOf(Color(0xFFFFFBEB), Color(0xFFFEF3C7)),
                    borderColor = Color(0xFFFBBF24),
                    shadowColor = Color(0xFFD97706),
                    badgeBg = Color(0xFFFEF3C7),
                    badgeTextColor = Color(0xFF92400E),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("trophy_room")
                    }
                )
            }

            // =========================================================================
            // SECTION E: COPPA POLICY-SAFE ADMOB FAMILY BANNER (Full Span)
            // =========================================================================
            item(span = { GridItemSpan(2) }) {
                AdMobBannerView()
            }
        }

        // =========================================================================
        // SECTION F: BOTTOM NAVIGATION BAR (Optional for standalone preview)
        // =========================================================================
        if (showBottomBar) {
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
            color = Color.White,
            border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
            shadowElevation = 8.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp, horizontal = 16.dp),
                horizontalArrangement = Arrangement.SpaceAround,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // 1. Home Tab (Active Emerald)
                BottomNavItem(
                    icon = Icons.Default.Home,
                    label = strings.home,
                    isActive = true,
                    activeColor = Color(0xFF059669),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("home")
                    }
                )

                // 2. Progress Tab
                BottomNavItem(
                    icon = Icons.Default.BarChart,
                    label = strings.progressNav,
                    isActive = false,
                    activeColor = Color(0xFF0284C7),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("progress")
                    }
                )

                // 3. Rewards Tab
                BottomNavItem(
                    icon = Icons.Default.Star,
                    label = strings.rewardsNav,
                    isActive = false,
                    activeColor = Color(0xFFF59E0B),
                    onClick = {
                        soundManager.playPop()
                        onSelectActivity("rewards")
                    }
                )

                // 4. Setting Tab (opens parental gate)
                BottomNavItem(
                    icon = Icons.Default.Settings,
                    label = strings.settingNav,
                    isActive = false,
                    activeColor = Color(0xFF9333EA),
                    onClick = {
                        soundManager.playTap()
                        if (onOpenParentGate != null) {
                            onOpenParentGate("settings")
                        } else {
                            pendingParentDestination = "settings"
                            showParentGateModal = true
                        }
                    }
                )
            }
        }
        }
    }

    // =========================================================================
    // SECTION G: FULLY FUNCTIONAL INTERACTIVE POPUPS & MODALS
    // =========================================================================

    // 1. Daily Check-In 3D Coin Flip Modal
    if (showCheckInModal) {
        DailyCheckInCoinDialog(
            streak = liveStreak,
            isClaimed = streakClaimedToday,
            onClaimReward = { bonusStars ->
                if (progress != null) {
                    onClaimCheckIn(bonusStars)
                } else {
                    fallbackStars += bonusStars
                    fallbackClaimedToday = true
                }
                soundManager.playFanfare()
            },
            onDismiss = { showCheckInModal = false }
        )
    }

    // 2. Spin & Win Lucky Wheel Modal
    if (showLuckyWheelModal) {
        SpinAndWinWheelDialog(
            onRewardStars = { wonStars ->
                if (progress != null) onAddStars(wonStars) else fallbackStars += wonStars
                soundManager.playFanfare()
            },
            onDismiss = { showLuckyWheelModal = false }
        )
    }

    // 3. Kid-Safe Parental Gate Modal (Supports PIN + Math Gate)
    if (showParentGateModal) {
        ParentalGateDialog(
            onDismiss = { showParentGateModal = false },
            onSuccess = {
                showParentGateModal = false
                soundManager.playFanfare()
                onSelectActivity(pendingParentDestination)
            },
            pinEnabled = progress?.parentPinEnabled ?: false,
            configuredPin = progress?.parentPin ?: "1234",
            strings = strings
        )
    }
}

// =========================================================================
// REUSABLE HELPER COMPONENTS & INTERACTIVE DIALOGS
// =========================================================================

/**
 * 1. Interactive Daily Check-In Coin Flip Modal
 */
@Composable
private fun DailyCheckInCoinDialog(
    streak: Int,
    isClaimed: Boolean,
    onClaimReward: (Int) -> Unit,
    onDismiss: () -> Unit
) {
    var isFlipping by remember { mutableStateOf(false) }
    var flipAngle by remember { mutableFloatStateOf(0f) }
    val coroutineScope = rememberCoroutineScope()
    val rotationAnim = remember { Animatable(0f) }

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color(0xFFFFFBEB),
            border = BorderStroke(4.dp, Color(0xFFFCD34D)),
            shadowElevation = 16.dp,
            modifier = Modifier.fillMaxWidth().padding(8.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Header Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("🎁 Daily Check-In", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color(0xFF78350F))
                    IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF92400E))
                    }
                }

                Text(
                    text = "Flip the lucky coin every 24 hours to keep your streak glowing!",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF78350F),
                    textAlign = TextAlign.Center
                )

                // 3D Coin Graphic with flip animation
                Box(
                    modifier = Modifier
                        .size(110.dp)
                        .rotate(rotationAnim.value)
                        .background(
                            Brush.radialGradient(listOf(Color(0xFFFDE047), Color(0xFFF59E0B), Color(0xFFD97706))),
                            CircleShape
                        )
                        .border(4.dp, Color.White, CircleShape)
                        .shadow(8.dp, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text("🪙", fontSize = 48.sp)
                }

                val cycleRewards = listOf(50, 75, 100, 125, 150, 200, 300)
                val todayStars = cycleRewards[(streak.coerceAtLeast(1) - 1) % cycleRewards.size]

                Text(
                    text = "$streak-Day Streak: +$todayStars ⭐ Bonus!",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF92400E)
                )

                // Claim Button
                Button(
                    onClick = {
                        if (!isClaimed && !isFlipping) {
                            isFlipping = true
                            coroutineScope.launch {
                                rotationAnim.animateTo(
                                    targetValue = rotationAnim.value + 1080f,
                                    animationSpec = tween(durationMillis = 1200, easing = FastOutSlowInEasing)
                                )
                                onClaimReward(todayStars)
                                isFlipping = false
                            }
                        }
                    },
                    enabled = !isFlipping,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isClaimed) Color(0xFF059669) else Color(0xFFF59E0B)
                    ),
                    shape = RoundedCornerShape(18.dp),
                    modifier = Modifier.fillMaxWidth().height(50.dp)
                ) {
                    Text(
                        text = if (isClaimed) "Claimed for Today! ✓" else if (isFlipping) "Flipping Coin..." else "FLIP COIN & CLAIM! 🪙",
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp,
                        color = Color.White
                    )
                }
            }
        }
    }
}

/**
 * 2. Interactive Spin & Win Lucky Wheel Modal
 */
@Composable
private fun SpinAndWinWheelDialog(
    onRewardStars: (Int) -> Unit,
    onDismiss: () -> Unit
) {
    val prizes = listOf(
        Pair("+20 Stars", 20),
        Pair("+50 Stars", 50),
        Pair("Dino Sticker", 30),
        Pair("+100 Stars", 100),
        Pair("Space Sticker", 30),
        Pair("Jackpot +150", 150)
    )

    var isSpinning by remember { mutableStateOf(false) }
    var wonText by remember { mutableStateOf<String?>(null) }
    val rotationAnim = remember { Animatable(0f) }
    val coroutineScope = rememberCoroutineScope()

    Dialog(onDismissRequest = { if (!isSpinning) onDismiss() }) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color(0xFFFFFBEB),
            border = BorderStroke(4.dp, Color(0xFFFCD34D)),
            shadowElevation = 16.dp,
            modifier = Modifier.fillMaxWidth().padding(8.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Title & Close
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("🎡 Spin & Win Wheel", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color(0xFF78350F))
                    if (!isSpinning) {
                        IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF92400E))
                        }
                    }
                }

                // Pointer
                Text("🔻", fontSize = 24.sp)

                // Animated Spinning Wheel
                Box(
                    modifier = Modifier
                        .size(170.dp)
                        .rotate(rotationAnim.value)
                        .clip(CircleShape)
                        .background(
                            Brush.sweepGradient(
                                listOf(
                                    Color(0xFFF59E0B),
                                    Color(0xFF10B981),
                                    Color(0xFFEC4899),
                                    Color(0xFF8B5CF6),
                                    Color(0xFF3B82F6),
                                    Color(0xFFEF4444),
                                    Color(0xFFF59E0B)
                                )
                            )
                        )
                        .border(4.dp, Color.White, CircleShape)
                        .shadow(10.dp, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .background(Color.White, CircleShape)
                            .border(2.dp, Color(0xFFFCD34D), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("⭐", fontSize = 24.sp)
                    }
                }

                // Win Display Banner
                wonText?.let {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFD1FAE5),
                        border = BorderStroke(1.dp, Color(0xFF10B981))
                    ) {
                        Text(
                            text = it,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF065F46),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }

                // Spin Action Button
                Button(
                    onClick = {
                        if (!isSpinning) {
                            isSpinning = true
                            wonText = null
                            val randomPrizeIndex = Random.nextInt(prizes.size)
                            val targetRotation = rotationAnim.value + 1800f + (randomPrizeIndex * 60f)

                            coroutineScope.launch {
                                rotationAnim.animateTo(
                                    targetValue = targetRotation,
                                    animationSpec = tween(durationMillis = 2800, easing = FastOutSlowInEasing)
                                )
                                isSpinning = false
                                val won = prizes[randomPrizeIndex]
                                wonText = "🎉 You Won: ${won.first}!"
                                onRewardStars(won.second)
                            }
                        }
                    },
                    enabled = !isSpinning,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                    shape = RoundedCornerShape(18.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text(
                        text = if (isSpinning) "Spinning Lucky Wheel..." else "SPIN LUCKY WHEEL! 🎡",
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp,
                        color = Color.White
                    )
                }
            }
        }
    }
}

/**
 * 3. Kid-Safe Parental Gate Challenge Modal (Math challenge)
 */
@Composable
private fun ParentalGateChallengeDialog(
    onSuccess: () -> Unit,
    onDismiss: () -> Unit
) {
    val num1 = remember { 4 }
    val num2 = remember { 3 }
    val correctAnswer = num1 * num2
    val options = remember { listOf(7, 12, 15).shuffled() }
    var selectedOption by remember { mutableStateOf<Int?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(26.dp),
            color = Color.White,
            border = BorderStroke(3.dp, Color(0xFF86EFAC)),
            shadowElevation = 16.dp,
            modifier = Modifier.fillMaxWidth().padding(8.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("🛡️", fontSize = 18.sp)
                        Text("Parent Zone Access", fontSize = 16.sp, fontWeight = FontWeight.Black, color = Color(0xFF065F46))
                    }
                    IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF64748B))
                    }
                }

                Text(
                    text = "Please answer this quick question to unlock adult settings:",
                    fontSize = 11.5.sp,
                    color = Color(0xFF475569),
                    textAlign = TextAlign.Center
                )

                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFECFDF5),
                    border = BorderStroke(1.dp, Color(0xFFA7F3D0))
                ) {
                    Text(
                        text = "What is $num1 × $num2 = ?",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF065F46),
                        modifier = Modifier.padding(horizontal = 24.dp, vertical = 10.dp)
                    )
                }

                // Options Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    options.forEach { opt ->
                        Button(
                            onClick = {
                                selectedOption = opt
                                if (opt == correctAnswer) {
                                    onSuccess()
                                } else {
                                    errorMessage = "Oops! Try again."
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF1F5F9)),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.weight(1f).height(46.dp)
                        ) {
                            Text("$opt", fontSize = 16.sp, fontWeight = FontWeight.Black, color = Color(0xFF1E293B))
                        }
                    }
                }

                errorMessage?.let {
                    Text(it, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFEF4444))
                }
            }
        }
    }
}

/**
 * 3D Full-Width Learning Card (Coloring Book, ABC, Numbers)
 */
@Composable
private fun FullWidthLearningCard(
    number: String,
    numberBg: Color,
    emoji: String,
    title: String,
    subtitle: String,
    progressBadge: String,
    cardBgGradient: List<Color>,
    borderColor: Color,
    shadowColor: Color,
    onClick: () -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val pressOffset = if (isPressed) 3.dp else 0.dp

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(86.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        // 3D bottom bevel shadow
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(80.dp)
                .background(shadowColor, RoundedCornerShape(24.dp))
        )

        // Main Card Face
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(80.dp)
                .offset(y = -4.dp + pressOffset)
                .shadow(if (isPressed) 1.dp else 4.dp, RoundedCornerShape(24.dp))
                .background(
                    Brush.horizontalGradient(cardBgGradient),
                    RoundedCornerShape(24.dp)
                )
                .border(2.5.dp, borderColor, RoundedCornerShape(24.dp))
                .clickable(
                    interactionSource = interactionSource,
                    indication = null,
                    onClick = onClick
                )
                .padding(horizontal = 12.dp, vertical = 8.dp),
            contentAlignment = Alignment.CenterStart
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    // Number Badge
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .background(numberBg, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = number,
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 15.sp
                        )
                    }

                    // Emoji Square
                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White)
                            .border(1.5.dp, borderColor.copy(alpha = 0.6f), RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(emoji, fontSize = 28.sp)
                    }

                    // Texts & Badges
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = title,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF263650)
                        )
                        Text(
                            text = subtitle,
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = numberBg
                        )
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color.White.copy(alpha = 0.95f),
                            border = BorderStroke(1.dp, borderColor.copy(alpha = 0.5f))
                        ) {
                            Text(
                                text = progressBadge,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Black,
                                color = numberBg,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp)
                            )
                        }
                    }
                }

                // Right Chevron
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.White.copy(alpha = 0.8f))
                        .border(1.dp, borderColor.copy(alpha = 0.4f), RoundedCornerShape(12.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                        contentDescription = null,
                        tint = numberBg,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }
    }
}

/**
 * 2-Column Activity Grid Card (Jigsaw, Shapes, Matching, Memory, Mini Games, Art, Cake, Studios)
 */
@Composable
private fun ActivityGridCard(
    emoji: String,
    title: String,
    subtitleBadge: String,
    cardBg: List<Color>,
    borderColor: Color,
    shadowColor: Color,
    badgeBg: Color,
    badgeTextColor: Color,
    onClick: () -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val pressOffset = if (isPressed) 3.dp else 0.dp

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(115.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        // 3D bottom bevel
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(108.dp)
                .background(shadowColor, RoundedCornerShape(22.dp))
        )

        // Main Card Face
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(108.dp)
                .offset(y = -4.dp + pressOffset)
                .shadow(if (isPressed) 1.dp else 4.dp, RoundedCornerShape(22.dp))
                .background(
                    Brush.verticalGradient(cardBg),
                    RoundedCornerShape(22.dp)
                )
                .border(2.5.dp, borderColor, RoundedCornerShape(22.dp))
                .clickable(
                    interactionSource = interactionSource,
                    indication = null,
                    onClick = onClick
                )
                .padding(8.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                modifier = Modifier.fillMaxSize(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                // Emoji Container
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.White)
                        .border(1.dp, borderColor.copy(alpha = 0.5f), RoundedCornerShape(14.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(emoji, fontSize = 24.sp)
                }

                Spacer(modifier = Modifier.height(5.dp))

                Text(
                    text = title,
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF263650),
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Spacer(modifier = Modifier.height(3.dp))

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White.copy(alpha = 0.9f),
                    border = BorderStroke(1.dp, borderColor.copy(alpha = 0.4f))
                ) {
                    Text(
                        text = subtitleBadge,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        color = badgeTextColor,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                        textAlign = TextAlign.Center,
                        maxLines = 1
                    )
                }
            }
        }
    }
}

/**
 * Daily Mission Card for Step 1, Step 2, Step 3 (with onClaim click support)
 */
@Composable
private fun DailyMissionCard(
    step: String,
    emoji: String,
    stars: String,
    title: String,
    progressText: String,
    progress: Float,
    isClaimed: Boolean = false,
    modifier: Modifier = Modifier,
    onClaim: () -> Unit = {}
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = if (isClaimed) Color(0xFFF0FDF4) else Color.White.copy(alpha = 0.95f),
        border = BorderStroke(1.5.dp, if (isClaimed) Color(0xFF86EFAC) else Color(0xFFFDE68A)),
        modifier = modifier.clickable(onClick = onClaim)
    ) {
        Column(
            modifier = Modifier.padding(6.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = if (isClaimed) Color(0xFFDCFCE7) else Color(0xFFFEF3C7)
                ) {
                    Text(
                        text = step,
                        fontSize = 7.5.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isClaimed) Color(0xFF166534) else Color(0xFF92400E),
                        modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                    )
                }
                Text(emoji, fontSize = 11.sp)
                Text(
                    text = if (isClaimed) "✓" else stars,
                    fontSize = 7.5.sp,
                    fontWeight = FontWeight.Black,
                    color = if (isClaimed) Color(0xFF166534) else Color(0xFFB45309)
                )
            }

            Text(
                text = title,
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF334155),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Progress",
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF64748B)
                )
                Text(
                    text = progressText,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF334155)
                )
            }

            // Progress bar
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFE2E8F0))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .fillMaxWidth(progress.coerceIn(0.05f, 1f))
                        .clip(CircleShape)
                        .background(if (isClaimed) Color(0xFF059669) else Color(0xFF10B981))
                )
            }
        }
    }
}

/**
 * 3D Cartoon Reward Button (Daily Rewards, Sticker Album, Sticker Store, Spin & Win)
 */
@Composable
private fun RewardHubButton(
    emoji: String,
    title: String,
    subtitle: String,
    bgGradient: List<Color>,
    shadowColor: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val pressOffset = if (isPressed) 3.dp else 0.dp

    Box(
        modifier = modifier.height(78.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        // 3D bottom bevel
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(72.dp)
                .background(shadowColor, RoundedCornerShape(16.dp))
        )

        // Main Button face
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(72.dp)
                .offset(y = -3.dp + pressOffset)
                .shadow(if (isPressed) 1.dp else 3.dp, RoundedCornerShape(16.dp))
                .background(Brush.verticalGradient(bgGradient), RoundedCornerShape(16.dp))
                .clickable(
                    interactionSource = interactionSource,
                    indication = null,
                    onClick = onClick
                )
                .padding(4.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                modifier = Modifier.fillMaxSize(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Text(emoji, fontSize = 20.sp)
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = title.replace("\n", " "),
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = subtitle,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White.copy(alpha = 0.85f),
                    textAlign = TextAlign.Center,
                    maxLines = 1
                )
            }
        }
    }
}

/**
 * Bottom Navigation Item (Icon + Label)
 */
@Composable
private fun BottomNavItem(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    isActive: Boolean,
    activeColor: Color,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = Modifier
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 2.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = if (isActive) activeColor else Color(0xFF64748B),
            modifier = Modifier.size(22.dp)
        )
        Text(
            text = label,
            fontSize = 10.sp,
            fontWeight = if (isActive) FontWeight.Black else FontWeight.Bold,
            color = if (isActive) activeColor else Color(0xFF64748B)
        )
    }
}
