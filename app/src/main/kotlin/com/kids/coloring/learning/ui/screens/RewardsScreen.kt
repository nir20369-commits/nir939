package com.kids.coloring.learning.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.AppHeader

data class BadgeDisplay(
    val title: String,
    val description: String,
    val iconEmoji: String,
    val unlocked: Boolean
)

@Composable
fun RewardsScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    progress: ProgressEntity? = null,
    onClaimCheckIn: ((Int) -> Unit)? = null,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }

    val badges = listOf(
        BadgeDisplay("Color Master", "Color 10 beautiful pages", "🎨", true),
        BadgeDisplay("Alphabet Hero", "Learn all 26 letters", "🔤", true),
        BadgeDisplay("Number Wizard", "Count 1 to 100", "🔢", false),
        BadgeDisplay("Puzzle Champion", "Solve 5 jigsaw quad puzzles", "🧩", true),
        BadgeDisplay("Twin Matcher", "Clear 3 memory games", "🧠", false),
        BadgeDisplay("Master Baker", "Decorate a royal cake", "🎂", true)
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
                text = "Badges & Trophy Room 🏆",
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
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            com.kids.coloring.learning.ui.components.DailyStreakComponent(
                streakDays = progress?.dailyStreak ?: 1,
                claimedToday = progress?.dailyCheckInClaimedToday ?: false,
                onClaimReward = {
                    if (onClaimCheckIn != null) onClaimCheckIn(15) else onReward(15)
                }
            )

            // Trophy Banner
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFFFEF3C7)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(text = "👑", fontSize = 48.sp)
                    Spacer(modifier = Modifier.width(16.dp))
                    Column {
                        Text(
                            text = "Level 2 Explorer",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF92400E)
                        )
                        Text(
                            text = "4 of 6 Badges unlocked! Keep playing to earn more shiny trophies.",
                            fontSize = 13.sp,
                            color = Color(0xFFB45309)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = "Your Explorer Badges:",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF1E293B)
            )

            Spacer(modifier = Modifier.height(12.dp))

            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(badges) { badge ->
                    Card(
                        shape = RoundedCornerShape(18.dp),
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(
                                1.dp,
                                if (badge.unlocked) Color(0xFFFDE68A) else Color(0xFFE2E8F0),
                                RoundedCornerShape(18.dp)
                            )
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(56.dp)
                                    .clip(CircleShape)
                                    .background(if (badge.unlocked) Color(0xFFFEF3C7) else Color(0xFFF1F5F9)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (badge.unlocked) badge.iconEmoji else "🔒",
                                    fontSize = 28.sp
                                )
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = badge.title,
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp,
                                color = if (badge.unlocked) Color(0xFF1E293B) else Color(0xFF94A3B8)
                            )
                            Text(
                                text = badge.description,
                                fontSize = 11.sp,
                                color = Color(0xFF64748B),
                                minLines = 2
                            )
                        }
                    }
                }
            }
        }
    }
}
