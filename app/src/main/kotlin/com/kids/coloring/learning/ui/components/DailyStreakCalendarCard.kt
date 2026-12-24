package com.kids.coloring.learning.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

val DAILY_STREAK_CYCLE_REWARDS = listOf(50, 75, 100, 125, 150, 200, 300)

data class StreakBonusMilestoneDef(
    val days: Int,
    val title: String,
    val bonusStars: Int,
    val badgeEmoji: String,
    val description: String
)

val STREAK_BONUS_MILESTONE_DEFS = listOf(
    StreakBonusMilestoneDef(3, "3-Day Streak Spark", 25, "🔥", "Log in 3 days in a row"),
    StreakBonusMilestoneDef(5, "5-Day Study Hero", 50, "🌟", "Log in 5 days in a row"),
    StreakBonusMilestoneDef(7, "Weekly Gold Chest", 100, "👑", "Complete a full 7-day week"),
    StreakBonusMilestoneDef(14, "Two-Week Champion", 200, "🏆", "Keep learning 14 consecutive days"),
    StreakBonusMilestoneDef(30, "Monthly Super Legend", 500, "💎", "Complete a 30-day login streak")
)

private val MONTH_NAMES = listOf(
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
)

private val WEEKDAY_HEADERS = listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")

private data class CalendarDayCell(
    val dayNumber: Int?,
    val dateKey: String?
)

@Composable
fun DailyStreakCalendarCard(
    streakDays: Int,
    claimedToday: Boolean,
    loginDates: Set<String>,
    claimedDates: Set<String>,
    claimedMilestones: Set<Int>,
    onCheckInToday: () -> Unit,
    onClaimMilestone: (days: Int, bonusStars: Int) -> Unit,
    onCelebrateBonus: ((title: String, stars: Int) -> Unit)? = null
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    val todayCalendar = remember { Calendar.getInstance() }
    val todayKey = remember {
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(todayCalendar.time)
    }

    var viewYear by remember { mutableIntStateOf(todayCalendar.get(Calendar.YEAR)) }
    var viewMonth by remember { mutableIntStateOf(todayCalendar.get(Calendar.MONTH)) }
    var selectedDayMessage by remember { mutableStateOf<String?>(null) }

    val mergedLogins = remember(loginDates, claimedDates, todayKey) {
        loginDates + claimedDates + todayKey
    }

    val calendarRows = remember(viewYear, viewMonth) {
        val cal = Calendar.getInstance().apply {
            set(Calendar.YEAR, viewYear)
            set(Calendar.MONTH, viewMonth)
            set(Calendar.DAY_OF_MONTH, 1)
        }
        val firstDayOffset = cal.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY
        val daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)

        val cells = mutableListOf<CalendarDayCell>()
        repeat(firstDayOffset) { cells.add(CalendarDayCell(null, null)) }
        for (d in 1..daysInMonth) {
            val mStr = (viewMonth + 1).toString().padStart(2, '0')
            val dStr = d.toString().padStart(2, '0')
            cells.add(CalendarDayCell(d, "$viewYear-$mStr-$dStr"))
        }
        while (cells.size % 7 != 0) {
            cells.add(CalendarDayCell(null, null))
        }
        cells.chunked(7)
    }

    val safeStreak = streakDays.coerceAtLeast(1)
    val nextMilestone = STREAK_BONUS_MILESTONE_DEFS.firstOrNull { !claimedMilestones.contains(it.days) }

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = Color.White,
        border = BorderStroke(2.dp, Color(0xFFFDE68A)),
        shadowElevation = 2.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Header + Today Check-in CTA
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "📅 Daily Login Streak Calendar",
                        fontWeight = FontWeight.Black,
                        fontSize = 15.sp,
                        color = Color(0xFF0F172A)
                    )
                    Text(
                        text = "$safeStreak-day streak · ${mergedLogins.size} active day(s)",
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 11.sp,
                        color = Color(0xFF64748B)
                    )
                }

                Button(
                    onClick = {
                        if (claimedToday) {
                            soundManager.playTap()
                            selectedDayMessage = "Today is checked in and your streak flame is saved!"
                        } else {
                            soundManager.playMissionCompleteCheer()
                            onCheckInToday()
                            val slotReward = DAILY_STREAK_CYCLE_REWARDS[(safeStreak - 1) % DAILY_STREAK_CYCLE_REWARDS.size]
                            voiceOver.speak("Awesome! Daily check-in complete! Plus $slotReward stars!")
                            onCelebrateBonus?.invoke("Day $safeStreak Check-In!", slotReward)
                        }
                    },
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (claimedToday) Color(0xFFECFDF5) else Color(0xFFF59E0B)
                    ),
                    border = if (claimedToday) BorderStroke(1.dp, Color(0xFF6EE7B7)) else null,
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                    modifier = Modifier.heightIn(min = 40.dp)
                ) {
                    Text(
                        text = if (claimedToday) "Checked In ✓" else "Check In 🎁",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.5.sp,
                        color = if (claimedToday) Color(0xFF065F46) else Color.White
                    )
                }
            }

            // Month Navigator
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFF8FAFC),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        onClick = {
                            soundManager.playTap()
                            if (viewMonth == 0) {
                                viewYear -= 1
                                viewMonth = 11
                            } else {
                                viewMonth -= 1
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.size(40.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text("◀", fontSize = 13.sp, fontWeight = FontWeight.Black, color = Color(0xFF334155))
                        }
                    }

                    Text(
                        text = "${MONTH_NAMES[viewMonth]} $viewYear",
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp,
                        color = Color(0xFF1E293B)
                    )

                    Surface(
                        onClick = {
                            soundManager.playTap()
                            if (viewMonth == 11) {
                                viewYear += 1
                                viewMonth = 0
                            } else {
                                viewMonth += 1
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.size(40.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text("▶", fontSize = 13.sp, fontWeight = FontWeight.Black, color = Color(0xFF334155))
                        }
                    }
                }
            }

            // Weekday Header Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                WEEKDAY_HEADERS.forEach { dayName ->
                    Text(
                        text = dayName,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Calendar Grid Rows
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                calendarRows.forEach { week ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        week.forEach { cell ->
                            if (cell.dayNumber == null || cell.dateKey == null) {
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(42.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFFF8FAFC))
                                )
                            } else {
                                val isToday = cell.dateKey == todayKey
                                val isClaimedDay = claimedDates.contains(cell.dateKey)
                                val isLoggedIn = mergedLogins.contains(cell.dateKey)
                                val isFuture = cell.dateKey > todayKey

                                val bg = when {
                                    isToday -> Color(0xFFFEF3C7)
                                    isClaimedDay -> Color(0xFFECFDF5)
                                    isLoggedIn -> Color(0xFFFFF7ED)
                                    isFuture -> Color(0xFFF8FAFC)
                                    else -> Color.White
                                }
                                val borderClr = when {
                                    isToday -> Color(0xFFF59E0B)
                                    isClaimedDay -> Color(0xFF6EE7B7)
                                    isLoggedIn -> Color(0xFFFDBA74)
                                    else -> Color(0xFFE2E8F0)
                                }

                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(42.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(bg)
                                        .border(if (isToday) 2.dp else 1.dp, borderClr, RoundedCornerShape(10.dp))
                                        .clickable {
                                            soundManager.playTap()
                                            selectedDayMessage = when {
                                                isToday && claimedToday -> "Today: Daily bonus claimed and streak saved!"
                                                isToday -> "Today: Tap Check In above to claim your daily star reward!"
                                                isClaimedDay -> "${cell.dateKey}: Consecutive daily bonus claimed!"
                                                isLoggedIn -> "${cell.dateKey}: Active learning login day!"
                                                isFuture -> "${cell.dateKey}: Log in on this date to keep your streak!"
                                                else -> "${cell.dateKey}: No check-in recorded."
                                            }
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(
                                            text = cell.dayNumber.toString(),
                                            fontSize = 10.sp,
                                            fontWeight = if (isToday || isClaimedDay) FontWeight.Black else FontWeight.Bold,
                                            color = if (isFuture) Color(0xFF94A3B8) else Color(0xFF1E293B),
                                            lineHeight = 11.sp
                                        )
                                        Text(
                                            text = when {
                                                isClaimedDay -> "✓"
                                                isLoggedIn -> "🔥"
                                                isToday -> "🎁"
                                                isFuture -> "·"
                                                else -> ""
                                            },
                                            fontSize = 10.sp,
                                            lineHeight = 11.sp
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Legend
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "✓ Claimed Bonus   ·   🔥 Login Day   ·   🎁 Today",
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF64748B)
                )
            }

            selectedDayMessage?.let { msg ->
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFFFFBEB),
                    border = BorderStroke(1.dp, Color(0xFFFDE68A)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = msg,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF78350F),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)
                    )
                }
            }

            HorizontalDivider(color = Color(0xFFF1F5F9))

            // Consecutive Login Streak Bonus Milestones
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "🔥 Consecutive Login Bonus Milestones",
                        fontWeight = FontWeight.Black,
                        fontSize = 13.5.sp,
                        color = Color(0xFF0F172A)
                    )
                    Text(
                        text = if (nextMilestone != null) {
                            "Next chest: ${nextMilestone.title} at ${nextMilestone.days} days"
                        } else {
                            "All milestone bonus chests unlocked!"
                        },
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF64748B)
                    )
                }
                Text(
                    text = "${claimedMilestones.size}/${STREAK_BONUS_MILESTONE_DEFS.size}",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFFB45309)
                )
            }

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                STREAK_BONUS_MILESTONE_DEFS.forEach { ms ->
                    val isClaimed = claimedMilestones.contains(ms.days)
                    val isReady = safeStreak >= ms.days && !isClaimed
                    val pct = (safeStreak.toFloat() / ms.days.toFloat()).coerceIn(0f, 1f)

                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = when {
                            isClaimed -> Color(0xFFECFDF5)
                            isReady -> Color(0xFFFFFBEB)
                            else -> Color(0xFFF8FAFC)
                        },
                        border = BorderStroke(
                            1.5.dp,
                            when {
                                isClaimed -> Color(0xFFA7F3D0)
                                isReady -> Color(0xFFF59E0B)
                                else -> Color(0xFFE2E8F0)
                            }
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                modifier = Modifier.size(40.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(ms.badgeEmoji, fontSize = 20.sp)
                                }
                            }

                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = ms.title,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 12.sp,
                                    color = Color(0xFF0F172A),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "${minOf(safeStreak, ms.days)}/${ms.days} days · +${ms.bonusStars} ⭐",
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF64748B)
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                LinearProgressIndicator(
                                    progress = { pct },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(3.dp)),
                                    color = when {
                                        isClaimed -> Color(0xFF10B981)
                                        isReady -> Color(0xFFF59E0B)
                                        else -> Color(0xFF38BDF8)
                                    },
                                    trackColor = Color.White
                                )
                            }

                            Button(
                                onClick = {
                                    when {
                                        isClaimed -> {
                                            soundManager.playTap()
                                            voiceOver.speak("${ms.title} already collected!")
                                        }
                                        isReady -> {
                                            soundManager.playMissionCompleteCheer()
                                            onClaimMilestone(ms.days, ms.bonusStars)
                                            voiceOver.speak(
                                                "Hooray! You unlocked ${ms.title} and won ${ms.bonusStars} bonus stars!"
                                            )
                                            onCelebrateBonus?.invoke("${ms.title} Unlocked!", ms.bonusStars)
                                        }
                                        else -> {
                                            soundManager.playBoing()
                                            val left = ms.days - safeStreak
                                            selectedDayMessage = "Log in $left more consecutive day(s) to unlock ${ms.title}!"
                                            voiceOver.speak("Play $left more days to unlock ${ms.title}!")
                                        }
                                    }
                                },
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = when {
                                        isClaimed -> Color(0xFFD1FAE5)
                                        isReady -> Color(0xFFF59E0B)
                                        else -> Color(0xFFE2E8F0)
                                    }
                                ),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                modifier = Modifier.heightIn(min = 40.dp)
                            ) {
                                Text(
                                    text = when {
                                        isClaimed -> "Claimed ✓"
                                        isReady -> "Claim +${ms.bonusStars} ⭐"
                                        else -> "${ms.days}d Goal"
                                    },
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = when {
                                        isClaimed -> Color(0xFF065F46)
                                        isReady -> Color.White
                                        else -> Color(0xFF475569)
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
