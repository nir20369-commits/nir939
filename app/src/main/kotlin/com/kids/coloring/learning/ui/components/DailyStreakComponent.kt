package com.kids.coloring.learning.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager

@Composable
fun DailyStreakComponent(
    streakDays: Int = 1,
    claimedToday: Boolean = false,
    isAnimated: Boolean = true,
    onClaimReward: (() -> Unit)? = null
) {
    val context = LocalContext.current
    val totalDays = DAILY_STREAK_CYCLE_REWARDS.size
    val currentDayInCycle = ((streakDays.coerceAtLeast(1) - 1) % totalDays) + 1
    val activeDayStars = DAILY_STREAK_CYCLE_REWARDS[currentDayInCycle - 1]

    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val starScale by if (isAnimated) {
        infiniteTransition.animateFloat(
            initialValue = 1f,
            targetValue = 1.15f,
            animationSpec = infiniteRepeatable(animation = tween(800), repeatMode = RepeatMode.Reverse),
            label = "scale"
        )
    } else {
        remember { mutableStateOf(1f) }
    }

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        color = Color.Transparent
    ) {
        Column(
            modifier = Modifier
                .background(Brush.horizontalGradient(listOf(Color(0xFFFBBF24), Color(0xFFFB923C), Color(0xFFFBBF24))))
                .border(3.dp, Color(0xFFFDE68A), RoundedCornerShape(24.dp))
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Header Info Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White.copy(alpha = 0.3f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🔥", fontSize = 20.sp)
                    }
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("$streakDays-Day Streak!", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color(0xFF451A03))
                            Surface(shape = RoundedCornerShape(50), color = if (claimedToday) Color(0xFF10B981) else Color(0xFFEF4444)) {
                                Text(
                                    text = if (claimedToday) "DONE ✓" else "READY!",
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }
                        Text("Keep your streak glowing!", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF78350F))
                    }
                }

                if (onClaimReward != null && !claimedToday) {
                    Button(
                        onClick = {
                            SoundManager.getInstance(context).playFanfare()
                            onClaimReward()
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        shape = RoundedCornerShape(16.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        modifier = Modifier.height(36.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Color.Yellow, modifier = Modifier.size(12.dp))
                            Text("+$activeDayStars ⭐", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color.White)
                        }
                    }
                }
            }

            // 7-Day Grid
            Row(modifier = Modifier.fillMaxWidth().background(Color.White.copy(alpha = 0.2f), RoundedCornerShape(16.dp)).padding(8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                for (dayNum in 1..totalDays) {
                    val isCompleted = dayNum < currentDayInCycle || (dayNum == currentDayInCycle && claimedToday)
                    val isCurrentActive = dayNum == currentDayInCycle && !claimedToday

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(
                                when {
                                    isCompleted -> Color(0xFF10B981)
                                    isCurrentActive -> Color.White
                                    else -> Color.White.copy(alpha = 0.2f)
                                }
                            )
                            .padding(vertical = 6.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("D$dayNum", fontSize = 8.sp, fontWeight = FontWeight.Black, color = if (isCompleted) Color.White else Color(0xFF451A03))
                            Icon(
                                imageVector = Icons.Default.Star,
                                contentDescription = null,
                                tint = if (isCompleted) Color.Yellow else if (isCurrentActive) Color(0xFFF59E0B) else Color(0xFF451A03).copy(alpha = 0.3f),
                                modifier = Modifier.size(14.dp).scale(if (isCurrentActive) starScale else 1f)
                            )
                            val slotStars = DAILY_STREAK_CYCLE_REWARDS[dayNum - 1]
                            Text(if (isCompleted) "✓" else "+$slotStars", fontSize = 7.sp, fontWeight = FontWeight.Black, color = if (isCompleted) Color.White else Color(0xFF451A03))
                        }
                    }
                }
            }
        }
    }
}
