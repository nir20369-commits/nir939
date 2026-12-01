package com.kids.coloring.learning.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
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
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.sound.SoundManager

@Composable
fun AppHeader(
    currentScreen: String,
    onNavigate: (String) -> Unit,
    stars: Int,
    dailyStreak: Int = 1,
    isMuted: Boolean,
    onToggleMute: () -> Unit,
    onOpenParentGate: () -> Unit,
    screenTitle: String? = null,
    showStreak: Boolean = true,
    strings: AppStrings = LocalizationManager.getStrings("en")
) {
    val context = LocalContext.current
    val isHomeScreen = currentScreen == "home"

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(68.dp),
        shadowElevation = 4.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.horizontalGradient(
                        listOf(Color(0xFFFFD65A), Color(0xFFFEF3C7), Color(0xFFFFD65A))
                    )
                )
                .border(BorderStroke(2.dp, Color(0xFFFDE68A).copy(alpha = 0.6f)))
                .padding(horizontal = 10.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Left: Circular Back / Explore
            if (!isHomeScreen) {
                Surface(
                    shape = CircleShape,
                    color = Color(0xFFFB7185),
                    shadowElevation = 2.dp,
                    modifier = Modifier
                        .size(36.dp)
                        .clickable {
                            SoundManager.getInstance(context).playPop()
                            onNavigate("home")
                        }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = strings.back,
                            modifier = Modifier.size(18.dp),
                            tint = Color.White
                        )
                    }
                }
            } else {
                Button(
                    onClick = {
                        SoundManager.getInstance(context).playPop()
                        onNavigate("rewards")
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF54C8F5)),
                    shape = RoundedCornerShape(16.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                        Icon(Icons.Default.Home, contentDescription = null, modifier = Modifier.size(13.dp), tint = Color.White)
                        Text(strings.explore, fontWeight = FontWeight.Bold, fontSize = 10.5.sp, color = Color.White, maxLines = 1)
                    }
                }
            }

            // Center: Title
            Box(
                modifier = Modifier
                    .weight(1f)
                    .padding(horizontal = 4.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = screenTitle ?: strings.appName,
                    fontWeight = FontWeight.Black,
                    fontSize = if (screenTitle != null) 14.sp else 11.5.sp,
                    color = Color(0xFF29354A),
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            // Right Controls
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                if (showStreak) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.Transparent,
                        modifier = Modifier
                            .clickable { onNavigate("daily_rewards") }
                            .clip(RoundedCornerShape(16.dp))
                            .background(Brush.horizontalGradient(listOf(Color(0xFFF97316), Color(0xFFF59E0B))))
                            .border(BorderStroke(1.5.dp, Color(0xFFFDBA74)), RoundedCornerShape(16.dp))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(3.dp)
                        ) {
                            Icon(Icons.Default.LocalFireDepartment, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                            Text("${dailyStreak}d", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }
                }

                // Stars
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFFFF9F0),
                    border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
                    modifier = Modifier.clickable { onNavigate("rewards") }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(3.dp)
                    ) {
                        Icon(Icons.Default.Star, contentDescription = null, tint = Color(0xFFFFB703), modifier = Modifier.size(13.dp))
                        Text("$stars", color = Color(0xFF29354A), fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                }

                // Mute
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White.copy(alpha = 0.92f),
                    border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
                    modifier = Modifier
                        .size(32.dp)
                        .clickable { onToggleMute() }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = if (isMuted) Icons.AutoMirrored.Filled.VolumeOff else Icons.AutoMirrored.Filled.VolumeUp,
                            contentDescription = null,
                            tint = if (isMuted) Color(0xFFFF817A) else Color(0xFF10B981),
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                // Parents Button
                Button(
                    onClick = {
                        SoundManager.getInstance(context).playPop()
                        onOpenParentGate()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF73DDB3)),
                    shape = RoundedCornerShape(16.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                    modifier = Modifier.height(36.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                        Icon(Icons.Default.Shield, contentDescription = null, modifier = Modifier.size(13.dp), tint = Color(0xFF064E3B))
                        Text(strings.parents, fontWeight = FontWeight.Black, fontSize = 10.sp, color = Color(0xFF064E3B), maxLines = 1)
                    }
                }
            }
        }
    }
}
