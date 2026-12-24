package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Refresh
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private data class WordPuzzleDef(
    val word: String,
    val emoji: String,
    val clue: String,
    val phonics: String,
    val tier: String,
    val gradient: List<Color>
)

private val WORD_BANK_LIST = listOf(
    WordPuzzleDef("CAT", "🐱", "Soft furry pet that says meow!", "Cuh - Ah - Tuh", "easy", listOf(Color(0xFFFFE4E6), Color(0xFFFBCFE8))),
    WordPuzzleDef("DOG", "🐶", "Friendly puppy that wags its tail!", "Duh - Aw - Guh", "easy", listOf(Color(0xFFE0F2FE), Color(0xFFBAE6FD))),
    WordPuzzleDef("SUN", "☀️", "Bright warm star shining in the sky!", "Sss - Uh - Nnn", "easy", listOf(Color(0xFFFEF3C7), Color(0xFFFDE68A))),
    WordPuzzleDef("BUS", "🚌", "Big yellow vehicle for school rides!", "Buh - Uh - Sss", "easy", listOf(Color(0xFFFEF9C3), Color(0xFFFED7AA))),
    WordPuzzleDef("HAT", "👒", "You wear this on top of your head!", "Huh - Ah - Tuh", "easy", listOf(Color(0xFFD1FAE5), Color(0xFFA7F3D0))),
    WordPuzzleDef("FOX", "🦊", "Clever orange forest animal!", "Fff - Aw - Ks", "easy", listOf(Color(0xFFFFEDD5), Color(0xFFFDE68A))),
    WordPuzzleDef("BEE", "🐝", "Buzzy insect that makes sweet honey!", "Buh - Eee", "easy", listOf(Color(0xFFECFCCB), Color(0xFFFEF08A))),
    WordPuzzleDef("CAR", "🚗", "Four-wheel ride that goes zoom!", "Kuh - Ar", "easy", listOf(Color(0xFFCFFAFE), Color(0xFFBAE6FD))),
    WordPuzzleDef("STAR", "⭐", "Twinkles high up in the night sky!", "Sss - Tuh - Ar", "explorer", listOf(Color(0xFFFEF3C7), Color(0xFFFDE047))),
    WordPuzzleDef("FROG", "🐸", "Green pond jumper that says ribbit!", "Fff - Rrr - Aw - Guh", "explorer", listOf(Color(0xFFD1FAE5), Color(0xFFD9F99D))),
    WordPuzzleDef("FISH", "🐠", "Swims happily in the blue ocean!", "Fff - Ih - Shh", "explorer", listOf(Color(0xFFCFFAFE), Color(0xFFBFDBFE))),
    WordPuzzleDef("CAKE", "🎂", "Sweet birthday treat with candles!", "Kuh - Ay - Kuh", "explorer", listOf(Color(0xFFFCE7F3), Color(0xFFF5D0FE))),
    WordPuzzleDef("MOON", "🌙", "Glows softly at night with stars!", "Mmm - Ooo - Nnn", "explorer", listOf(Color(0xFFE0E7FF), Color(0xFFDDD6FE))),
    WordPuzzleDef("LION", "🦁", "Brave savanna king with a big roar!", "Lll - Eye - On", "explorer", listOf(Color(0xFFFFEDD5), Color(0xFFFEF08A))),
    WordPuzzleDef("DUCK", "🦆", "Swims in the pond and says quack!", "Duh - Uh - Kuh", "explorer", listOf(Color(0xFFCCFBF1), Color(0xFFA7F3D0))),
    WordPuzzleDef("TREE", "🌳", "Tall green plant with leaves!", "Tuh - Rrr - Eee", "explorer", listOf(Color(0xFFDCFCE7), Color(0xFFA7F3D0)))
)

private data class LetterTileState(
    val id: String,
    val letter: Char,
    val used: Boolean = false
)

@Composable
fun WordBuilderScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var tier by remember { mutableStateOf("easy") }
    var index by remember { mutableIntStateOf(0) }
    var score by remember { mutableIntStateOf(0) }
    var streak by remember { mutableIntStateOf(0) }
    var feedback by remember { mutableStateOf("Tap letters in order to spell the word!") }
    var won by remember { mutableStateOf(false) }

    val pool = remember(tier) { WORD_BANK_LIST.filter { it.tier == tier } }
    val currentWord = pool[index % pool.size]

    var tray by remember { mutableStateOf(listOf<LetterTileState>()) }
    var slots by remember { mutableStateOf(listOf<LetterTileState?>()) }

    fun loadRound(entry: WordPuzzleDef, speakPrompt: Boolean = true) {
        val letters = entry.word.toList()
        val alphabet = ('A'..'Z').filter { it !in letters }.shuffled().take(2)
        val combined = (letters + alphabet).shuffled()
        tray = combined.mapIndexed { i, ch -> LetterTileState("${entry.word}_$i", ch, false) }
        slots = List(letters.size) { null }
        won = false
        feedback = "Spell \"${entry.word}\"!"
        if (speakPrompt) {
            voiceOver.speak("Can you spell ${entry.word}? ${entry.clue}")
        }
    }

    LaunchedEffect(tier, index) {
        loadRound(currentWord, true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFFF7ED), Color(0xFFFFFBEB))))
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Header Card
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(2.dp, Color(0xFFFED7AA)),
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Brush.linearGradient(listOf(Color(0xFFF97316), Color(0xFFF59E0B)))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("📖", fontSize = 22.sp)
                    }
                    Column {
                        Text("Word Builder", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF7C2D12))
                        Text("Words Spelled: $score", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = Color(0xFF9A3412))
                    }
                }
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color(0xFFFEF3C7),
                    border = BorderStroke(1.5.dp, Color(0xFFFBBF24))
                ) {
                    Text(
                        text = "🔥 $streak",
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF92400E),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }
        }

        // Difficulty Tabs
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf("easy" to "🐣 3-Letter Words", "explorer" to "🚀 Explorer Words").forEach { (id, label) ->
                val isSel = tier == id
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (isSel) Color(0xFFEA580C) else Color.White,
                    border = BorderStroke(1.5.dp, if (isSel) Color(0xFFC2410C) else Color(0xFFFED7AA)),
                    modifier = Modifier.weight(1f).clickable {
                        soundManager.playPop()
                        tier = id
                        index = 0
                    }
                ) {
                    Text(
                        text = label,
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = if (isSel) Color.White else Color(0xFF7C2D12),
                        modifier = Modifier.padding(vertical = 10.dp)
                    )
                }
            }
        }

        // Main Word Card
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            border = BorderStroke(2.5.dp, Color(0xFFFED7AA)),
            shadowElevation = 4.dp,
            modifier = Modifier.fillMaxWidth().weight(1f)
        ) {
            Column(
                modifier = Modifier.fillMaxSize().padding(14.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                // Visual Illustration Banner
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(22.dp))
                        .background(Brush.linearGradient(currentWord.gradient))
                        .clickable {
                            soundManager.playPop()
                            voiceOver.speak("${currentWord.word}. ${currentWord.clue}")
                        }
                        .padding(14.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(currentWord.emoji, fontSize = 58.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = currentWord.clue,
                            fontWeight = FontWeight.Black,
                            fontSize = 13.sp,
                            color = Color(0xFF1E293B),
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = "🔊 Phonics: ${currentWord.phonics}",
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp,
                            color = Color(0xFF475569)
                        )
                    }
                }

                // Target Letter Slots
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    slots.forEachIndexed { idx, placed ->
                        val scale by animateFloatAsState(
                            targetValue = if (won) 1.08f else 1f,
                            animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                            label = "slotBounce"
                        )
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = when {
                                won -> Color(0xFF10B981)
                                placed != null -> Color(0xFFFBBF24)
                                else -> Color(0xFFFFF7ED)
                            },
                            border = BorderStroke(
                                2.dp,
                                when {
                                    won -> Color(0xFF047857)
                                    placed != null -> Color(0xFFD97706)
                                    else -> Color(0xFFFB923C)
                                }
                            ),
                            modifier = Modifier
                                .size(54.dp)
                                .scale(scale)
                                .clickable {
                                    if (!won && placed != null) {
                                        soundManager.playTap()
                                        val next = slots.toMutableList()
                                        next[idx] = null
                                        slots = next
                                        tray = tray.map { if (it.id == placed.id) it.copy(used = false) else it }
                                    }
                                }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = placed?.letter?.toString() ?: "_",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 24.sp,
                                    color = if (won) Color.White else if (placed != null) Color(0xFF78350F) else Color(0xFFFB923C)
                                )
                            }
                        }
                    }
                }

                // Feedback Pill
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (won) Color(0xFFD1FAE5) else Color(0xFFFEF3C7),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = feedback,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = if (won) Color(0xFF065F46) else Color(0xFF92400E),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                    )
                }

                // Letter Tiles Tray
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)
                ) {
                    tray.forEach { tile ->
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = if (tile.used) Color(0xFFF1F5F9) else Color(0xFFE0F2FE),
                            border = BorderStroke(2.dp, if (tile.used) Color(0xFFE2E8F0) else Color(0xFF0284C7)),
                            shadowElevation = if (tile.used) 0.dp else 3.dp,
                            modifier = Modifier
                                .size(48.dp)
                                .clickable(enabled = !tile.used && !won) {
                                    val nextIdx = slots.indexOfFirst { it == null }
                                    if (nextIdx == -1) return@clickable
                                    soundManager.playPop()
                                    voiceOver.speak(tile.letter.lowercaseChar().toString())
                                    val nextSlots = slots.toMutableList()
                                    nextSlots[nextIdx] = tile
                                    slots = nextSlots
                                    tray = tray.map { if (it.id == tile.id) it.copy(used = true) else it }

                                    if (nextSlots.all { it != null }) {
                                        val spelled = nextSlots.map { it!!.letter }.joinToString("")
                                        if (spelled == currentWord.word) {
                                            won = true
                                            score++
                                            val ns = streak + 1
                                            streak = ns
                                            val bonus = ns % 3 == 0
                                            val reward = if (bonus) 5 else 3
                                            soundManager.playFanfare()
                                            onReward(reward)
                                            feedback = "Awesome! ${currentWord.word}! +$reward ⭐"
                                            voiceOver.speak("Hooray! ${currentWord.word}! Plus $reward stars!")
                                            scope.launch {
                                                delay(1500)
                                                index = (index + 1) % pool.size
                                            }
                                        } else {
                                            streak = 0
                                            soundManager.playBoing()
                                            feedback = "Oops, that's $spelled! Tap Reset or tap a letter!"
                                            voiceOver.speak("Almost! Try spelling ${currentWord.word}!")
                                        }
                                    }
                                }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = tile.letter.toString(),
                                    fontWeight = FontWeight.Black,
                                    fontSize = 20.sp,
                                    color = if (tile.used) Color(0xFFCBD5E1) else Color(0xFF0C4A6E)
                                )
                            }
                        }
                    }
                }

                // Bottom Action Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = {
                            soundManager.playPop()
                            voiceOver.speak("${currentWord.word}. ${currentWord.phonics}")
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7)),
                        modifier = Modifier.weight(1f).height(44.dp),
                        contentPadding = PaddingValues(horizontal = 6.dp)
                    ) {
                        Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Hear", fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                    Button(
                        onClick = {
                            if (won) return@Button
                            val nextIdx = slots.indexOfFirst { it == null }
                            if (nextIdx >= 0) {
                                val needed = currentWord.word[nextIdx]
                                val match = tray.firstOrNull { !it.used && it.letter == needed }
                                if (match != null) {
                                    soundManager.playChime()
                                    val nextSlots = slots.toMutableList()
                                    nextSlots[nextIdx] = match
                                    slots = nextSlots
                                    tray = tray.map { if (it.id == match.id) it.copy(used = true) else it }
                                    feedback = "Hint: Letter ${nextIdx + 1} is $needed!"
                                    voiceOver.speak("$needed is for ${currentWord.word}")
                                    if (nextSlots.all { it != null } && nextSlots.map { it!!.letter }.joinToString("") == currentWord.word) {
                                        won = true
                                        score++
                                        soundManager.playFanfare()
                                        onReward(2)
                                        scope.launch {
                                            delay(1400)
                                            index = (index + 1) % pool.size
                                        }
                                    }
                                }
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B)),
                        modifier = Modifier.weight(1f).height(44.dp),
                        contentPadding = PaddingValues(horizontal = 6.dp)
                    ) {
                        Icon(Icons.Default.Lightbulb, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Hint", fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                    Button(
                        onClick = {
                            soundManager.playTap()
                            loadRound(currentWord, false)
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF64748B)),
                        modifier = Modifier.weight(1f).height(44.dp),
                        contentPadding = PaddingValues(horizontal = 6.dp)
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Reset", fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                }
            }
        }
    }
}
