package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.zIndex
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.VoicePracticeRecorderCard
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

// -----------------------------------------------------------------------------
// 1. DATA MODEL & NUMBERS 1 TO 100 ENGINE
// -----------------------------------------------------------------------------

data class NumberItemMeta(val name: String, val emoji: String)

val NUMBER_ITEMS_CATALOG = listOf(
    NumberItemMeta("Duckling", "🐥"),
    NumberItemMeta("Star", "⭐"),
    NumberItemMeta("Apple", "🍎"),
    NumberItemMeta("Teddy Bear", "🧸"),
    NumberItemMeta("Balloon", "🎈"),
    NumberItemMeta("Flower", "🌸"),
    NumberItemMeta("Butterfly", "🦋"),
    NumberItemMeta("Cupcake", "🧁"),
    NumberItemMeta("Car", "🚗"),
    NumberItemMeta("Fish", "🐠"),
    NumberItemMeta("Strawberry", "🍓"),
    NumberItemMeta("Kitten", "🐱"),
    NumberItemMeta("Puppy", "🐶"),
    NumberItemMeta("Sun", "☀️"),
    NumberItemMeta("Heart", "💖"),
    NumberItemMeta("Gem", "💎"),
    NumberItemMeta("Candy", "🍬"),
    NumberItemMeta("Ladybug", "🐞"),
    NumberItemMeta("Rocket", "🚀"),
    NumberItemMeta("Ice Cream", "🍦")
)

val NUMBER_THEME_COLORS = listOf(
    Color(0xFFEF4444), // Red
    Color(0xFFF97316), // Orange
    Color(0xFFF59E0B), // Amber
    Color(0xFF10B981), // Emerald
    Color(0xFF06B6D4), // Cyan
    Color(0xFF3B82F6), // Blue
    Color(0xFF6366F1), // Indigo
    Color(0xFF8B5CF6), // Purple
    Color(0xFFEC4899), // Pink
    Color(0xFF14B8A6)  // Teal
)

fun getEnglishNumberWord(n: Int): String {
    if (n == 100) return "One Hundred"
    val ones = listOf("", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen")
    val tens = listOf("", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety")
    return if (n < 20) {
        ones[n]
    } else {
        val t = n / 10
        val rem = n % 10
        if (rem == 0) tens[t] else "${tens[t]}-${ones[rem]}"
    }
}

fun getHindiNumberWord(n: Int): String {
    val map = mapOf(
        1 to "एक (Ek)", 2 to "दो (Do)", 3 to "तीन (Teen)", 4 to "चार (Chaar)", 5 to "पाँच (Paanch)",
        6 to "छह (Chhah)", 7 to "सात (Saat)", 8 to "आठ (Aath)", 9 to "नौ (Nau)", 10 to "दस (Das)",
        11 to "ग्यारह (Gyarah)", 12 to "बारह (Baarah)", 13 to "तेरह (Terah)", 14 to "चौदह (Chaudah)", 15 to "पंद्रह (Pandrah)",
        16 to "सोलह (Solah)", 17 to "सत्रह (Satrah)", 18 to "अठारह (Athaarah)", 19 to "उन्नीस (Unnees)", 20 to "बीस (Bees)",
        25 to "पच्चीस (Pachees)", 30 to "तीस (Tees)", 40 to "चालीस (Chaalees)", 50 to "पचास (Pachaas)",
        60 to "साठ (Saath)", 70 to "सत्तर (Sattar)", 80 to "अस्सी (Assi)", 90 to "नब्बे (Nabey)", 100 to "एक सौ (Ek Sau)"
    )
    return map[n] ?: getEnglishNumberWord(n)
}

fun getNumberGroupCategory(n: Int): String {
    return when (n) {
        in 1..9 -> "Units (1-9)"
        in 10..19 -> "Teens (10-19)"
        in 20..29 -> "Twenties (20-29)"
        in 30..39 -> "Thirties (30-39)"
        in 40..49 -> "Forties (40-49)"
        in 50..59 -> "Fifties (50-59)"
        in 60..69 -> "Sixties (60-69)"
        in 70..79 -> "Seventies (70-79)"
        in 80..89 -> "Eighties (80-89)"
        in 90..99 -> "Nineties (90-99)"
        else -> "Century (100)"
    }
}

data class NumberLessonData(
    val number: Int,
    val wordEn: String,
    val wordHi: String,
    val itemMeta: NumberItemMeta,
    val sentence: String,
    val color: Color,
    val category: String
)

fun getNumberLessonData(num: Int): NumberLessonData {
    val item = NUMBER_ITEMS_CATALOG[(num - 1) % NUMBER_ITEMS_CATALOG.size]
    val color = NUMBER_THEME_COLORS[(num - 1) % NUMBER_THEME_COLORS.size]
    val wordEn = getEnglishNumberWord(num)
    val wordHi = getHindiNumberWord(num)
    val category = getNumberGroupCategory(num)
    val pluralSuffix = if (num == 1) "" else "s"
    val sentence = "$num happy ${item.name.lowercase()}$pluralSuffix for you to count!"
    return NumberLessonData(num, wordEn, wordHi, item, sentence, color, category)
}

// -----------------------------------------------------------------------------
// 2. MAIN NUMBERS SCREEN (Jetpack Compose)
// -----------------------------------------------------------------------------

@Composable
fun NumbersScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {},
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val sounds = remember { SoundManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    // Active Number (1 to 100)
    var activeNumber by remember { mutableIntStateOf(1) }
    var activeTab by remember { mutableStateOf("learn") } // "learn", "count", "trace", "color", "puzzle"
    var rangeFilter by remember { mutableIntStateOf(0) } // 0: 1-10, 1: 11-20, ... 9: 91-100

    // Mastered Progress
    var completedNumbers by remember { mutableStateOf(setOf(1, 2, 3)) }
    val lesson = remember(activeNumber) { getNumberLessonData(activeNumber) }

    // Tab 2: Counting Mode State
    var countedIndices by remember { mutableStateOf(setOf<Int>()) }

    // Tab 2b: Fruit Bubble Counting Mini-Game State
    val fruitDefs = remember {
        listOf(
            Triple("🍎", "Apple", Color(0xFFFCA5A5)),
            Triple("🍓", "Strawberry", Color(0xFFF9A8D4)),
            Triple("🍌", "Banana", Color(0xFFFDE047)),
            Triple("🍇", "Grapes", Color(0xFFD8B4FE)),
            Triple("🍊", "Orange", Color(0xFFFDBA74)),
            Triple("🍉", "Watermelon", Color(0xFF6EE7B7))
        )
    }
    val targetBubbleCount = remember(activeNumber) {
        if (activeNumber <= 10) activeNumber else ((activeNumber - 1) % 9) + 2
    }
    var bubbleRoundSeed by remember(activeNumber) { mutableIntStateOf(0) }
    val initialBubbles = remember(activeNumber, bubbleRoundSeed) {
        val total = (targetBubbleCount + 2).coerceAtLeast(5).coerceAtMost(12)
        List(total) { idx ->
            val f = fruitDefs[(idx + activeNumber) % fruitDefs.size]
            listOf(
                idx.toFloat(),
                (0.12f + (idx % 4) * 0.23f).coerceIn(0.10f, 0.86f),
                (0.32f + (idx / 4) * 0.24f).coerceIn(0.15f, 0.85f),
                0.0028f + (idx % 3) * 0.0008f,
                idx * 0.9f
            ) to f
        }
    }
    var poppedBubbles by remember(activeNumber, bubbleRoundSeed) { mutableStateOf(setOf<Int>()) }
    var bubbleYMap by remember(activeNumber, bubbleRoundSeed) {
        mutableStateOf(initialBubbles.associate { (vals, _) -> vals[0].toInt() to vals[2] })
    }
    var bubbleTimeTick by remember { mutableFloatStateOf(0f) }
    var bubbleBursts by remember { mutableStateOf<List<Triple<Long, Float, Float>>>(emptyList()) }

    LaunchedEffect(activeTab, activeNumber, bubbleRoundSeed) {
        if (activeTab == "bubbles") {
            while (true) {
                delay(28L)
                bubbleTimeTick += 0.055f
                bubbleYMap = bubbleYMap.mapValues { (id, curY) ->
                    val speed = initialBubbles.getOrNull(id)?.first?.getOrNull(3) ?: 0.003f
                    val next = curY - speed
                    if (next < 0.06f) 0.86f else next
                }
            }
        }
    }

    // Tab 3: Tracing Mode State
    val traceStrokes = remember { mutableStateListOf<List<Offset>>() }
    var currentTraceStroke by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var traceProgress by remember { mutableIntStateOf(0) }
    var traceCompleted by remember { mutableStateOf(false) }

    // Tab 4: Number Coloring State
    val numberColorPalette = listOf(
        Color(0xFFEF4444), Color(0xFFF97316), Color(0xFFFBBF24), Color(0xFF10B981),
        Color(0xFF06B6D4), Color(0xFF3B82F6), Color(0xFF8B5CF6), Color(0xFFEC4899),
        Color(0xFF14B8A6), Color(0xFFE11D48), Color(0xFF475569), Color(0xFFFFFFFF)
    )
    var selectedColor by remember { mutableStateOf(numberColorPalette[0]) }
    var numberFillColor by remember { mutableStateOf(Color.White) }
    var backgroundFillColor by remember { mutableStateOf(Color(0xFFFFFBEB)) }
    val customDrawnPaths = remember { mutableStateListOf<Pair<List<Offset>, Color>>() }
    var currentDrawStroke by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var isColorSaved by remember { mutableStateOf(false) }

    // Tab 5: Puzzle Mode State
    var puzzleSolved by remember { mutableStateOf(false) }
    var puzzleSelectedAnswer by remember { mutableStateOf<Int?>(null) }
    val puzzleOptions = remember(activeNumber) {
        val correct = activeNumber
        val opts = mutableSetOf(correct)
        if (correct > 1) opts.add(correct - 1)
        if (correct < 100) opts.add(correct + 1)
        while (opts.size < 3) {
            val rand = (1..100).random()
            if (rand != correct) opts.add(rand)
        }
        opts.toList().shuffled()
    }

    // Audio helper
    fun speakCurrentNumber() {
        sounds.playPop()
        voiceOver.speak("${lesson.number}! ${lesson.wordEn}! ${lesson.sentence}")
    }

    fun markNumberCompleted(num: Int) {
        if (!completedNumbers.contains(num)) {
            completedNumbers = completedNumbers + num
            sounds.playFanfare()
            onReward(5)
        }
    }

    // Reset and sync when activeNumber changes
    LaunchedEffect(activeNumber) {
        countedIndices = emptySet()
        traceStrokes.clear()
        currentTraceStroke = emptyList()
        traceProgress = 0
        traceCompleted = false
        puzzleSolved = false
        puzzleSelectedAnswer = null
        isColorSaved = false
        numberFillColor = Color.White
        customDrawnPaths.clear()
        currentDrawStroke = emptyList()

        rangeFilter = (activeNumber - 1) / 10

        if (activeTab == "learn") {
            delay(250)
            speakCurrentNumber()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFFBEB)) // Warm buttery background matching web
    ) {
        // ---------------------------------------------------------------------
        // 1. TOP HEADER (Optional for standalone preview)
        // ---------------------------------------------------------------------
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFFFD65A))
                .padding(horizontal = 14.dp, vertical = 8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Back Button & Title Lockup
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White)
                            .border(2.dp, Color(0xFFF59E0B), RoundedCornerShape(12.dp))
                            .clickable {
                                sounds.playPop()
                                onBack()
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color(0xFF334155),
                            modifier = Modifier.size(22.dp)
                        )
                    }

                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(text = "🔢", fontSize = 16.sp)
                            Text(
                                text = "Numbers Learning 1 to 100",
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp,
                                color = Color(0xFF451A03)
                            )
                        }
                        Text(
                            text = "Master numbers, counting & tracing!",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF78350F).copy(alpha = 0.85f)
                        )
                    }
                }

                // Progress Badge & Audio Speaker
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Trophy / Progress
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White.copy(alpha = 0.95f))
                            .border(1.5.dp, Color(0xFFF59E0B), RoundedCornerShape(16.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(text = "🏆", fontSize = 12.sp)
                            Text(
                                text = "${completedNumbers.size}/100",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF78350F)
                            )
                        }
                    }

                    // Speaker Button
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White)
                            .border(1.5.dp, Color(0xFFF59E0B), RoundedCornerShape(12.dp))
                            .clickable { speakCurrentNumber() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.VolumeUp,
                            contentDescription = "Hear Pronunciation",
                            tint = Color(0xFFB45309),
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        }
        }

        // ---------------------------------------------------------------------
        // 2. SUB-MODE NAVIGATION TABS (5 Tabs: Learn, Count, Trace, Color, Puzzle)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White.copy(alpha = 0.85f))
                .border(BorderStroke(1.dp, Color(0xFFFDE68A)))
                .padding(horizontal = 8.dp, vertical = 6.dp)
        ) {
            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                val tabs = listOf(
                    Triple("learn", "📖", "Learn"),
                    Triple("count", "🔢", "Count (${countedIndices.size}/$activeNumber)"),
                    Triple("bubbles", "🫧", "Bubbles"),
                    Triple("trace", "✍️", "Trace"),
                    Triple("color", "🎨", "Color"),
                    Triple("puzzle", "🧩", "Puzzle")
                )

                itemsIndexed(tabs) { _, (tabId, icon, label) ->
                    val isSelected = activeTab == tabId
                    val tabColor = when (tabId) {
                        "learn" -> Color(0xFFF59E0B)
                        "count" -> Color(0xFF14B8A6)
                        "bubbles" -> Color(0xFF06B6D4)
                        "trace" -> Color(0xFF3B82F6)
                        "color" -> Color(0xFFEC4899)
                        else -> Color(0xFF8B5CF6)
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (isSelected) tabColor else Color(0xFFF1F5F9))
                            .clickable {
                                sounds.playPop()
                                activeTab = tabId
                            }
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(text = icon, fontSize = 12.sp)
                            Text(
                                text = label,
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = if (isSelected) Color.White else Color(0xFF475569)
                            )
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 3. MAIN CENTER DISPLAY CONTENT (Dynamic Tab)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 12.dp, vertical = 6.dp)
                .clip(RoundedCornerShape(28.dp))
                .background(Color.White)
                .border(3.dp, Color(0xFFFDE68A), RoundedCornerShape(28.dp))
                .shadow(2.dp, RoundedCornerShape(28.dp))
                .padding(12.dp),
            contentAlignment = Alignment.Center
        ) {
            when (activeTab) {
                // -------------------------------------------------------------
                // TAB 1: LEARN (Large number + Word + Exact Objects count)
                // -------------------------------------------------------------
                "learn" -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState()),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Top Row: Big Number Badge & Details
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            // Huge 3D Number Card
                            Box(
                                modifier = Modifier
                                    .size(105.dp)
                                    .clip(RoundedCornerShape(24.dp))
                                    .background(lesson.color)
                                    .border(3.dp, Color.White, RoundedCornerShape(24.dp))
                                    .shadow(4.dp, RoundedCornerShape(24.dp))
                                    .clickable { speakCurrentNumber() },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = lesson.number.toString(),
                                    fontWeight = FontWeight.Black,
                                    fontSize = if (lesson.number == 100) 42.sp else 52.sp,
                                    color = Color.White
                                )
                            }

                            // Number Words (English + Hindi) & Details
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "NUMBER WORD",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF94A3B8)
                                )
                                Text(
                                    text = lesson.wordEn,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 24.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Text(
                                    text = lesson.wordHi,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp,
                                    color = Color(0xFFD97706)
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFFEF3C7))
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = lesson.category,
                                            fontSize = 9.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color(0xFF78350F)
                                        )
                                    }
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFD1FAE5))
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = "Count: ${lesson.number}",
                                            fontSize = 9.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color(0xFF065F46)
                                        )
                                    }
                                }
                            }
                        }

                        // Sentence Box
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xFFFFFBEB))
                                .border(1.dp, Color(0xFFFDE68A), RoundedCornerShape(14.dp))
                                .clickable { speakCurrentNumber() }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    Icons.Default.VolumeUp,
                                    contentDescription = null,
                                    tint = Color(0xFFD97706),
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = "\"${lesson.sentence}\"",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF78350F)
                                )
                            }
                        }

                        // Exact Quantity Illustration Area
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .weight(1f, fill = false)
                                .heightIn(min = 120.dp, max = 220.dp)
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0xFFFFF7ED))
                                .border(1.5.dp, Color(0xFFFED7AA), RoundedCornerShape(18.dp))
                                .padding(8.dp)
                        ) {
                            Column {
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Count the ${lesson.itemMeta.name}s (${lesson.number} total):",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFF7C2D12)
                                    )
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color.White)
                                            .border(1.dp, Color(0xFF14B8A6), RoundedCornerShape(10.dp))
                                            .clickable {
                                                sounds.playPop()
                                                activeTab = "count"
                                            }
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = "Tap Mode 👉",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color(0xFF0F766E)
                                        )
                                    }
                                }

                                // Scrollable Grid of Exact Items
                                LazyVerticalGrid(
                                    columns = GridCells.Adaptive(minSize = 36.dp),
                                    modifier = Modifier.fillMaxSize(),
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    items(lesson.number) { idx ->
                                        Box(
                                            modifier = Modifier
                                                .size(36.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(Color.White)
                                                .border(1.dp, Color(0xFFFED7AA), RoundedCornerShape(10.dp))
                                                .clickable {
                                                    sounds.playPop()
                                                    voiceOver.speak("${idx + 1}!")
                                                },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(text = lesson.itemMeta.emoji, fontSize = 18.sp)
                                        }
                                    }
                                }
                            }
                        }

                        VoicePracticeRecorderCard(
                            promptLabel = "${lesson.number} (${lesson.wordEn})",
                            guideSpeechText = "${lesson.number}! ${lesson.wordEn}! ${lesson.sentence}",
                            onBonusStars = { stars -> onReward(stars) },
                            accentColor = Color(0xFFD97706)
                        )

                        // Direct Page Flip Navigation Row
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Button(
                                onClick = {
                                    if (activeNumber > 1) {
                                        sounds.playPop()
                                        activeNumber--
                                    }
                                },
                                enabled = activeNumber > 1,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.White,
                                    contentColor = Color(0xFF78350F),
                                    disabledContainerColor = Color(0xFFF1F5F9),
                                    disabledContentColor = Color(0xFF94A3B8)
                                ),
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Icon(Icons.Default.ChevronLeft, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Text(text = "Prev", fontWeight = FontWeight.Black, fontSize = 12.sp)
                                }
                            }

                            Button(
                                onClick = {
                                    if (activeNumber < 100) {
                                        sounds.playPop()
                                        activeNumber++
                                    }
                                },
                                enabled = activeNumber < 100,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFF10B981),
                                    contentColor = Color.White,
                                    disabledContainerColor = Color(0xFFE2E8F0),
                                    disabledContentColor = Color(0xFF94A3B8)
                                ),
                                shape = RoundedCornerShape(14.dp),
                                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(text = "Next Page", fontWeight = FontWeight.Black, fontSize = 12.sp)
                                    Icon(Icons.Default.ChevronRight, contentDescription = null, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 2: INTERACTIVE COUNTING (Tap each item to count)
                // -------------------------------------------------------------
                "count" -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        // Header
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Tap each ${lesson.itemMeta.name} to count!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color(0xFF0F766E)
                                )
                                Text(
                                    text = "Counted: ${countedIndices.size} of $activeNumber",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B)
                                )
                            }

                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFFF1F5F9))
                                    .clickable {
                                        sounds.playPop()
                                        countedIndices = emptySet()
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = "Reset", tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
                            }
                        }

                        // Interactive Items Grid
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .weight(1f)
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0xFFF0FDFA))
                                .border(1.5.dp, Color(0xFF99F6E4), RoundedCornerShape(18.dp))
                                .padding(8.dp)
                        ) {
                            LazyVerticalGrid(
                                columns = GridCells.Adaptive(minSize = 44.dp),
                                modifier = Modifier.fillMaxSize(),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                items(activeNumber) { idx ->
                                    val isCounted = countedIndices.contains(idx)
                                    Box(
                                        modifier = Modifier
                                            .size(44.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(if (isCounted) Color(0xFF14B8A6) else Color.White)
                                            .border(
                                                width = if (isCounted) 2.dp else 1.dp,
                                                color = if (isCounted) Color(0xFF0F766E) else Color(0xFFCCFBF1),
                                                shape = RoundedCornerShape(12.dp)
                                            )
                                            .clickable {
                                                if (!isCounted) {
                                                    sounds.playPop()
                                                    val next = countedIndices + idx
                                                    countedIndices = next
                                                    voiceOver.speak("${next.size}!")
                                                    if (next.size == activeNumber) {
                                                        markNumberCompleted(activeNumber)
                                                        sounds.playFanfare()
                                                        voiceOver.speak("Hooray! You counted all $activeNumber ${lesson.itemMeta.name}s!")
                                                    }
                                                }
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = lesson.itemMeta.emoji, fontSize = 22.sp)

                                        if (isCounted) {
                                            Box(
                                                modifier = Modifier
                                                    .align(Alignment.TopEnd)
                                                    .offset(x = 2.dp, y = (-2).dp)
                                                    .size(16.dp)
                                                    .clip(CircleShape)
                                                    .background(Color(0xFFFBBF24))
                                                    .border(1.dp, Color.White, CircleShape),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(
                                                    text = "${countedIndices.indexOf(idx) + 1}",
                                                    fontSize = 8.sp,
                                                    fontWeight = FontWeight.Black,
                                                    color = Color(0xFF78350F)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Success Celebration Bar
                        if (countedIndices.size == activeNumber) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFD1FAE5))
                                    .border(2.dp, Color(0xFF34D399), RoundedCornerShape(16.dp))
                                    .padding(8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(Icons.Default.Star, contentDescription = null, tint = Color(0xFFF59E0B), modifier = Modifier.size(18.dp))
                                    Text(
                                        text = "Fantastic! You counted all $activeNumber ${lesson.itemMeta.name}s! +5 ⭐",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 12.sp,
                                        color = Color(0xFF065F46)
                                    )
                                }
                            }
                        } else {
                            Text(
                                text = "Tap each object to hear its number and count them all!",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 2B: FRUIT BUBBLE COUNTING MINI-GAME
                // -------------------------------------------------------------
                "bubbles" -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Pop $targetBubbleCount Fruit Bubbles! 🫧",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color(0xFF0E7490)
                                )
                                Text(
                                    text = "Popped: ${poppedBubbles.size.coerceAtMost(targetBubbleCount)} / $targetBubbleCount",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B)
                                )
                            }

                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFFF1F5F9))
                                    .clickable {
                                        sounds.playPop()
                                        bubbleRoundSeed++
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = "Reset Bubbles", tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
                            }
                        }

                        BoxWithConstraints(
                            modifier = Modifier
                                .fillMaxWidth()
                                .weight(1f)
                                .padding(vertical = 6.dp)
                                .clip(RoundedCornerShape(20.dp))
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color(0xFFE0F2FE), Color(0xFFECFEFF), Color(0xFFD1FAE5))
                                    )
                                )
                                .border(2.dp, Color(0xFF67E8F9), RoundedCornerShape(20.dp))
                        ) {
                            val tankW = maxWidth
                            val tankH = maxHeight

                            if (bubbleBursts.isNotEmpty()) {
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    bubbleBursts.forEach { (_, bx, by) ->
                                        val cx = bx * size.width
                                        val cy = by * size.height
                                        for (i in 0 until 8) {
                                            val rad = (i / 8f) * (2f * Math.PI.toFloat())
                                            drawCircle(
                                                color = if (i % 2 == 0) Color(0xFF06B6D4) else Color(0xFFFACC15),
                                                radius = 6f,
                                                center = Offset(cx + cos(rad) * 38f, cy + sin(rad) * 38f)
                                            )
                                        }
                                    }
                                }
                            }

                            initialBubbles.forEachIndexed { idx, (vals, fruit) ->
                                val id = vals[0].toInt()
                                if (!poppedBubbles.contains(id)) {
                                    val sway = sin(bubbleTimeTick + vals[4]) * 0.045f
                                    val xFrac = (vals[1] + sway).coerceIn(0.08f, 0.86f)
                                    val yFrac = (bubbleYMap[id] ?: vals[2]).coerceIn(0.06f, 0.84f)

                                    Box(
                                        modifier = Modifier
                                            .offset(x = tankW * xFrac - 26.dp, y = tankH * yFrac - 26.dp)
                                            .size(56.dp)
                                            .clip(CircleShape)
                                            .background(
                                                Brush.radialGradient(
                                                    listOf(Color.White.copy(alpha = 0.95f), fruit.third.copy(alpha = 0.72f))
                                                )
                                            )
                                            .border(2.dp, Color.White, CircleShape)
                                            .clickable {
                                                if (poppedBubbles.size >= targetBubbleCount) return@clickable
                                                val nextSet = poppedBubbles + id
                                                poppedBubbles = nextSet
                                                val countNow = nextSet.size
                                                sounds.playStarPopBurst(1.0f + countNow * 0.07f)
                                                onReward(2)
                                                val burstId = System.currentTimeMillis() + id
                                                bubbleBursts = bubbleBursts + Triple(burstId, xFrac, yFrac)
                                                scope.launch {
                                                    delay(550L)
                                                    bubbleBursts = bubbleBursts.filterNot { it.first == burstId }
                                                }
                                                if (countNow >= targetBubbleCount) {
                                                    markNumberCompleted(activeNumber)
                                                    onReward(5)
                                                    sounds.playMissionCompleteCheer()
                                                    voiceOver.speak("$countNow! Hooray! You popped all $targetBubbleCount fruit bubbles!")
                                                } else {
                                                    voiceOver.speak("$countNow!")
                                                }
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = fruit.first, fontSize = 26.sp)
                                    }
                                }
                            }
                        }

                        if (poppedBubbles.size >= targetBubbleCount) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFD1FAE5))
                                    .border(2.dp, Color(0xFF34D399), RoundedCornerShape(16.dp))
                                    .clickable {
                                        sounds.playPop()
                                        bubbleRoundSeed++
                                    }
                                    .padding(8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "🎉 Popped all $targetBubbleCount bubbles! +5 Bonus ⭐ (Tap for More)",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.5.sp,
                                    color = Color(0xFF065F46)
                                )
                            }
                        } else {
                            Text(
                                text = "Tap $targetBubbleCount floating fruit bubbles to count & win stars!",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 3: TRACING CANVAS
                // -------------------------------------------------------------
                "trace" -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Trace Number $activeNumber with your finger:",
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp,
                                color = Color(0xFF1E3A8A)
                            )

                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFFF1F5F9))
                                    .clickable {
                                        sounds.playPop()
                                        traceStrokes.clear()
                                        currentTraceStroke = emptyList()
                                        traceProgress = 0
                                        traceCompleted = false
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = "Clear", tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
                            }
                        }

                        // Tracing Canvas Area
                        Box(
                            modifier = Modifier
                                .size(240.dp)
                                .clip(RoundedCornerShape(24.dp))
                                .background(Color(0xFFF8FAFC))
                                .pointerInput(activeNumber) {
                                    detectDragGestures(
                                        onDragStart = { offset ->
                                            currentTraceStroke = listOf(offset)
                                        },
                                        onDrag = { change, _ ->
                                            change.consume()
                                            currentTraceStroke = currentTraceStroke + change.position
                                            val nextProg = (traceProgress + 3).coerceAtMost(100)
                                            traceProgress = nextProg
                                            if (nextProg >= 85 && !traceCompleted) {
                                                traceCompleted = true
                                                markNumberCompleted(activeNumber)
                                                sounds.playFanfare()
                                                voiceOver.speak("Magnificent tracing! You traced number $activeNumber!")
                                            }
                                        },
                                        onDragEnd = {
                                            if (currentTraceStroke.isNotEmpty()) {
                                                traceStrokes.add(currentTraceStroke)
                                                currentTraceStroke = emptyList()
                                            }
                                        }
                                    )
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Canvas(modifier = Modifier.fillMaxSize()) {
                                val dash = PathEffect.dashPathEffect(floatArrayOf(14f, 14f), 0f)
                                drawRoundRect(
                                    color = Color(0xFF93C5FD),
                                    topLeft = Offset(4f, 4f),
                                    size = Size(size.width - 8f, size.height - 8f),
                                    cornerRadius = CornerRadius(20.dp.toPx(), 20.dp.toPx()),
                                    style = Stroke(width = 3f, pathEffect = dash)
                                )

                                // Drawn Strokes
                                val strokeWidthPx = 18.dp.toPx()
                                val strokeColor = Color(0xFF3B82F6)

                                traceStrokes.forEach { strokeList ->
                                    if (strokeList.size > 1) {
                                        val path = Path().apply {
                                            moveTo(strokeList.first().x, strokeList.first().y)
                                            for (i in 1 until strokeList.size) {
                                                lineTo(strokeList[i].x, strokeList[i].y)
                                            }
                                        }
                                        drawPath(path = path, color = strokeColor, style = Stroke(width = strokeWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round))
                                    }
                                }

                                if (currentTraceStroke.size > 1) {
                                    val path = Path().apply {
                                        moveTo(currentTraceStroke.first().x, currentTraceStroke.first().y)
                                        for (i in 1 until currentTraceStroke.size) {
                                            lineTo(currentTraceStroke[i].x, currentTraceStroke[i].y)
                                        }
                                    }
                                    drawPath(path = path, color = strokeColor, style = Stroke(width = strokeWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round))
                                }
                            }

                            // Ghost Guide Number in Center
                            Text(
                                text = activeNumber.toString(),
                                fontSize = if (activeNumber >= 100) 80.sp else 110.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFFE2E8F0)
                            )
                        }

                        // Progress Indicator
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(horizontal = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = if (traceCompleted) "Tracing Complete! ⭐" else "Keep tracing...",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (traceCompleted) Color(0xFF10B981) else Color(0xFF64748B)
                                )
                                Text(text = "$traceProgress%", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color(0xFF3B82F6))
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            LinearProgressIndicator(
                                progress = { traceProgress / 100f },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(8.dp)
                                    .clip(RoundedCornerShape(4.dp)),
                                color = Color(0xFF3B82F6),
                                trackColor = Color(0xFFE2E8F0),
                            )
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 4: NUMBER COLORING STUDIO
                // -------------------------------------------------------------
                "color" -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        // Action Bar
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Color Number $activeNumber & ${lesson.itemMeta.name}!",
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFFBE185D)
                            )

                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                // Magic Rainbow Fill
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFFFDF2F8))
                                        .border(1.dp, Color(0xFFF472B6), RoundedCornerShape(10.dp))
                                        .clickable {
                                            sounds.playChime()
                                            numberFillColor = lesson.color
                                            backgroundFillColor = Color(0xFFFEF3C7)
                                        }
                                        .padding(horizontal = 8.dp, vertical = 4.dp)
                                ) {
                                    Text(text = "🪄 Magic Fill", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFFDB2777))
                                }

                                // Reset
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(Color(0xFFF1F5F9))
                                        .clickable {
                                            sounds.playPop()
                                            numberFillColor = Color.White
                                            backgroundFillColor = Color(0xFFFFFBEB)
                                            customDrawnPaths.clear()
                                            currentDrawStroke = emptyList()
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(16.dp))
                                }
                            }
                        }

                        // Coloring Canvas Box
                        Box(
                            modifier = Modifier
                                .size(230.dp)
                                .clip(RoundedCornerShape(24.dp))
                                .background(backgroundFillColor)
                                .border(3.dp, Color(0xFFF472B6), RoundedCornerShape(24.dp))
                                .pointerInput(selectedColor) {
                                    detectDragGestures(
                                        onDragStart = { offset -> currentDrawStroke = listOf(offset) },
                                        onDrag = { change, _ ->
                                            change.consume()
                                            currentDrawStroke = currentDrawStroke + change.position
                                        },
                                        onDragEnd = {
                                            if (currentDrawStroke.isNotEmpty()) {
                                                customDrawnPaths.add(Pair(currentDrawStroke, selectedColor))
                                                currentDrawStroke = emptyList()
                                            }
                                        }
                                    )
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            // Number and Freehand Layers
                            Canvas(modifier = Modifier.fillMaxSize()) {
                                customDrawnPaths.forEach { (strokeList, color) ->
                                    if (strokeList.size > 1) {
                                        val p = Path().apply {
                                            moveTo(strokeList.first().x, strokeList.first().y)
                                            for (i in 1 until strokeList.size) {
                                                lineTo(strokeList[i].x, strokeList[i].y)
                                            }
                                        }
                                        drawPath(p, color = color, style = Stroke(width = 14.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                                    }
                                }

                                if (currentDrawStroke.size > 1) {
                                    val p = Path().apply {
                                        moveTo(currentDrawStroke.first().x, currentDrawStroke.first().y)
                                        for (i in 1 until currentDrawStroke.size) {
                                            lineTo(currentDrawStroke[i].x, currentDrawStroke[i].y)
                                        }
                                    }
                                    drawPath(p, color = selectedColor, style = Stroke(width = 14.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                                }
                            }

                            // Big Outline / Filled Number
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                                modifier = Modifier.clickable {
                                    sounds.playPop()
                                    numberFillColor = selectedColor
                                }
                            ) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(18.dp))
                                        .background(numberFillColor)
                                        .border(4.dp, Color(0xFF1E293B), RoundedCornerShape(18.dp))
                                        .padding(horizontal = 20.dp, vertical = 6.dp)
                                ) {
                                    Text(
                                        text = activeNumber.toString(),
                                        fontSize = if (activeNumber >= 100) 56.sp else 68.sp,
                                        fontWeight = FontWeight.Black,
                                        color = if (numberFillColor == Color.White) Color(0xFF1E293B) else Color.White
                                    )
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(text = lesson.itemMeta.emoji, fontSize = 38.sp)
                            }
                        }

                        // Color Palette Row
                        LazyRow(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            itemsIndexed(numberColorPalette) { _, color ->
                                val isChosen = selectedColor == color
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(CircleShape)
                                        .background(color)
                                        .border(
                                            width = if (isChosen) 3.dp else 1.5.dp,
                                            color = if (isChosen) Color(0xFF0F172A) else Color(0xFFE2E8F0),
                                            shape = CircleShape
                                        )
                                        .clickable {
                                            sounds.playPop()
                                            selectedColor = color
                                        }
                                )
                            }
                        }

                        // Finish & Reward Button
                        Button(
                            onClick = {
                                sounds.playFanfare()
                                markNumberCompleted(activeNumber)
                                isColorSaved = true
                                voiceOver.speak("Gorgeous artwork! Number $activeNumber is colored!")
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFFEC4899),
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth().height(40.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(text = if (isColorSaved) "Artwork Saved! +5 ⭐" else "Save Number Artwork (+5 ⭐)", fontWeight = FontWeight.Black, fontSize = 12.sp)
                            }
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 5: NUMBER PUZZLE (Missing Number Mystery!)
                // -------------------------------------------------------------
                "puzzle" -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "Missing Number Mystery! 🧩",
                                fontWeight = FontWeight.Black,
                                fontSize = 15.sp,
                                color = Color(0xFF581C87)
                            )
                            Text(
                                text = "Find the number that fits in the sequence:",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }

                        // Sequence Row: [prev] [ ? ] [next]
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            val prevNum = (activeNumber - 1).coerceAtLeast(1)
                            val nextNum = (activeNumber + 1).coerceAtMost(100)

                            // Previous Box
                            Box(
                                modifier = Modifier
                                    .size(56.dp, 64.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFF3E8FF))
                                    .border(2.dp, Color(0xFFD8B4FE), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(text = prevNum.toString(), fontSize = 24.sp, fontWeight = FontWeight.Black, color = Color(0xFF6B21A8))
                            }

                            // Mystery Box
                            Box(
                                modifier = Modifier
                                    .size(56.dp, 64.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(if (puzzleSolved) Color(0xFFD1FAE5) else Color(0xFFFEF08A))
                                    .border(
                                        width = 3.dp,
                                        color = if (puzzleSolved) Color(0xFF10B981) else Color(0xFFEAB308),
                                        shape = RoundedCornerShape(16.dp)
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (puzzleSolved) activeNumber.toString() else "?",
                                    fontSize = 26.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (puzzleSolved) Color(0xFF065F46) else Color(0xFF854D0E)
                                )
                            }

                            // Next Box
                            Box(
                                modifier = Modifier
                                    .size(56.dp, 64.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFF3E8FF))
                                    .border(2.dp, Color(0xFFD8B4FE), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(text = nextNum.toString(), fontSize = 24.sp, fontWeight = FontWeight.Black, color = Color(0xFF6B21A8))
                            }
                        }

                        // 3 Big Tactile Option Buttons
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            puzzleOptions.forEach { opt ->
                                val isCorrect = opt == activeNumber
                                val isSelected = puzzleSelectedAnswer == opt

                                Button(
                                    onClick = {
                                        puzzleSelectedAnswer = opt
                                        if (isCorrect) {
                                            sounds.playFanfare()
                                            puzzleSolved = true
                                            markNumberCompleted(activeNumber)
                                            voiceOver.speak("Correct! $activeNumber is the missing number!")
                                        } else {
                                            sounds.playBoing()
                                            voiceOver.speak("Try again! Which number comes after ${activeNumber - 1}?")
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = when {
                                            puzzleSolved && isCorrect -> Color(0xFF10B981)
                                            isSelected && !isCorrect -> Color(0xFFF43F5E)
                                            else -> Color(0xFF8B5CF6)
                                        },
                                        contentColor = Color.White
                                    ),
                                    shape = RoundedCornerShape(16.dp),
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(54.dp)
                                        .shadow(3.dp, RoundedCornerShape(16.dp))
                                ) {
                                    Text(
                                        text = opt.toString(),
                                        fontWeight = FontWeight.Black,
                                        fontSize = 20.sp
                                    )
                                }
                            }
                        }

                        // Bottom Navigation between Puzzles
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "⬅️ Previous",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF64748B),
                                modifier = Modifier.clickable {
                                    if (activeNumber > 1) activeNumber--
                                }
                            )

                            Text(
                                text = "Puzzle #$activeNumber of 100",
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                color = Color(0xFF7E22CE)
                            )

                            Text(
                                text = "Next Puzzle ➡️",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF64748B),
                                modifier = Modifier.clickable {
                                    if (activeNumber < 100) activeNumber++
                                }
                            )
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 4. BOTTOM 1 TO 100 RANGE SELECTOR & NUMBER CAROUSEL
        // ---------------------------------------------------------------------
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White.copy(alpha = 0.95f))
                .border(BorderStroke(1.5.dp, Color(0xFFFDE68A)))
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            // Range Jump Filter (1–10, 11–20, ..., 91–100)
            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                items(10) { i ->
                    val start = i * 10 + 1
                    val end = (i + 1) * 10
                    val isCurrentGroup = rangeFilter == i

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (isCurrentGroup) Color(0xFFF59E0B) else Color(0xFFFEF3C7))
                            .clickable {
                                sounds.playPop()
                                rangeFilter = i
                                activeNumber = start
                            }
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "$start–$end",
                            fontWeight = FontWeight.Black,
                            fontSize = 11.sp,
                            color = if (isCurrentGroup) Color.White else Color(0xFF78350F)
                        )
                    }
                }
            }

            // 10 Numbers in the Current Active Range
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Prev Decade Arrow
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFF1F5F9))
                        .clickable {
                            if (activeNumber > 1) {
                                sounds.playPop()
                                activeNumber--
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.ChevronLeft, contentDescription = null, tint = Color(0xFF475569), modifier = Modifier.size(18.dp))
                }

                // Numbers Row (10 items)
                Row(
                    modifier = Modifier.weight(1f).padding(horizontal = 4.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    val startNum = rangeFilter * 10 + 1
                    (startNum..(startNum + 9).coerceAtMost(100)).forEach { num ->
                        val isSelected = num == activeNumber
                        val isDone = completedNumbers.contains(num)

                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(
                                    when {
                                        isSelected -> Color(0xFFF59E0B)
                                        isDone -> Color(0xFFD1FAE5)
                                        else -> Color.White
                                    }
                                )
                                .border(
                                    width = if (isSelected) 2.dp else 1.dp,
                                    color = if (isSelected) Color(0xFFD97706) else Color(0xFFE2E8F0),
                                    shape = RoundedCornerShape(8.dp)
                                )
                                .clickable {
                                    sounds.playPop()
                                    activeNumber = num
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = num.toString(),
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = when {
                                    isSelected -> Color.White
                                    isDone -> Color(0xFF065F46)
                                    else -> Color(0xFF334155)
                                }
                            )

                            if (isDone && !isSelected) {
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.TopEnd)
                                        .offset(x = 1.dp, y = (-1).dp)
                                        .size(6.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFF10B981))
                                )
                            }
                        }
                    }
                }

                // Next Decade Arrow
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFF1F5F9))
                        .clickable {
                            if (activeNumber < 100) {
                                sounds.playPop()
                                activeNumber++
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Color(0xFF475569), modifier = Modifier.size(18.dp))
                }
            }
        }
    }
}
