package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.haptics.HapticManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin

// =============================================================================
// 1. DATA MODELS & MINI-GAMES METADATA (Matching Screenshots 544 & 545)
// =============================================================================

enum class MiniGameType(val id: String, val title: String, val icon: String) {
    BALLOON("balloon", "Balloon Pop", "🎈"),
    DOTS("dots", "Connect Dots", "✨"),
    COUNTING("counting", "Counting", "🍎"),
    MATH("math", "Simple Math", "➕"),
    ODD_ONE("oddone", "Odd One Out", "🔍"),
    SORTING("sorting", "Sorting", "🧺"),
    PATTERNS("pattern", "Patterns", "🧩"),
    HABITS("habits", "Healthy Habits", "🧼")
}

data class BalloonItem(
    val id: Int,
    val label: String,
    val color: Color,
    val colIndex: Int,
    val rowIndex: Int,
    val isPopped: Boolean = false
)

private data class MiniBalloonBurst(
    val id: Long,
    val xFraction: Float,
    val yFraction: Float,
    val color: Color,
    val popNumber: Int
)

val INITIAL_BALLOONS = listOf(
    BalloonItem(0, "A", Color(0xFFEF4444), 0, 0),
    BalloonItem(1, "2", Color(0xFF3B82F6), 0, 1),
    BalloonItem(2, "B", Color(0xFFF97316), 1, 0),
    BalloonItem(3, "3", Color(0xFFA855F7), 1, 1),
    BalloonItem(4, "⭐", Color(0xFFEC4899), 2, 0),
    BalloonItem(5, "C", Color(0xFFEAB308), 2, 1),
    BalloonItem(6, "1", Color(0xFF22C55E), 3, 0),
    BalloonItem(7, "❤️", Color(0xFFEF4444), 3, 1)
)

data class SortItem(
    val id: String,
    val name: String,
    val emoji: String,
    val category: String // "fruit" or "veggie"
)

val SORTING_ITEMS = listOf(
    SortItem("apple", "Apple", "🍎", "fruit"),
    SortItem("carrot", "Carrot", "🥕", "veggie"),
    SortItem("banana", "Banana", "🍌", "fruit"),
    SortItem("broccoli", "Broccoli", "🥦", "veggie"),
    SortItem("strawberry", "Strawberry", "🍓", "fruit"),
    SortItem("corn", "Corn", "🌽", "veggie"),
    SortItem("grapes", "Grapes", "🍇", "fruit"),
    SortItem("tomato", "Tomato", "🍅", "veggie")
)

data class OddOnePair(
    val items: List<OddItem>,
    val oddId: String,
    val explanation: String
)

data class OddItem(
    val id: String,
    val name: String,
    val emoji: String
)

val ODD_ONE_ROUNDS = listOf(
    OddOnePair(
        items = listOf(
            OddItem("dog", "Dog", "🐶"),
            OddItem("cat", "Cat", "🐱"),
            OddItem("car", "Car", "🚗"),
            OddItem("bunny", "Bunny", "🐰")
        ),
        oddId = "car",
        explanation = "Car is a vehicle, others are animals!"
    ),
    OddOnePair(
        items = listOf(
            OddItem("apple", "Apple", "🍎"),
            OddItem("banana", "Banana", "🍌"),
            OddItem("shoe", "Shoe", "👟"),
            OddItem("grapes", "Grapes", "🍇")
        ),
        oddId = "shoe",
        explanation = "Shoe is clothing, others are yummy fruits!"
    ),
    OddOnePair(
        items = listOf(
            OddItem("bus", "Bus", "🚌"),
            OddItem("train", "Train", "🚆"),
            OddItem("plane", "Plane", "✈️"),
            OddItem("fish", "Fish", "🐟")
        ),
        oddId = "fish",
        explanation = "Fish is a sea animal, others are vehicles!"
    )
)

// =============================================================================
// 2. MAIN COMPOSABLE: MINI-GAMES SCREEN (Exact Screenshot 544 & 545 Match)
// =============================================================================

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MiniGamesScreen(
    onBack: () -> Unit = {},
    progress: com.kids.coloring.learning.data.ProgressEntity? = null,
    streakDays: Int = 1,
    starsCount: Int = 80,
    onReward: (Int) -> Unit = {},
    onRewardEarned: (Int) -> Unit = onReward,
    showTopBar: Boolean = false,
    onOpenBalloonCounting: (() -> Unit)? = null
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val hapticManager = remember { HapticManager.getInstance(context) }
    val coroutineScope = rememberCoroutineScope()

    val currentStars = progress?.stars ?: starsCount
    val currentStreak = progress?.dailyStreak ?: streakDays

    var activeGame by remember { mutableStateOf(MiniGameType.ODD_ONE) }
    var soundEnabled by remember { mutableStateOf(true) }

    // 1. BALLOON POP STATE (with continuous buoyancy & sway physics)
    var balloons by remember { mutableStateOf(INITIAL_BALLOONS) }
    val poppedCount = balloons.count { it.isPopped }
    var showBalloonCelebration by remember { mutableStateOf(false) }
    var balloonYFractions by remember {
        mutableStateOf(
            INITIAL_BALLOONS.associate { b ->
                b.id to (if (b.rowIndex == 0) 0.25f else 0.62f)
            }
        )
    }
    var balloonTimeTick by remember { mutableFloatStateOf(0f) }
    var balloonBursts by remember { mutableStateOf<List<MiniBalloonBurst>>(emptyList()) }

    fun resetBalloons() {
        balloons = INITIAL_BALLOONS.map { it.copy(isPopped = false) }
        balloonYFractions = INITIAL_BALLOONS.associate { b ->
            b.id to (0.30f + (b.id % 4) * 0.14f)
        }
        balloonBursts = emptyList()
        showBalloonCelebration = false
        VoiceOverManager.speak(context, "Tap each floating balloon to pop it!")
    }

    LaunchedEffect(activeGame) {
        if (activeGame == MiniGameType.BALLOON) {
            while (true) {
                delay(28L)
                balloonTimeTick += 0.055f
                balloonYFractions = balloonYFractions.mapValues { (id, curY) ->
                    val speed = 0.0032f + (id % 3) * 0.0009f
                    val next = curY - speed
                    if (next < 0.05f) 0.82f else next
                }
            }
        }
    }

    // 2. CONNECT THE DOTS STATE
    val starDots = remember {
        listOf(
            Offset(0.50f, 0.12f),
            Offset(0.62f, 0.38f),
            Offset(0.90f, 0.40f),
            Offset(0.68f, 0.60f),
            Offset(0.76f, 0.90f),
            Offset(0.50f, 0.74f),
            Offset(0.24f, 0.90f),
            Offset(0.32f, 0.60f),
            Offset(0.10f, 0.40f),
            Offset(0.38f, 0.38f)
        )
    }
    var connectedDots by remember { mutableStateOf(listOf<Int>()) }
    var wrongDot by remember { mutableStateOf<Int?>(null) }
    var dotsCompleted by remember { mutableStateOf(false) }

    fun resetDots() {
        connectedDots = emptyList()
        wrongDot = null
        dotsCompleted = false
        VoiceOverManager.speak(context, "Connect the dots from 1 to 10 to draw a star!")
    }

    // 3. COUNTING APPLES STATE
    var targetCount by remember { mutableIntStateOf(5) }
    var countOptions by remember { mutableStateOf(listOf(3, 5, 7)) }
    var wrongCountChoice by remember { mutableStateOf<Int?>(null) }

    fun setupCountingRound() {
        val target = (2..8).random()
        targetCount = target
        val opts = mutableSetOf(target)
        while (opts.size < 3) {
            opts.add((2..9).random())
        }
        countOptions = opts.toList().shuffled()
        wrongCountChoice = null
        VoiceOverManager.speak(context, "How many juicy apples can you count?")
    }

    // 4. SIMPLE MATH STATE
    var mathA by remember { mutableIntStateOf(2) }
    var mathB by remember { mutableIntStateOf(3) }
    var mathOptions by remember { mutableStateOf(listOf(4, 5, 6)) }
    var wrongMathChoice by remember { mutableStateOf<Int?>(null) }

    fun setupMathRound() {
        val a = (1..5).random()
        val b = (1..4).random()
        mathA = a
        mathB = b
        val ans = a + b
        val opts = mutableSetOf(ans)
        while (opts.size < 3) {
            opts.add((ans - 2..ans + 3).filter { it >= 0 }.random())
        }
        mathOptions = opts.toList().shuffled()
        wrongMathChoice = null
        VoiceOverManager.speak(context, "What is $a plus $b?")
    }

    // 5. ODD ONE OUT STATE (Screenshot 545 Match)
    var oddRoundIndex by remember { mutableIntStateOf(0) }
    var selectedOddId by remember { mutableStateOf<String?>(null) }
    var wrongOddId by remember { mutableStateOf<String?>(null) }

    val currentOddRound = ODD_ONE_ROUNDS[oddRoundIndex % ODD_ONE_ROUNDS.size]

    fun setupOddRound() {
        selectedOddId = null
        wrongOddId = null
        VoiceOverManager.speak(context, "Which one does not belong? Tap the odd one out!")
    }

    // 6. SORTING FRUIT & VEGGIE STATE (Screenshot 544 Match)
    var sortIndex by remember { mutableIntStateOf(0) }
    var wrongBasket by remember { mutableStateOf<String?>(null) }

    val currentSortItem = SORTING_ITEMS[sortIndex % SORTING_ITEMS.size]

    fun resetSorting() {
        sortIndex = 0
        wrongBasket = null
        VoiceOverManager.speak(context, "Tap the correct basket to sort ${currentSortItem.name}!")
    }

    // Switch voiceover when active game changes
    LaunchedEffect(activeGame) {
        when (activeGame) {
            MiniGameType.BALLOON -> resetBalloons()
            MiniGameType.DOTS -> resetDots()
            MiniGameType.COUNTING -> setupCountingRound()
            MiniGameType.MATH -> setupMathRound()
            MiniGameType.ODD_ONE -> setupOddRound()
            MiniGameType.SORTING -> resetSorting()
            MiniGameType.PATTERNS -> VoiceOverManager.speak(context, "Find the missing piece to complete the pattern!")
            MiniGameType.HABITS -> VoiceOverManager.speak(context, "Is this habit healthy or unhealthy?")
        }
    }

    Scaffold(
        containerColor = Color(0xFFFFFDF5),
        topBar = {
            if (showTopBar) {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFFFFD54F)
                ),
                navigationIcon = {
                    IconButton(
                        onClick = {
                            soundManager.playPop()
                            onBack()
                        },
                        modifier = Modifier
                            .padding(start = 6.dp)
                            .size(36.dp)
                            .background(Color(0xFFFF8A80), CircleShape)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                },
                title = {
                    Text(
                        text = "Fun Mini-Games",
                        fontWeight = FontWeight.Black,
                        fontSize = 19.sp,
                        color = Color(0xFF1E293B)
                    )
                },
                actions = {
                    // Streak Pill
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFF7A00),
                        modifier = Modifier.padding(end = 6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("🔥", fontSize = 12.sp)
                            Spacer(Modifier.width(2.dp))
                            Text("${currentStreak}d", color = Color.White, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }

                    // Stars Pill
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color.White,
                        modifier = Modifier.padding(end = 6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("⭐", fontSize = 12.sp)
                            Spacer(Modifier.width(2.dp))
                            Text("$currentStars", color = Color(0xFF333333), fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }

                    // Mute Toggle
                    IconButton(onClick = {
                        soundEnabled = !soundEnabled
                        soundManager.setMuted(!soundEnabled)
                    }) {
                        Icon(
                            imageVector = if (soundEnabled) Icons.Default.VolumeUp else Icons.Default.VolumeOff,
                            contentDescription = "Sound",
                            tint = Color(0xFF1E293B)
                        )
                    }

                    // Parents Shield Pill
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFF6EE7B7),
                        modifier = Modifier.padding(end = 8.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Icon(Icons.Default.Security, contentDescription = null, tint = Color(0xFF065F46), modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(3.dp))
                            Text("Parents", color = Color(0xFF065F46), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                    }
                }
            )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .padding(innerPadding)
                .fillMaxSize()
                .background(Color(0xFFFFF9F0))
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.SpaceBetween,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // 1. TOP MINI-GAMES SELECTOR BAR (Matching Screenshots)
                Column(modifier = Modifier.fillMaxWidth()) {
                    LazyRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        itemsIndexed(MiniGameType.values()) { _, type ->
                            val isSelected = activeGame == type
                            Surface(
                                onClick = {
                                    soundManager.playPop()
                                    activeGame = type
                                },
                                shape = RoundedCornerShape(16.dp),
                                color = if (isSelected) Color(0xFFF43F5E) else Color.White,
                                border = BorderStroke(1.dp, if (isSelected) Color(0xFFE11D48) else Color(0xFFE2E8F0)),
                                shadowElevation = if (isSelected) 3.dp else 1.dp
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                                ) {
                                    Text(type.icon, fontSize = 12.sp)
                                    Spacer(Modifier.width(4.dp))
                                    Text(
                                        text = type.title,
                                        fontSize = 11.sp,
                                        fontWeight = if (isSelected) FontWeight.Black else FontWeight.Bold,
                                        color = if (isSelected) Color.White else Color(0xFF334155)
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    // 2. DEDICATED PREV / NEXT GAME NAVIGATION BAR
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFFDA4AF)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 6.dp, vertical = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Button(
                                onClick = {
                                    soundManager.playPop()
                                    val list = MiniGameType.values()
                                    val idx = list.indexOf(activeGame)
                                    activeGame = list[if (idx > 0) idx - 1 else list.lastIndex]
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFF1F2)),
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, Color(0xFFFECDD3)),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text("◀ Prev Game", color = Color(0xFF9F1239), fontWeight = FontWeight.Black, fontSize = 11.sp)
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(activeGame.icon, fontSize = 13.sp)
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    text = activeGame.title,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 12.sp,
                                    color = Color(0xFF881337)
                                )
                            }

                            Button(
                                onClick = {
                                    soundManager.playPop()
                                    val list = MiniGameType.values()
                                    val idx = list.indexOf(activeGame)
                                    activeGame = list[(idx + 1) % list.size]
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF43F5E)),
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text("Next Game ▶", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.sp)
                            }
                        }
                    }

                    if (onOpenBalloonCounting != null) {
                        Spacer(Modifier.height(6.dp))
                        Surface(
                            onClick = {
                                soundManager.playBubblePop(1)
                                onOpenBalloonCounting()
                            },
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFE0F2FE),
                            border = BorderStroke(1.5.dp, Color(0xFF38BDF8)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 12.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text("🎈🫧", fontSize = 18.sp)
                                    Spacer(Modifier.width(8.dp))
                                    Column {
                                        Text(
                                            text = "Balloon Pop & Bubble Counting",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 12.sp,
                                            color = Color(0xFF0369A1)
                                        )
                                        Text(
                                            text = "Pop numbered balloons & rainbow bubbles in order!",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF0284C7)
                                        )
                                    }
                                }
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFF0284C7)
                                ) {
                                    Text(
                                        text = "Play ▶",
                                        color = Color.White,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                    )
                                }
                            }
                        }
                    }
                }

                // 3. MAIN GAMEPLAY CARD CONTAINER (Exact Screenshot 544 & 545 Match)
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(3.dp, when (activeGame) {
                        MiniGameType.ODD_ONE -> Color(0xFFE9D5FF)
                        MiniGameType.SORTING -> Color(0xFF6EE7B7)
                        else -> Color(0xFFFDA4AF)
                    }),
                    shadowElevation = 4.dp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .padding(vertical = 4.dp)
                ) {
                    when (activeGame) {
                        MiniGameType.ODD_ONE -> {
                            // ODD ONE OUT (Exact Screenshot 545 Match)
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(16.dp),
                                verticalArrangement = Arrangement.SpaceBetween,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        text = "Which One Does Not Belong? 🔍",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 18.sp,
                                        color = Color(0xFF1E293B),
                                        textAlign = TextAlign.Center
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        text = "Tap the odd one out:",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF64748B)
                                    )
                                }

                                LazyVerticalGrid(
                                    columns = GridCells.Fixed(2),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(12.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 12.dp)
                                ) {
                                    items(currentOddRound.items) { item ->
                                        val isWrong = wrongOddId == item.id
                                        val isSelected = selectedOddId == item.id
                                        val isOdd = item.id == currentOddRound.oddId

                                        Surface(
                                            onClick = {
                                                if (isOdd) {
                                                    soundManager.playFanfare()
                                                    hapticManager.performSuccessHaptic()
                                                    selectedOddId = item.id
                                                    wrongOddId = null
                                                    onRewardEarned(3)
                                                    VoiceOverManager.speak(context, "Awesome! ${currentOddRound.explanation}")
                                                    coroutineScope.launch {
                                                        delay(1800)
                                                        oddRoundIndex++
                                                        setupOddRound()
                                                    }
                                                } else {
                                                    soundManager.playBoing()
                                                    hapticManager.performWarningHaptic()
                                                    wrongOddId = item.id
                                                    VoiceOverManager.speak(context, "Oops! ${item.name} belongs here. Try again!")
                                                }
                                            },
                                            shape = RoundedCornerShape(16.dp),
                                            color = when {
                                                isSelected -> Color(0xFFD1FAE5)
                                                isWrong -> Color(0xFFFFE4E6)
                                                else -> Color(0xFFF8FAFC)
                                            },
                                            border = BorderStroke(
                                                width = 1.5.dp,
                                                color = when {
                                                    isSelected -> Color(0xFF10B981)
                                                    isWrong -> Color(0xFFF43F5E)
                                                    else -> Color(0xFFE2E8F0)
                                                }
                                            ),
                                            modifier = Modifier.height(64.dp)
                                        ) {
                                            Row(
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.Center,
                                                modifier = Modifier.padding(horizontal = 12.dp)
                                            ) {
                                                Text(item.emoji, fontSize = 24.sp)
                                                Spacer(Modifier.width(8.dp))
                                                Text(
                                                    text = item.name,
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 14.sp,
                                                    color = Color(0xFF1E293B)
                                                )
                                            }
                                        }
                                    }
                                }

                                Text(
                                    text = "Find the odd item to earn golden stars! ⭐",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center
                                )
                            }
                        }

                        MiniGameType.SORTING -> {
                            // FRUIT & VEGGIE SORTING (Exact Screenshot 544 Match)
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.SpaceBetween,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = Color(0xFFECFDF5),
                                        border = BorderStroke(1.dp, Color(0xFFA7F3D0))
                                    ) {
                                        Text(
                                            text = "Item ${sortIndex + 1} of 8",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 11.sp,
                                            color = Color(0xFF047857),
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                        )
                                    }

                                    Text(
                                        text = "Sort into Fruit or Veggie",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF64748B)
                                    )
                                }

                                Text(
                                    text = "Which Basket Does It Belong To?",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 17.sp,
                                    color = Color(0xFF1E293B),
                                    textAlign = TextAlign.Center
                                )

                                // Current Target Item Box
                                Surface(
                                    shape = RoundedCornerShape(20.dp),
                                    color = Color(0xFFFFFBEB),
                                    border = BorderStroke(2.dp, Color(0xFFFDE68A)),
                                    shadowElevation = 2.dp,
                                    modifier = Modifier
                                        .size(110.dp)
                                        .padding(vertical = 4.dp)
                                ) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.Center
                                    ) {
                                        Text(currentSortItem.emoji, fontSize = 44.sp)
                                        Spacer(Modifier.height(4.dp))
                                        Text(
                                            text = currentSortItem.name,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 13.sp,
                                            color = Color(0xFF1E293B)
                                        )
                                    }
                                }

                                // 2 Big Baskets: Red Fruit Basket vs Green Veggie Basket
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    // Fruit Basket (Red Card)
                                    Surface(
                                        onClick = {
                                            if (currentSortItem.category == "fruit") {
                                                soundManager.playFanfare()
                                                hapticManager.performSuccessHaptic()
                                                onRewardEarned(2)
                                                VoiceOverManager.speak(context, "Correct! ${currentSortItem.name} goes into Fruit Basket!")
                                                sortIndex = (sortIndex + 1) % SORTING_ITEMS.size
                                                wrongBasket = null
                                            } else {
                                                soundManager.playBoing()
                                                hapticManager.performWarningHaptic()
                                                wrongBasket = "fruit"
                                                VoiceOverManager.speak(context, "Oops! ${currentSortItem.name} is a veggie!")
                                            }
                                        },
                                        shape = RoundedCornerShape(20.dp),
                                        color = Color(0xFFF43F5E),
                                        shadowElevation = 4.dp,
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(84.dp)
                                    ) {
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Center,
                                            modifier = Modifier.padding(8.dp)
                                        ) {
                                            Text("🍎", fontSize = 20.sp)
                                            Spacer(Modifier.height(2.dp))
                                            Text("Fruit Basket", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color.White)
                                            Text("Sweet Fruits", fontSize = 9.sp, color = Color.White.copy(alpha = 0.8f))
                                        }
                                    }

                                    // Veggie Basket (Green Card)
                                    Surface(
                                        onClick = {
                                            if (currentSortItem.category == "veggie") {
                                                soundManager.playFanfare()
                                                hapticManager.performSuccessHaptic()
                                                onRewardEarned(2)
                                                VoiceOverManager.speak(context, "Correct! ${currentSortItem.name} goes into Veggie Basket!")
                                                sortIndex = (sortIndex + 1) % SORTING_ITEMS.size
                                                wrongBasket = null
                                            } else {
                                                soundManager.playBoing()
                                                hapticManager.performWarningHaptic()
                                                wrongBasket = "veggie"
                                                VoiceOverManager.speak(context, "Oops! ${currentSortItem.name} is a sweet fruit!")
                                            }
                                        },
                                        shape = RoundedCornerShape(20.dp),
                                        color = Color(0xFF10B981),
                                        shadowElevation = 4.dp,
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(84.dp)
                                    ) {
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Center,
                                            modifier = Modifier.padding(8.dp)
                                        ) {
                                            Text("🥦", fontSize = 20.sp)
                                            Spacer(Modifier.height(2.dp))
                                            Text("Veggie Basket", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color.White)
                                            Text("Veggies & Tomato", fontSize = 9.sp, color = Color.White.copy(alpha = 0.8f))
                                        }
                                    }
                                }

                                Text(
                                    text = "Tap the correct basket to sort ${currentSortItem.name}!",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center
                                )
                            }
                        }

                        MiniGameType.BALLOON -> {
                            // BALLOON POPPING
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = Color(0xFFFFF1F2),
                                        border = BorderStroke(1.dp, Color(0xFFFDA4AF))
                                    ) {
                                        Text(
                                            text = "Popped: $poppedCount / 8 🎈",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 12.sp,
                                            color = Color(0xFFBE123C),
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                        )
                                    }

                                    Button(
                                        onClick = {
                                            soundManager.playPop()
                                            resetBalloons()
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                                        shape = RoundedCornerShape(12.dp),
                                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp)
                                    ) {
                                        Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF475569), modifier = Modifier.size(14.dp))
                                        Spacer(Modifier.width(3.dp))
                                        Text("Restart", color = Color(0xFF475569), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                    }
                                }

                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = Color(0xFFF0F9FF),
                                    border = BorderStroke(1.dp, Color(0xFFBAE6FD)),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .padding(vertical = 8.dp)
                                ) {
                                    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                                        val boardW = maxWidth
                                        val boardH = maxHeight

                                        // Pop particle splash bursts
                                        if (balloonBursts.isNotEmpty()) {
                                            Canvas(modifier = Modifier.fillMaxSize()) {
                                                balloonBursts.forEach { burst ->
                                                    val cx = burst.xFraction * size.width
                                                    val cy = burst.yFraction * size.height
                                                    for (i in 0 until 10) {
                                                        val rad = (i / 10f) * (2f * Math.PI.toFloat())
                                                        val dist = 38f + (i % 2) * 16f
                                                        drawCircle(
                                                            color = if (i % 2 == 0) burst.color else Color(0xFFFACC15),
                                                            radius = if (i % 2 == 0) 7f else 5f,
                                                            center = Offset(cx + cos(rad) * dist, cy + sin(rad) * dist)
                                                        )
                                                    }
                                                }
                                            }
                                            balloonBursts.forEach { burst ->
                                                Text(
                                                    text = "Pop ${burst.popNumber}! +1 ⭐",
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 11.sp,
                                                    color = Color(0xFF9F1239),
                                                    modifier = Modifier
                                                        .offset(
                                                            x = (boardW * burst.xFraction - 34.dp).coerceIn(4.dp, boardW - 76.dp),
                                                            y = (boardH * burst.yFraction - 16.dp).coerceIn(4.dp, boardH - 28.dp)
                                                        )
                                                        .clip(RoundedCornerShape(10.dp))
                                                        .background(Color(0xFFFEF3C7))
                                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                                )
                                            }
                                        }

                                        balloons.forEachIndexed { idx, balloon ->
                                            if (!balloon.isPopped) {
                                                val baseColFrac = 0.13f + balloon.colIndex * 0.24f
                                                val swayX = sin(balloonTimeTick + idx * 1.1f) * 0.045f
                                                val xFrac = (baseColFrac + swayX).coerceIn(0.08f, 0.88f)
                                                val yFrac = (balloonYFractions[balloon.id] ?: 0.45f).coerceIn(0.06f, 0.78f)
                                                val xOffset = boardW * xFrac - 24.dp
                                                val yOffset = boardH * yFrac - 24.dp

                                                Box(
                                                    modifier = Modifier
                                                        .offset(x = xOffset, y = yOffset)
                                                        .clickable {
                                                            val nextCount = balloons.count { it.isPopped } + 1
                                                            soundManager.playStarPopBurst(0.95f + nextCount * 0.07f)
                                                            hapticManager.performClickHaptic()
                                                            balloons = balloons.map {
                                                                if (it.id == balloon.id) it.copy(isPopped = true) else it
                                                            }
                                                            val bId = System.currentTimeMillis() + balloon.id
                                                            balloonBursts = balloonBursts + MiniBalloonBurst(
                                                                id = bId,
                                                                xFraction = xFrac,
                                                                yFraction = yFrac,
                                                                color = balloon.color,
                                                                popNumber = nextCount
                                                            )
                                                            coroutineScope.launch {
                                                                delay(650L)
                                                                balloonBursts = balloonBursts.filterNot { it.id == bId }
                                                            }
                                                            onRewardEarned(1)

                                                            if (nextCount >= 8) {
                                                                soundManager.playFanfare()
                                                                hapticManager.performSuccessHaptic()
                                                                showBalloonCelebration = true
                                                                onRewardEarned(5)
                                                                VoiceOverManager.speak(context, "8! All balloons popped! Super star!")
                                                            } else {
                                                                VoiceOverManager.speak(context, "$nextCount!")
                                                            }
                                                        }
                                                ) {
                                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                        Surface(
                                                            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp, bottomStart = 22.dp, bottomEnd = 22.dp),
                                                            color = balloon.color,
                                                            modifier = Modifier
                                                                .size(width = 48.dp, height = 58.dp)
                                                                .shadow(3.dp, RoundedCornerShape(22.dp))
                                                        ) {
                                                            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                                                Text(
                                                                    text = balloon.label,
                                                                    fontWeight = FontWeight.Black,
                                                                    fontSize = if (balloon.label.length <= 1) 18.sp else 14.sp,
                                                                    color = Color.White
                                                                )
                                                            }
                                                        }
                                                        Box(
                                                            modifier = Modifier
                                                                .width(2.dp)
                                                                .height(20.dp)
                                                                .background(Color(0xFF94A3B8))
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }

                                Text(
                                    text = "Tap each floating balloon to pop it! 🎈",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }

                        MiniGameType.DOTS -> {
                            // CONNECT THE DOTS
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Connected: ${connectedDots.size} / 10 ✨",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 12.sp,
                                        color = Color(0xFF0284C7)
                                    )
                                    IconButton(onClick = { resetDots() }, modifier = Modifier.size(28.dp)) {
                                        Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF64748B))
                                    }
                                }

                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = Color(0xFFFAF5FF),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                ) {
                                    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                                        val w = maxWidth
                                        val h = maxHeight

                                        Canvas(modifier = Modifier.fillMaxSize()) {
                                            for (i in 0 until connectedDots.size - 1) {
                                                val d1 = starDots[connectedDots[i] - 1]
                                                val d2 = starDots[connectedDots[i + 1] - 1]
                                                drawLine(
                                                    color = Color(0xFFF59E0B),
                                                    start = Offset(d1.x * size.width, d1.y * size.height),
                                                    end = Offset(d2.x * size.width, d2.y * size.height),
                                                    strokeWidth = 4.dp.toPx(),
                                                    cap = StrokeCap.Round
                                                )
                                            }
                                        }

                                        starDots.forEachIndexed { idx, pt ->
                                            val num = idx + 1
                                            val isConnected = connectedDots.contains(num)
                                            val isWrong = wrongDot == num

                                            Box(
                                                modifier = Modifier
                                                    .offset(x = w * pt.x - 14.dp, y = h * pt.y - 14.dp)
                                                    .size(28.dp)
                                                    .clip(CircleShape)
                                                    .background(
                                                        when {
                                                            isWrong -> Color(0xFFEF4444)
                                                            isConnected -> Color(0xFF10B981)
                                                            else -> Color(0xFF6366F1)
                                                        }
                                                    )
                                                    .clickable {
                                                        val nextExpected = connectedDots.size + 1
                                                        if (num == nextExpected) {
                                                            soundManager.playPop()
                                                            connectedDots = connectedDots + num
                                                            wrongDot = null
                                                            VoiceOverManager.speak(context, num.toString())
                                                            if (connectedDots.size == 10) {
                                                                soundManager.playFanfare()
                                                                dotsCompleted = true
                                                                onRewardEarned(5)
                                                                VoiceOverManager.speak(context, "Magnificent! You drew a shining star!")
                                                            }
                                                        } else {
                                                            soundManager.playBoing()
                                                            wrongDot = num
                                                            VoiceOverManager.speak(context, "Tap number $nextExpected next!")
                                                        }
                                                    },
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(
                                                    text = "$num",
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 11.sp,
                                                    color = Color.White
                                                )
                                            }
                                        }
                                    }
                                }

                                Text(
                                    text = "Tap numbers 1 through 10 in order! ✨",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }

                        MiniGameType.COUNTING -> {
                            // COUNTING APPLES
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.SpaceBetween,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(
                                    text = "How many juicy apples are there?",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color(0xFF1E293B)
                                )

                                Surface(
                                    shape = RoundedCornerShape(20.dp),
                                    color = Color(0xFFFEF2F2),
                                    border = BorderStroke(1.5.dp, Color(0xFFFECACA)),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .padding(vertical = 10.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                        Text(
                                            text = "🍎 ".repeat(targetCount).trim(),
                                            fontSize = 28.sp,
                                            textAlign = TextAlign.Center,
                                            modifier = Modifier.padding(16.dp)
                                        )
                                    }
                                }

                                Text("Tap the correct number:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))

                                Spacer(Modifier.height(8.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    countOptions.forEach { opt ->
                                        val isWrong = wrongCountChoice == opt
                                        Button(
                                            onClick = {
                                                if (opt == targetCount) {
                                                    soundManager.playFanfare()
                                                    onRewardEarned(3)
                                                    VoiceOverManager.speak(context, "Awesome! There are $opt apples!")
                                                    coroutineScope.launch {
                                                        delay(1600)
                                                        setupCountingRound()
                                                    }
                                                } else {
                                                    soundManager.playBoing()
                                                    wrongCountChoice = opt
                                                    VoiceOverManager.speak(context, "Oops! That is $opt. Try again!")
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = if (isWrong) Color(0xFFEF4444) else Color(0xFF0284C7)
                                            ),
                                            shape = RoundedCornerShape(14.dp),
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("$opt", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color.White)
                                        }
                                    }
                                }
                            }
                        }

                        MiniGameType.MATH -> {
                            // SIMPLE MATH
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.SpaceBetween,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(
                                    text = "Simple Math Addition",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color(0xFF1E293B)
                                )

                                Surface(
                                    shape = RoundedCornerShape(20.dp),
                                    color = Color(0xFFEFF6FF),
                                    border = BorderStroke(1.5.dp, Color(0xFFBFDBFE)),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .padding(vertical = 10.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                        Text(
                                            text = "$mathA + $mathB = ?",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 36.sp,
                                            color = Color(0xFF1D4ED8)
                                        )
                                    }
                                }

                                Text("Pick the answer:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))

                                Spacer(Modifier.height(8.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    mathOptions.forEach { opt ->
                                        val isWrong = wrongMathChoice == opt
                                        Button(
                                            onClick = {
                                                val ans = mathA + mathB
                                                if (opt == ans) {
                                                    soundManager.playFanfare()
                                                    onRewardEarned(3)
                                                    VoiceOverManager.speak(context, "Correct! The answer is $opt! Super math star!")
                                                    coroutineScope.launch {
                                                        delay(1600)
                                                        setupMathRound()
                                                    }
                                                } else {
                                                    soundManager.playBoing()
                                                    wrongMathChoice = opt
                                                    VoiceOverManager.speak(context, "Oops! Not $opt. Try again!")
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = if (isWrong) Color(0xFFEF4444) else Color(0xFF9333EA)
                                            ),
                                            shape = RoundedCornerShape(14.dp),
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("$opt", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color.White)
                                        }
                                    }
                                }
                            }
                        }

                        else -> {
                            // PATTERNS / HABITS
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.SpaceBetween,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(
                                    text = activeGame.title,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 16.sp,
                                    color = Color(0xFF1E293B)
                                )

                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = Color(0xFFFAF5FF),
                                    border = BorderStroke(1.dp, Color(0xFFE9D5FF)),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .padding(vertical = 10.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                            Text(activeGame.icon, fontSize = 54.sp)
                                            Spacer(Modifier.height(8.dp))
                                            Text(
                                                text = "Tap to solve and earn stars!",
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFF7E22CE)
                                            )
                                        }
                                    }
                                }

                                Button(
                                    onClick = {
                                        soundManager.playFanfare()
                                        onRewardEarned(3)
                                        VoiceOverManager.speak(context, "Super learning star!")
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF43F5E)),
                                    shape = RoundedCornerShape(16.dp),
                                    modifier = Modifier.fillMaxWidth(0.7f)
                                ) {
                                    Text("Claim Stars ⭐ (+3)", color = Color.White, fontWeight = FontWeight.Black)
                                }
                            }
                        }
                    }
                }

                // 4. BOTTOM MOTIVATION TIP (Matching Screenshots)
                Text(
                    text = "Play fun learning mini-games and collect golden stars! 🌟",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF64748B),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(bottom = 12.dp)
                )
            }

            // 5. BALLOONS CELEBRATION WIN MODAL
            if (showBalloonCelebration) {
                Surface(
                    color = Color.Black.copy(alpha = 0.5f),
                    modifier = Modifier.fillMaxSize()
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                        Surface(
                            shape = RoundedCornerShape(24.dp),
                            color = Color.White,
                            border = BorderStroke(3.dp, Color(0xFFF43F5E)),
                            shadowElevation = 8.dp,
                            modifier = Modifier
                                .fillMaxWidth(0.85f)
                                .padding(16.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text("🎈", fontSize = 48.sp)
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    text = "All Balloons Popped!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 20.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = "Super popping reflexes! (+5 ⭐)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = Color(0xFF059669),
                                    textAlign = TextAlign.Center
                                )
                                Spacer(Modifier.height(16.dp))
                                Button(
                                    onClick = { resetBalloons() },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF43F5E)),
                                    shape = RoundedCornerShape(14.dp)
                                ) {
                                    Icon(Icons.Default.Refresh, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("Pop Again ▶", color = Color.White, fontWeight = FontWeight.Black)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
