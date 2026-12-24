package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.filled.VolumeUp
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
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private data class TrainCarItem(
    val display: String,
    val spoken: String,
    val bgColor: Color,
    val borderColor: Color
)

private data class TrainPatternPuzzle(
    val id: String,
    val topic: String,
    val ruleName: String,
    val clue: String,
    val sequence: List<TrainCarItem>,
    val answer: TrainCarItem,
    val choices: List<TrainCarItem>
)

private val CAR_ROSE = Color(0xFFFFE4E6) to Color(0xFFFB7185)
private val CAR_SKY = Color(0xFFE0F2FE) to Color(0xFF38BDF8)
private val CAR_AMBER = Color(0xFFFEF3C7) to Color(0xFFFBBF24)
private val CAR_MINT = Color(0xFFD1FAE5) to Color(0xFF34D399)
private val CAR_VIOLET = Color(0xFFEDE9FE) to Color(0xFFA78BFA)

private fun car(display: String, spoken: String, palette: Pair<Color, Color>) =
    TrainCarItem(display, spoken, palette.first, palette.second)

private val TRAIN_PUZZLES = listOf(
    TrainPatternPuzzle(
        "sh1", "shapes", "AB-AB Color Pattern",
        "Red, Blue, Red, Blue... which color comes next?",
        listOf(car("🔴", "Red circle", CAR_ROSE), car("🔵", "Blue circle", CAR_SKY), car("🔴", "Red circle", CAR_ROSE), car("🔵", "Blue circle", CAR_SKY)),
        car("🔴", "Red circle", CAR_ROSE),
        listOf(car("🔴", "Red circle", CAR_ROSE), car("🟢", "Green circle", CAR_MINT), car("🟡", "Yellow circle", CAR_AMBER))
    ),
    TrainPatternPuzzle(
        "sh2", "shapes", "Star & Moon Repeat",
        "Star, Star, Moon, Moon, Star... what follows?",
        listOf(car("⭐", "Star", CAR_AMBER), car("⭐", "Star", CAR_AMBER), car("🌙", "Moon", CAR_VIOLET), car("🌙", "Moon", CAR_VIOLET), car("⭐", "Star", CAR_AMBER)),
        car("⭐", "Star", CAR_AMBER),
        listOf(car("⭐", "Star", CAR_AMBER), car("☀️", "Sun", CAR_ROSE), car("🌙", "Moon", CAR_VIOLET))
    ),
    TrainPatternPuzzle(
        "sh3", "shapes", "ABC Shape Trio",
        "Triangle, Square, Heart, Triangle, Square...",
        listOf(car("🔺", "Triangle", CAR_ROSE), car("🟦", "Blue square", CAR_SKY), car("💜", "Purple heart", CAR_VIOLET), car("🔺", "Triangle", CAR_ROSE), car("🟦", "Blue square", CAR_SKY)),
        car("💜", "Purple heart", CAR_VIOLET),
        listOf(car("💜", "Purple heart", CAR_VIOLET), car("🟩", "Green square", CAR_MINT), car("🔺", "Triangle", CAR_ROSE))
    ),
    TrainPatternPuzzle(
        "an1", "animals", "Pet Parade",
        "Cat, Dog, Cat, Dog... who hops into the caboose?",
        listOf(car("🐱", "Cat", CAR_ROSE), car("🐶", "Dog", CAR_SKY), car("🐱", "Cat", CAR_ROSE), car("🐶", "Dog", CAR_SKY)),
        car("🐱", "Cat", CAR_ROSE),
        listOf(car("🐱", "Cat", CAR_ROSE), car("🐸", "Frog", CAR_MINT), car("🦁", "Lion", CAR_AMBER))
    ),
    TrainPatternPuzzle(
        "an2", "animals", "Jungle Trio",
        "Lion, Monkey, Elephant, Lion, Monkey... who comes next?",
        listOf(car("🦁", "Lion", CAR_AMBER), car("🐵", "Monkey", CAR_ROSE), car("🐘", "Elephant", CAR_SKY), car("🦁", "Lion", CAR_AMBER), car("🐵", "Monkey", CAR_ROSE)),
        car("🐘", "Elephant", CAR_SKY),
        listOf(car("🐘", "Elephant", CAR_SKY), car("🐧", "Penguin", CAR_VIOLET), car("🦁", "Lion", CAR_AMBER))
    ),
    TrainPatternPuzzle(
        "an3", "animals", "Bug & Butterfly",
        "Bee, Butterfly, Bee, Butterfly... who flies next?",
        listOf(car("🐝", "Bee", CAR_AMBER), car("🦋", "Butterfly", CAR_VIOLET), car("🐝", "Bee", CAR_AMBER), car("🦋", "Butterfly", CAR_VIOLET)),
        car("🐝", "Bee", CAR_AMBER),
        listOf(car("🐝", "Bee", CAR_AMBER), car("🐞", "Ladybug", CAR_ROSE), car("🦋", "Butterfly", CAR_VIOLET))
    ),
    TrainPatternPuzzle(
        "nu1", "numbers", "Count by 1s",
        "1, 2, 3, 4... which number rides in the caboose?",
        listOf(car("1", "1", CAR_ROSE), car("2", "2", CAR_SKY), car("3", "3", CAR_AMBER), car("4", "4", CAR_MINT)),
        car("5", "5", CAR_VIOLET),
        listOf(car("5", "5", CAR_VIOLET), car("7", "7", CAR_SKY), car("9", "9", CAR_ROSE))
    ),
    TrainPatternPuzzle(
        "nu2", "numbers", "Skip Count by 2s",
        "Add 2 each time: 2, 4, 6, 8... what is next?",
        listOf(car("2", "2", CAR_SKY), car("4", "4", CAR_AMBER), car("6", "6", CAR_MINT), car("8", "8", CAR_VIOLET)),
        car("10", "10", CAR_ROSE),
        listOf(car("10", "10", CAR_ROSE), car("9", "9", CAR_AMBER), car("12", "12", CAR_MINT))
    ),
    TrainPatternPuzzle(
        "nu3", "numbers", "ABC Letter Train",
        "Say your ABCs: A, B, C, D... what letter is next?",
        listOf(car("A", "A", CAR_ROSE), car("B", "B", CAR_SKY), car("C", "C", CAR_AMBER), car("D", "D", CAR_MINT)),
        car("E", "E", CAR_VIOLET),
        listOf(car("E", "E", CAR_VIOLET), car("G", "G", CAR_SKY), car("Z", "Z", CAR_ROSE))
    )
)

@Composable
fun PatternTrainScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var topic by remember { mutableStateOf("all") }
    var puzzleIndex by remember { mutableIntStateOf(0) }
    var solvedCount by remember { mutableIntStateOf(0) }
    var streak by remember { mutableIntStateOf(0) }
    var won by remember { mutableStateOf(false) }
    var wrongChoice by remember { mutableStateOf<String?>(null) }
    var showClue by remember { mutableStateOf(false) }

    val pool = remember(topic) {
        if (topic == "all") TRAIN_PUZZLES else TRAIN_PUZZLES.filter { it.topic == topic }
    }
    val currentPuzzle = pool[puzzleIndex % pool.size]
    val shuffledChoices = remember(currentPuzzle) { currentPuzzle.choices.shuffled() }

    LaunchedEffect(topic, puzzleIndex) {
        won = false
        wrongChoice = null
        showClue = false
        val patternSpeech = currentPuzzle.sequence.joinToString(", ") { it.spoken }
        voiceOver.speak("$patternSpeech, what comes next?")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFECFEFF), Color(0xFFE0F2FE))))
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Header Card
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(2.dp, Color(0xFFA5F3FC)),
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
                            .background(Brush.linearGradient(listOf(Color(0xFF06B6D4), Color(0xFF0284C7)))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🚂", fontSize = 22.sp)
                    }
                    Column {
                        Text("Pattern Train", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF164E63))
                        Text("Trains Completed: $solvedCount", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = Color(0xFF0E7490))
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

        // Topic Filter Tabs
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            listOf("all" to "🌟 Mix", "shapes" to "🎨 Shapes", "animals" to "🐾 Pets", "numbers" to "🔢 123").forEach { (id, label) ->
                val isSel = topic == id
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (isSel) Color(0xFF0891B2) else Color.White,
                    border = BorderStroke(1.5.dp, if (isSel) Color(0xFF0E7490) else Color(0xFFA5F3FC)),
                    modifier = Modifier.weight(1f).clickable {
                        soundManager.playPop()
                        topic = id
                        puzzleIndex = 0
                    }
                ) {
                    Text(
                        text = label,
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = if (isSel) Color.White else Color(0xFF164E63),
                        modifier = Modifier.padding(vertical = 9.dp)
                    )
                }
            }
        }

        // Main Train Track Card
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            border = BorderStroke(2.5.dp, Color(0xFFA5F3FC)),
            shadowElevation = 4.dp,
            modifier = Modifier.fillMaxWidth().weight(1f)
        ) {
            Column(
                modifier = Modifier.fillMaxSize().padding(14.dp),
                verticalArrangement = Arrangement.SpaceBetween,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Rule Pill + Hear Button
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFECFEFF),
                        border = BorderStroke(1.dp, Color(0xFF67E8F9))
                    ) {
                        Text(
                            text = "🧩 ${currentPuzzle.ruleName}",
                            fontWeight = FontWeight.Black,
                            fontSize = 11.sp,
                            color = Color(0xFF155E75),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFE0F2FE),
                        border = BorderStroke(1.dp, Color(0xFF7DD3FC)),
                        modifier = Modifier.clickable {
                            soundManager.playPop()
                            val patternSpeech = currentPuzzle.sequence.joinToString(", ") { it.spoken }
                            voiceOver.speak("$patternSpeech, what comes next?")
                        }
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(14.dp), tint = Color(0xFF0369A1))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Hear", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF0369A1))
                        }
                    }
                }

                // Train Track Showcase
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(22.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFFF0F9FF), Color(0xFFECFDF5))))
                        .border(1.5.dp, Color(0xFFBAE6FD), RoundedCornerShape(22.dp))
                        .padding(vertical = 14.dp, horizontal = 8.dp)
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            verticalAlignment = Alignment.Bottom,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            // Engine
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Box(
                                    modifier = Modifier
                                        .size(48.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(Color(0xFFEF4444))
                                        .border(2.dp, Color(0xFF991B1B), RoundedCornerShape(14.dp)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("🚂", fontSize = 24.sp)
                                }
                                Spacer(modifier = Modifier.height(3.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Box(modifier = Modifier.size(9.dp).clip(CircleShape).background(Color(0xFF1E293B)))
                                    Box(modifier = Modifier.size(9.dp).clip(CircleShape).background(Color(0xFF1E293B)))
                                }
                            }

                            currentPuzzle.sequence.forEach { carItem ->
                                Box(modifier = Modifier.padding(bottom = 18.dp).width(6.dp).height(3.dp).background(Color(0xFF475569)))
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(46.dp)
                                            .clip(RoundedCornerShape(14.dp))
                                            .background(carItem.bgColor)
                                            .border(2.dp, carItem.borderColor, RoundedCornerShape(14.dp)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(carItem.display, fontSize = 22.sp, fontWeight = FontWeight.Black)
                                    }
                                    Spacer(modifier = Modifier.height(3.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(Color(0xFF334155)))
                                        Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(Color(0xFF334155)))
                                    }
                                }
                            }

                            // Mystery Caboose
                            Box(modifier = Modifier.padding(bottom = 18.dp).width(6.dp).height(3.dp).background(Color(0xFF475569)))
                            val cabooseScale by animateFloatAsState(
                                targetValue = if (won) 1.12f else 1f,
                                animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                                label = "cabooseScale"
                            )
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Box(
                                    modifier = Modifier
                                        .size(48.dp)
                                        .scale(cabooseScale)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(if (won) Color(0xFF10B981) else Color(0xFFFEF3C7))
                                        .border(2.5.dp, if (won) Color(0xFF047857) else Color(0xFFF59E0B), RoundedCornerShape(14.dp)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = if (won) currentPuzzle.answer.display else "?",
                                        fontSize = 24.sp,
                                        fontWeight = FontWeight.Black,
                                        color = if (won) Color.White else Color(0xFFB45309)
                                    )
                                }
                                Spacer(modifier = Modifier.height(3.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(Color(0xFF334155)))
                                    Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(Color(0xFF334155)))
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Box(modifier = Modifier.fillMaxWidth().height(5.dp).clip(RoundedCornerShape(4.dp)).background(Color(0xFFCBD5E1)))
                    }
                }

                if (showClue) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFEF3C7),
                        border = BorderStroke(1.5.dp, Color(0xFFFBBF24)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "💡 Clue: ${currentPuzzle.clue}",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color(0xFF92400E),
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                        )
                    }
                }

                Text(
                    text = if (won) "Choo Choo! ${currentPuzzle.answer.spoken} is right! 🎉" else "Tap the missing car to finish the train!",
                    fontWeight = FontWeight.Black,
                    fontSize = 13.sp,
                    color = if (won) Color(0xFF047857) else Color(0xFF334155),
                    textAlign = TextAlign.Center
                )

                // 3 Choice Buttons
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    shuffledChoices.forEach { choice ->
                        val isRight = won && choice.display == currentPuzzle.answer.display
                        val isWrong = wrongChoice == choice.display
                        Surface(
                            shape = RoundedCornerShape(22.dp),
                            color = when {
                                isRight -> Color(0xFF10B981)
                                isWrong -> Color(0xFFFFE4E6)
                                else -> Color(0xFFF0F9FF)
                            },
                            border = BorderStroke(
                                2.5.dp,
                                when {
                                    isRight -> Color(0xFF047857)
                                    isWrong -> Color(0xFFE11D48)
                                    else -> Color(0xFF0891B2)
                                }
                            ),
                            shadowElevation = 4.dp,
                            modifier = Modifier
                                .weight(1f)
                                .height(86.dp)
                                .clickable(enabled = !won) {
                                    if (choice.display == currentPuzzle.answer.display) {
                                        won = true
                                        solvedCount++
                                        val ns = streak + 1
                                        streak = ns
                                        val reward = if (ns % 3 == 0) 5 else 3
                                        soundManager.playFanfare()
                                        onReward(reward)
                                        voiceOver.speak("Choo choo! ${choice.spoken} is right! Plus $reward stars!")
                                        scope.launch {
                                            delay(1500)
                                            puzzleIndex = (puzzleIndex + 1) % pool.size
                                        }
                                    } else {
                                        wrongChoice = choice.display
                                        streak = 0
                                        soundManager.playBoing()
                                        voiceOver.speak("Not ${choice.spoken}. Try again!")
                                    }
                                }
                        ) {
                            Column(
                                modifier = Modifier.fillMaxSize().padding(6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text(
                                    text = choice.display,
                                    fontSize = 30.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (isRight) Color.White else Color(0xFF0F172A)
                                )
                                Text(
                                    text = choice.spoken,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isRight) Color.White else Color(0xFF475569),
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }

                // Bottom Controls
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = {
                            soundManager.playChime()
                            showClue = true
                            voiceOver.speak(currentPuzzle.clue)
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B)),
                        modifier = Modifier.weight(1f).height(46.dp)
                    ) {
                        Icon(Icons.Default.Lightbulb, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Logic Clue", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                    Button(
                        onClick = {
                            soundManager.playPop()
                            puzzleIndex = (puzzleIndex + 1) % pool.size
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0891B2)),
                        modifier = Modifier.weight(1f).height(46.dp)
                    ) {
                        Icon(Icons.Default.SkipNext, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Next Train", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
