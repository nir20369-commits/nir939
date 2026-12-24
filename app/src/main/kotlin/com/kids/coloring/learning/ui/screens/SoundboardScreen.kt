package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private data class SoundPadDef(
    val id: String,
    val category: String, // "animals", "cartoon", "instruments"
    val name: String,
    val emoji: String,
    val callout: String,
    val gradient: List<Color>,
    val playSound: (SoundManager) -> Unit
)

private val SOUNDBOARD_PADS = listOf(
    // Animals
    SoundPadDef("lion", "animals", "Lion", "🦁", "Roar! Lion!", listOf(Color(0xFFFBBF24), Color(0xFFF97316))) { it.playAnimalSynth("lion") },
    SoundPadDef("dog", "animals", "Puppy", "🐶", "Woof woof! Puppy!", listOf(Color(0xFF38BDF8), Color(0xFF2563EB))) { it.playAnimalSynth("dog") },
    SoundPadDef("cat", "animals", "Kitten", "🐱", "Meow! Kitten!", listOf(Color(0xFFF472B6), Color(0xFFE11D48))) { it.playAnimalSynth("cat") },
    SoundPadDef("duck", "animals", "Duck", "🦆", "Quack quack! Duck!", listOf(Color(0xFFFACC15), Color(0xFFD97706))) { it.playAnimalSynth("duck") },
    SoundPadDef("cow", "animals", "Cow", "🐮", "Moo! Happy cow!", listOf(Color(0xFF34D399), Color(0xFF0D9488))) { it.playAnimalSynth("cow") },
    SoundPadDef("frog", "animals", "Frog", "🐸", "Ribbit ribbit! Frog!", listOf(Color(0xFFA3E635), Color(0xFF16A34A))) { it.playAnimalSynth("frog") },
    SoundPadDef("elephant", "animals", "Elephant", "🐘", "Toot toot! Elephant!", listOf(Color(0xFF818CF8), Color(0xFF7C3AED))) { it.playAnimalSynth("elephant") },
    SoundPadDef("bird", "animals", "Bird", "🐦", "Tweet tweet! Little bird!", listOf(Color(0xFF22D3EE), Color(0xFF0284C7))) { it.playAnimalSynth("bird") },

    // Cartoon SFX
    SoundPadDef("boing", "cartoon", "Boing!", "🦘", "Boing!", listOf(Color(0xFFE879F9), Color(0xFFDB2777))) { it.playBoing() },
    SoundPadDef("pop", "cartoon", "Balloon Pop", "🎈", "Pop!", listOf(Color(0xFFFB7185), Color(0xFFDC2626))) { it.playPop() },
    SoundPadDef("sparkle", "cartoon", "Magic Wand", "🪄", "Sparkle magic!", listOf(Color(0xFFA78BFA), Color(0xFF6D28D9))) { it.playSparkle() },
    SoundPadDef("whistle", "cartoon", "Slide Whistle", "🥳", "Wheee!", listOf(Color(0xFFFBBF24), Color(0xFFEAB308))) { it.playWhistle() },
    SoundPadDef("laser", "cartoon", "Space Zap", "🛸", "Pew pew!", listOf(Color(0xFF22D3EE), Color(0xFF1D4ED8))) { it.playCartoonLaser() },
    SoundPadDef("cheer", "cartoon", "Big Cheer", "🎉", "Hooray!", listOf(Color(0xFF34D399), Color(0xFF15803D))) { it.playMissionCompleteCheer() },

    // Instruments
    SoundPadDef("piano", "instruments", "Piano", "🎹", "Sweet piano!", listOf(Color(0xFFA78BFA), Color(0xFF4F46E5))) { it.playMusicalNote(523.25, "triangle") },
    SoundPadDef("drum", "instruments", "Drum Beat", "🥁", "Boom boom drum!", listOf(Color(0xFFFB923C), Color(0xFFDC2626))) { it.playDrum() },
    SoundPadDef("guitar", "instruments", "Guitar", "🎸", "Strum the guitar!", listOf(Color(0xFFFBBF24), Color(0xFFEA580C))) { it.playGuitar() },
    SoundPadDef("bell", "instruments", "Magic Bell", "🔔", "Ding dong bell!", listOf(Color(0xFFFACC15), Color(0xFFD97706))) { it.playBell() },
    SoundPadDef("xylophone", "instruments", "Xylophone", "🌈", "Rainbow xylophone!", listOf(Color(0xFF2DD4BF), Color(0xFF059669))) { it.playXylophone() },
    SoundPadDef("trumpet", "instruments", "Trumpet", "🎺", "Ta daa trumpet!", listOf(Color(0xFFF472B6), Color(0xFFE11D48))) { it.playTrumpet() }
)

@Composable
fun SoundboardScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var activeCategory by remember { mutableStateOf("animals") }
    var activePadId by remember { mutableStateOf<String?>(null) }
    var tapCount by remember { mutableIntStateOf(0) }
    var voiceCallouts by remember { mutableStateOf(true) }

    val visiblePads = remember(activeCategory) {
        SOUNDBOARD_PADS.filter { it.category == activeCategory }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFFFFF9F0), Color(0xFFF0F9FF), Color(0xFFEEF2FF))
                )
            )
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Header Info + Voice Callout Switch
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(2.dp, Color(0xFFBAE6FD)),
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Brush.linearGradient(listOf(Color(0xFF38BDF8), Color(0xFF6366F1)))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🔊", fontSize = 22.sp)
                    }
                    Column {
                        Text("Toddler Soundboard", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF1E293B))
                        Text(
                            text = "$tapCount sounds played • ${8 - (tapCount % 8)} to +3 ⭐",
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp,
                            color = Color(0xFF64748B)
                        )
                    }
                }

                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (voiceCallouts) Color(0xFFD1FAE5) else Color(0xFFF1F5F9),
                    border = BorderStroke(1.5.dp, if (voiceCallouts) Color(0xFF6EE7B7) else Color(0xFFCBD5E1)),
                    modifier = Modifier.clickable {
                        soundManager.playPop()
                        voiceCallouts = !voiceCallouts
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            Icons.Default.VolumeUp,
                            contentDescription = null,
                            tint = if (voiceCallouts) Color(0xFF065F46) else Color(0xFF64748B),
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = if (voiceCallouts) "Voice ON" else "SFX Only",
                            fontWeight = FontWeight.Black,
                            fontSize = 11.sp,
                            color = if (voiceCallouts) Color(0xFF065F46) else Color(0xFF475569)
                        )
                    }
                }
            }
        }

        // 3 Category Pills
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                "animals" to "🐾 Animals",
                "cartoon" to "🤪 Cartoon",
                "instruments" to "🎼 Music"
            ).forEach { (id, label) ->
                val isSelected = activeCategory == id
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = if (isSelected) Color(0xFF4F46E5) else Color.White,
                    border = BorderStroke(1.5.dp, if (isSelected) Color(0xFF4338CA) else Color(0xFFE2E8F0)),
                    shadowElevation = if (isSelected) 3.dp else 1.dp,
                    modifier = Modifier
                        .weight(1f)
                        .clickable {
                            soundManager.playPop()
                            activeCategory = id
                        }
                ) {
                    Box(
                        modifier = Modifier.padding(vertical = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = label,
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = if (isSelected) Color.White else Color(0xFF334155)
                        )
                    }
                }
            }
        }

        // Tactile Sound Pads Grid
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(visiblePads, key = { it.id }) { pad ->
                val isPlaying = activePadId == pad.id
                val scale by animateFloatAsState(
                    targetValue = if (isPlaying) 1.07f else 1f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMedium
                    ),
                    label = "padScale"
                )
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(108.dp)
                        .scale(scale)
                        .shadow(4.dp, RoundedCornerShape(24.dp))
                        .clip(RoundedCornerShape(24.dp))
                        .background(Brush.linearGradient(pad.gradient))
                        .border(
                            width = if (isPlaying) 3.dp else 1.5.dp,
                            color = if (isPlaying) Color(0xFFFEF08A) else Color.White.copy(alpha = 0.7f),
                            shape = RoundedCornerShape(24.dp)
                        )
                        .clickable {
                            activePadId = pad.id
                            pad.playSound(soundManager)
                            if (voiceCallouts) {
                                voiceOver.speak(pad.callout)
                            }
                            val next = tapCount + 1
                            tapCount = next
                            if (next % 8 == 0) {
                                soundManager.playFanfare()
                                onReward(3)
                                voiceOver.speak("Awesome sound explorer! Plus 3 golden stars!")
                            }
                            scope.launch {
                                delay(320)
                                if (activePadId == pad.id) activePadId = null
                            }
                        }
                        .padding(10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(pad.emoji, fontSize = 36.sp)
                        Text(
                            text = pad.name,
                            fontWeight = FontWeight.Black,
                            fontSize = 14.sp,
                            color = Color.White
                        )
                    }
                    if (isPlaying) {
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = Color.White.copy(alpha = 0.9f),
                            modifier = Modifier.align(Alignment.TopEnd)
                        ) {
                            Text(
                                text = "🎵",
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
            }
        }

        // Surprise Mix Button
        Button(
            onClick = {
                val picks = visiblePads.shuffled().take(3)
                scope.launch {
                    picks.forEach { p ->
                        activePadId = p.id
                        p.playSound(soundManager)
                        delay(380)
                    }
                    activePadId = null
                }
                tapCount += 3
                onReward(1)
            },
            shape = RoundedCornerShape(20.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B)),
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
        ) {
            Text("🪄 Surprise Sound Combo! (+1 ⭐)", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color.White)
        }
    }
}
