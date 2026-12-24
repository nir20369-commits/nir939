package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.animateFloatAsState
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
import androidx.compose.material.icons.filled.MusicNote
import androidx.compose.material.icons.filled.Star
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.AdMobBannerView
import com.kids.coloring.learning.ui.components.CelebrationOverlay
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

data class PianoKeySpec(
    val note: String,
    val label: String,
    val freq: Double,
    val color: Color,
    val darkColor: Color,
    val animal: String
)

data class SongSpec(
    val id: String,
    val title: String,
    val emoji: String,
    val sequence: List<String>
)

private val PIANO_KEYS = listOf(
    PianoKeySpec("C4", "Do", 261.63, Color(0xFFF43F5E), Color(0xFFBE123C), "🐶"),
    PianoKeySpec("D4", "Re", 293.66, Color(0xFFFB923C), Color(0xFFC2410C), "🐱"),
    PianoKeySpec("E4", "Mi", 329.63, Color(0xFFFACC15), Color(0xFFCA8A04), "🐥"),
    PianoKeySpec("F4", "Fa", 349.23, Color(0xFF34D399), Color(0xFF047857), "🐸"),
    PianoKeySpec("G4", "Sol", 392.00, Color(0xFF38BDF8), Color(0xFF0369A1), "🐮"),
    PianoKeySpec("A4", "La", 440.00, Color(0xFF818CF8), Color(0xFF4338CA), "🐷"),
    PianoKeySpec("B4", "Ti", 493.88, Color(0xFFC084FC), Color(0xFF7E22CE), "🦁"),
    PianoKeySpec("C5", "Do+", 523.25, Color(0xFFF472B6), Color(0xFFBE185D), "🐵")
)

private val GUIDED_SONGS = listOf(
    SongSpec("twinkle", "Twinkle Star", "⭐", listOf("C4", "C4", "G4", "G4", "A4", "A4", "G4")),
    SongSpec("lamb", "Little Lamb", "🐑", listOf("E4", "D4", "C4", "D4", "E4", "E4", "E4")),
    SongSpec("happy", "Happy Song", "🎉", listOf("C4", "E4", "G4", "C5", "G4", "E4", "C4")),
    SongSpec("scale", "Rainbow Scale", "🌈", listOf("C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"))
)

@Composable
fun MusicPianoScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voice = remember { VoiceOverManager.getInstance(context) }

    var instrument by remember { mutableStateOf("piano") } // "piano" | "xylophone"
    var activeSong by remember { mutableStateOf(GUIDED_SONGS[0]) }
    var songStep by remember { mutableIntStateOf(0) }
    var notesPlayed by remember { mutableIntStateOf(0) }
    var pressedNote by remember { mutableStateOf<String?>(null) }
    var showCelebration by remember { mutableStateOf(false) }
    var isPlayingDemo by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    val expectedNote = activeSong.sequence.getOrNull(songStep)

    Box(modifier = Modifier.fillMaxSize().background(Color(0xFFFDF4FF))) {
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
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFF701A75))
                    }
                    Text("Animal Piano Band", fontWeight = FontWeight.Black, fontSize = 18.sp, color = Color(0xFF701A75))
                    Spacer(modifier = Modifier.size(40.dp))
                }
            }

            // Hero Header Card
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFF0ABFC)),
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
                                .background(Brush.linearGradient(listOf(Color(0xFFEC4899), Color(0xFFA855F7)))),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("🎹", fontSize = 26.sp)
                        }
                        Column {
                            Text("Animal Piano & Music Band", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF29354A))
                            Text("Tap glowing notes or play the Animal Orchestra!", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF64748B))
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFEF3C7),
                        border = BorderStroke(1.5.dp, Color(0xFFF59E0B))
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.MusicNote, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("$notesPlayed", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF92400E))
                        }
                    }
                }
            }

            // Instrument Mode Toggle
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                listOf("piano" to "🎹 Kids Piano", "xylophone" to "🎶 Xylophone").forEach { (id, label) ->
                    val selected = instrument == id
                    Surface(
                        onClick = {
                            soundManager.playPop()
                            instrument = id
                        },
                        shape = RoundedCornerShape(18.dp),
                        color = if (selected) Color(0xFFA855F7) else Color.White,
                        border = BorderStroke(2.dp, if (selected) Color(0xFF7E22CE) else Color(0xFFE9D5FF)),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = label,
                            textAlign = TextAlign.Center,
                            fontWeight = FontWeight.Black,
                            fontSize = 13.sp,
                            color = if (selected) Color.White else Color(0xFF581C87),
                            modifier = Modifier.padding(vertical = 10.dp)
                        )
                    }
                }
            }

            // Guided Song Bar
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFE9D5FF))
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Play-Along Songs (+15 ⭐)", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF581C87))
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Surface(
                                onClick = {
                                    if (!isPlayingDemo) {
                                        isPlayingDemo = true
                                        val songToPlay = activeSong
                                        coroutineScope.launch {
                                            for (noteName in songToPlay.sequence) {
                                                val keySpec = PIANO_KEYS.firstOrNull { it.note == noteName }
                                                if (keySpec != null) {
                                                    pressedNote = keySpec.note
                                                    soundManager.playMusicalNote(
                                                        freq = keySpec.freq,
                                                        waveType = if (instrument == "piano") "triangle" else "sine"
                                                    )
                                                }
                                                delay(380L)
                                                pressedNote = null
                                                delay(100L)
                                            }
                                            isPlayingDemo = false
                                        }
                                    }
                                },
                                shape = RoundedCornerShape(10.dp),
                                color = if (isPlayingDemo) Color(0xFF9333EA) else Color(0xFFF3E8FF),
                                border = BorderStroke(1.dp, Color(0xFFD8B4FE))
                            ) {
                                Text(
                                    text = if (isPlayingDemo) "Playing..." else "🔊 Listen Demo",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 10.sp,
                                    color = if (isPlayingDemo) Color.White else Color(0xFF6B21A8),
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                            Text("Note ${songStep + 1} / ${activeSong.sequence.size}", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = Color(0xFF9333EA))
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        GUIDED_SONGS.forEach { song ->
                            val isSel = song.id == activeSong.id
                            Surface(
                                onClick = {
                                    soundManager.playPop()
                                    activeSong = song
                                    songStep = 0
                                },
                                shape = RoundedCornerShape(14.dp),
                                color = if (isSel) Color(0xFFEC4899) else Color(0xFFFAF5FF),
                                border = BorderStroke(1.dp, if (isSel) Color(0xFFBE185D) else Color(0xFFE9D5FF)),
                                modifier = Modifier.weight(1f)
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp)) {
                                    Text(song.emoji, fontSize = 18.sp)
                                    Text(song.title, fontSize = 9.sp, fontWeight = FontWeight.Black, color = if (isSel) Color.White else Color(0xFF581C87), maxLines = 1)
                                }
                            }
                        }
                    }

                    // Note dots indicator
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                        activeSong.sequence.forEachIndexed { idx, note ->
                            val done = idx < songStep
                            val current = idx == songStep
                            Box(
                                modifier = Modifier
                                    .padding(horizontal = 3.dp)
                                    .size(if (current) 30.dp else 24.dp)
                                    .clip(CircleShape)
                                    .background(
                                        when {
                                            done -> Color(0xFF10B981)
                                            current -> Color(0xFFF59E0B)
                                            else -> Color(0xFFF1F5F9)
                                        }
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = note.replace("4", "").replace("5", ""),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (done || current) Color.White else Color(0xFF64748B)
                                )
                            }
                        }
                    }
                }
            }

            // 8 Rainbow Piano / Xylophone Keys (2 rows of 4 for ergonomic thumb play)
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFF0ABFC))
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    PIANO_KEYS.chunked(4).forEach { rowKeys ->
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            rowKeys.forEach { key ->
                                val isTarget = key.note == expectedNote
                                val isPressed = key.note == pressedNote
                                val scale by animateFloatAsState(targetValue = if (isPressed) 0.93f else 1f, label = "key_scale")

                                Surface(
                                    onClick = {
                                        pressedNote = key.note
                                        soundManager.playMusicalNote(
                                            freq = key.freq,
                                            waveType = if (instrument == "piano") "triangle" else "sine"
                                        )
                                        notesPlayed += 1

                                        if (key.note == expectedNote) {
                                            if (songStep + 1 >= activeSong.sequence.size) {
                                                soundManager.playMissionCompleteCheer()
                                                voice.speakMissionCheer(activeSong.title, 15)
                                                onReward(15)
                                                songStep = 0
                                                showCelebration = true
                                            } else {
                                                songStep += 1
                                            }
                                        }
                                    },
                                    shape = RoundedCornerShape(18.dp),
                                    color = key.color,
                                    border = BorderStroke(if (isTarget) 3.dp else 1.5.dp, if (isTarget) Color(0xFFFEF08A) else key.darkColor),
                                    shadowElevation = if (isTarget) 6.dp else 2.dp,
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(106.dp)
                                        .scale(scale)
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxSize().padding(6.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(
                                            text = if (isTarget) "⭐ NEXT" else key.note,
                                            fontSize = 9.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color.White
                                        )
                                        Text(key.animal, fontSize = 28.sp)
                                        Text(
                                            text = key.label,
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color.White
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Animal Orchestra Sound Buttons
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFBFDBFE))
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Animal Orchestra Sounds", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF1E3A8A))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(
                            Triple("cat", "🐱", "Meow"),
                            Triple("dog", "🐶", "Woof"),
                            Triple("duck", "🦆", "Quack"),
                            Triple("bird", "🐦", "Tweet"),
                            Triple("lion", "🦁", "Roar")
                        ).forEach { (id, emoji, name) ->
                            Surface(
                                onClick = {
                                    soundManager.playAnimalSynth(id)
                                    voice.speak(name)
                                    notesPlayed += 1
                                },
                                shape = RoundedCornerShape(16.dp),
                                color = Color(0xFFEFF6FF),
                                border = BorderStroke(1.5.dp, Color(0xFF93C5FD)),
                                modifier = Modifier.weight(1f)
                            ) {
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                ) {
                                    Text(emoji, fontSize = 22.sp)
                                    Text(name, fontSize = 9.sp, fontWeight = FontWeight.Black, color = Color(0xFF1E3A8A))
                                }
                            }
                        }
                    }
                }
            }

            AdMobBannerView()
        }

        CelebrationOverlay(
            isVisible = showCelebration,
            title = "${activeSong.title} Played! 🎶",
            subtitle = "Tap all floating stars to pop extra bonus sparks!",
            earnedStars = 15,
            onBonusStarPopped = { onReward(1) },
            onDismiss = { showCelebration = false }
        )
    }
}
