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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.theme.KidsStudioColors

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
            .height(72.dp),
        color = Color.White.copy(alpha = 0.92f),
        shadowElevation = 4.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(Color.White.copy(alpha = 0.95f), KidsStudioColors.Background.copy(alpha = 0.90f))
                    )
                )
                .border(BorderStroke(1.dp, KidsStudioColors.BorderSoft))
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // LEFT ZONE: Mascot + Kids Studio + Welcome OR 48dp Back Button
            if (!isHomeScreen) {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = KidsStudioColors.Primary,
                    shadowElevation = 2.dp,
                    modifier = Modifier
                        .defaultMinSize(minWidth = 48.dp, minHeight = 48.dp)
                        .height(48.dp)
                        .clickable {
                            SoundManager.getInstance(context).playPop()
                            onNavigate("home")
                        }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = strings.back,
                            modifier = Modifier.size(18.dp),
                            tint = Color.White
                        )
                        Text(
                            text = strings.home,
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            maxLines = 1
                        )
                    }
                }
            } else {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(
                                Brush.linearGradient(
                                    listOf(KidsStudioColors.Yellow, KidsStudioColors.Peach)
                                )
                            )
                            .border(2.dp, Color.White, RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🦁", fontSize = 22.sp)
                    }
                    Column(verticalArrangement = Arrangement.Center) {
                        Text(
                            text = "Kids Studio",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp,
                            color = KidsStudioColors.PrimaryText,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "Play, Color & Learn",
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 11.sp,
                            color = KidsStudioColors.SecondaryText,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            // CENTER TITLE on Sub-Screens
            if (!isHomeScreen) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .padding(horizontal = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = screenTitle ?: "Kids Studio",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 15.sp,
                        color = KidsStudioColors.PrimaryText,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            // RIGHT ZONE: Golden Star Counter + Sound Toggle + Parent Zone (>=48dp targets)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Dedicated Golden 3D Star Badge
                Surface(
                    shape = RoundedCornerShape(100.dp),
                    color = KidsStudioColors.Yellow,
                    border = BorderStroke(1.5.dp, Color(0xFFF4C86A)),
                    modifier = Modifier
                        .height(48.dp)
                        .defaultMinSize(minWidth = 76.dp)
                        .clickable {
                            SoundManager.getInstance(context).playChime()
                            onNavigate("rewards")
                        }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(24.dp)
                                .clip(CircleShape)
                                .background(KidsStudioColors.StarGold),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Star,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(14.dp)
                            )
                        }
                        Text(
                            text = "$stars",
                            color = KidsStudioColors.PrimaryText,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            maxLines = 1
                        )
                    }
                }

                // Sound Toggle (48dp touch target)
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.5.dp, KidsStudioColors.BorderSoft),
                    modifier = Modifier
                        .size(48.dp)
                        .clickable { onToggleMute() }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = if (isMuted) Icons.AutoMirrored.Filled.VolumeOff else Icons.AutoMirrored.Filled.VolumeUp,
                            contentDescription = "Sound",
                            tint = if (isMuted) Color(0xFFE55353) else KidsStudioColors.Primary,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }

                // Parent Zone Button (48dp touch target)
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = KidsStudioColors.Secondary,
                    shadowElevation = 2.dp,
                    modifier = Modifier
                        .size(48.dp)
                        .clickable {
                            SoundManager.getInstance(context).playPop()
                            onOpenParentGate()
                        }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            Icons.Default.Shield,
                            contentDescription = strings.parents,
                            modifier = Modifier.size(20.dp),
                            tint = Color.White
                        )
                    }
                }
            }
        }
    }
}
