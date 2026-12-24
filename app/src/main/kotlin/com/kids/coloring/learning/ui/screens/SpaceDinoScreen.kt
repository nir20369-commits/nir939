package com.kids.coloring.learning.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.VolumeUp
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.AdMobBannerView
import com.kids.coloring.learning.ui.components.CelebrationOverlay
import com.kids.coloring.learning.voice.VoiceOverManager

data class DiscoveryItem(
    val id: String,
    val title: String,
    val world: String,
    val emoji: String,
    val funFact: String,
    val accentBg: Color,
    val accentBorder: Color
)

private val DISCOVERY_ITEMS = listOf(
    DiscoveryItem("sun", "Golden Sun", "space", "☀️", "The bright star in the center of our solar system!", Color(0xFFFEF3C7), Color(0xFFF59E0B)),
    DiscoveryItem("saturn", "Ringed Saturn", "space", "🪐", "Saturn has shiny rings made of ice and space rock!", Color(0xFFEDE9FE), Color(0xFF8B5CF6)),
    DiscoveryItem("rocket", "Space Rocket", "space", "🚀", "Rockets blast astronauts all the way to the Moon!", Color(0xFFE0F2FE), Color(0xFF0284C7)),
    DiscoveryItem("moon", "Glowing Moon", "space", "🌙", "Earth's friendly nightlight that orbits around us!", Color(0xFFF1F5F9), Color(0xFF64748B)),
    DiscoveryItem("trex", "Friendly T-Rex", "dino", "🦖", "A giant dinosaur with big legs and tiny arms!", Color(0xFFDCFCE7), Color(0xFF16A34A)),
    DiscoveryItem("bronto", "Long-Neck Dino", "dino", "🦕", "Loved nibbling crunchy green leaves from tall trees!", Color(0xFFCCFBF1), Color(0xFF0D9488)),
    DiscoveryItem("egg", "Hatching Egg", "dino", "🥚", "Baby dinosaurs hatched safely out of speckled eggs!", Color(0xFFFFF1F2), Color(0xFFE11D48)),
    DiscoveryItem("volcano", "Ancient Volcano", "dino", "🌋", "Big rumbling mountains from the prehistoric age!", Color(0xFFFFEDD5), Color(0xFFEA580C))
)

@Composable
fun SpaceDinoScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voice = remember { VoiceOverManager.getInstance(context) }

    var mode by remember { mutableStateOf("explore") } // "explore" | "quiz"
    var worldFilter by remember { mutableStateOf("all") }
    var discoveredIds by remember { mutableStateOf(setOf("sun", "trex")) }
    var activeItem by remember { mutableStateOf(DISCOVERY_ITEMS[0]) }
    var quizIndex by remember { mutableIntStateOf(0) }
    var quizScore by remember { mutableIntStateOf(0) }
    var quizMessage by remember { mutableStateOf<String?>(null) }
    var showCelebration by remember { mutableStateOf(false) }

    val filtered = DISCOVERY_ITEMS.filter { worldFilter == "all" || it.world == worldFilter }
    val quizTarget = DISCOVERY_ITEMS[quizIndex % DISCOVERY_ITEMS.size]
    val quizOptions = remember(quizIndex) {
        val others = DISCOVERY_ITEMS.filter { it.id != quizTarget.id }.shuffled().take(3)
        (others + quizTarget).shuffled()
    }

    Box(modifier = Modifier.fillMaxSize().background(Color(0xFFF0FDFB))) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (showTopBar) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = {
                            soundManager.playPop()
                            onBack()
                        },
                        modifier = Modifier.size(40.dp).background(Color.White, CircleShape)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFF0F766E))
                    }
                    Text("Space & Dino Explorer", fontWeight = FontWeight.Black, fontSize = 18.sp, color = Color(0xFF0F766E))
                    Spacer(modifier = Modifier.size(40.dp))
                }
            }

            // Hero Header Card
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFF5EEAD4)),
                shadowElevation = 2.dp
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.linearGradient(listOf(Color(0xFF06B6D4), Color(0xFF10B981)))),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("🦕", fontSize = 26.sp)
                        }
                        Column {
                            Text("Space & Dino Explorer", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF29354A))
                            Text("Discover planets, rockets & friendly dinosaurs!", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF64748B))
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFCCFBF1),
                        border = BorderStroke(1.dp, Color(0xFF14B8A6))
                    ) {
                        Text(
                            text = "${discoveredIds.size}/${DISCOVERY_ITEMS.size}",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color(0xFF0F766E),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            // Explore vs Quiz Switcher
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                listOf("explore" to "🔭 Explore Cards", "quiz" to "⭐ Star Quiz").forEach { (id, label) ->
                    val sel = mode == id
                    Surface(
                        onClick = {
                            soundManager.playPop()
                            mode = id
                            quizMessage = null
                        },
                        shape = RoundedCornerShape(18.dp),
                        color = if (sel) Color(0xFF0D9488) else Color.White,
                        border = BorderStroke(2.dp, if (sel) Color(0xFF115E59) else Color(0xFF99F6E4)),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = label,
                            textAlign = TextAlign.Center,
                            fontWeight = FontWeight.Black,
                            fontSize = 13.sp,
                            color = if (sel) Color.White else Color(0xFF115E59),
                            modifier = Modifier.padding(vertical = 10.dp)
                        )
                    }
                }
            }

            if (mode == "explore") {
                // World Filter Pills
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("all" to "✨ All", "space" to "🚀 Space", "dino" to "🦖 Dinos").forEach { (id, label) ->
                        val isSel = worldFilter == id
                        Surface(
                            onClick = {
                                soundManager.playPop()
                                worldFilter = id
                            },
                            shape = RoundedCornerShape(14.dp),
                            color = if (isSel) Color(0xFF0284C7) else Color.White,
                            border = BorderStroke(1.5.dp, if (isSel) Color(0xFF0369A1) else Color(0xFFBAE6FD)),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(
                                text = label,
                                textAlign = TextAlign.Center,
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = if (isSel) Color.White else Color(0xFF0369A1),
                                modifier = Modifier.padding(vertical = 7.dp)
                            )
                        }
                    }
                }

                // Active Discovery Spotlight Card
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = activeItem.accentBg,
                    border = BorderStroke(2.dp, activeItem.accentBorder)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(66.dp)
                                .clip(RoundedCornerShape(20.dp))
                                .background(Color.White),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(activeItem.emoji, fontSize = 38.sp)
                        }
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(activeItem.title, fontWeight = FontWeight.Black, fontSize = 16.sp, color = Color(0xFF1E293B))
                            Text(activeItem.funFact, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF334155))
                        }
                        IconButton(
                            onClick = {
                                soundManager.playPop()
                                voice.speak("${activeItem.title}. ${activeItem.funFact}")
                            },
                            modifier = Modifier.size(40.dp).background(Color.White, CircleShape)
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = "Listen", tint = Color(0xFF0F766E))
                        }
                    }
                }

                // Grid of Discovery Cards (2 columns)
                filtered.chunked(2).forEach { pair ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        pair.forEach { item ->
                            val isActive = item.id == activeItem.id
                            val isDiscovered = discoveredIds.contains(item.id)
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = if (isActive) item.accentBg else Color.White,
                                border = BorderStroke(2.dp, if (isActive) item.accentBorder else Color(0xFFE2E8F0)),
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable {
                                        soundManager.playChime()
                                        activeItem = item
                                        voice.speak("${item.title}. ${item.funFact}")
                                        if (!isDiscovered) {
                                            discoveredIds = discoveredIds + item.id
                                            onReward(5)
                                        }
                                    }
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(item.emoji, fontSize = 36.sp)
                                    Text(item.title, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF1E293B), textAlign = TextAlign.Center)
                                    Text(
                                        text = if (isDiscovered) "✓ Discovered" else "Tap (+5 ⭐)",
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isDiscovered) Color(0xFF059669) else Color(0xFF0284C7)
                                    )
                                }
                            }
                        }
                        if (pair.size == 1) {
                            Spacer(modifier = Modifier.weight(1f))
                        }
                    }
                }
            } else {
                // Star Quiz Mode
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFF5EEAD4))
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text("Find This Discovery!", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF0F766E))
                        Text(quizTarget.title, fontWeight = FontWeight.Black, fontSize = 22.sp, color = Color(0xFF1E293B))
                        Text(quizTarget.funFact, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF64748B), textAlign = TextAlign.Center)

                        quizOptions.chunked(2).forEach { pair ->
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                pair.forEach { option ->
                                    Surface(
                                        onClick = {
                                            if (option.id == quizTarget.id) {
                                                soundManager.playMissionCompleteCheer()
                                                quizScore += 1
                                                quizMessage = "Awesome! That is ${option.title}! (+15 ⭐)"
                                                onReward(15)
                                                voice.speakMissionCheer(option.title, 15)
                                                showCelebration = true
                                                quizIndex += 1
                                            } else {
                                                soundManager.playBoing()
                                                quizMessage = "Oops! Try tapping ${quizTarget.title}!"
                                            }
                                        },
                                        shape = RoundedCornerShape(20.dp),
                                        color = option.accentBg,
                                        border = BorderStroke(2.dp, option.accentBorder),
                                        modifier = Modifier.weight(1f).height(96.dp)
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxSize(),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Center
                                        ) {
                                            Text(option.emoji, fontSize = 36.sp)
                                            Text(option.title, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                        }
                                    }
                                }
                            }
                        }

                        quizMessage?.let { msg ->
                            Text(msg, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF047857), textAlign = TextAlign.Center)
                        }
                    }
                }
            }

            AdMobBannerView()
        }

        CelebrationOverlay(
            isVisible = showCelebration,
            title = "Explorer Star Won! 🚀",
            subtitle = "Pop the floating stars around your trophy!",
            earnedStars = 15,
            onBonusStarPopped = { onReward(1) },
            onDismiss = { showCelebration = false }
        )
    }
}
