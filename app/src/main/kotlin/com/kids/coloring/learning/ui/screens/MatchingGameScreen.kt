package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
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
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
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
// 1. DATA MODELS & 10 RICH MATCHING CATEGORIES (Matching Screenshot 456)
// =============================================================================

enum class MatchingCategoryKey {
    BABY,
    HOME,
    SHADOW,
    UPPER_LOWER,
    NUMBER_QTY,
    FRUIT_NAME,
    SHAPE_OUTLINE,
    OBJECT_COLOR,
    VEHICLE_LOCATION,
    ANIMAL_SOUND
}

data class MatchPair(
    val id: String,
    val leftText: String,
    val leftIcon: String,
    val rightText: String,
    val rightIcon: String,
    val speakLeft: String,
    val speakRight: String,
    val isShadowItem: Boolean = false
)

data class MatchingCategoryData(
    val key: MatchingCategoryKey,
    val title: String,
    val subtitle: String,
    val badgeBg: Color,
    val borderColor: Color,
    val isHot: Boolean = false,
    val pairs: List<MatchPair>
)

val MATCHING_CATEGORIES_DB: Map<MatchingCategoryKey, MatchingCategoryData> = mapOf(
    MatchingCategoryKey.BABY to MatchingCategoryData(
        key = MatchingCategoryKey.BABY,
        title = "Animal to Baby",
        subtitle = "Match mommies to cute...",
        badgeBg = Color(0xFFF0F9FF),
        borderColor = Color(0xFF54C8F5),
        pairs = listOf(
            MatchPair("cow", "Cow Mommy", "🐮", "Baby Calf", "🐄", "Cow Mommy", "Baby Calf"),
            MatchPair("dog", "Dog", "🐶", "Little Puppy", "🐕", "Dog", "Puppy"),
            MatchPair("cat", "Cat", "🐱", "Sweet Kitten", "🐈", "Cat", "Kitten"),
            MatchPair("kangaroo", "Kangaroo", "🦘", "Tiny Joey", "🦘", "Kangaroo", "Joey"),
            MatchPair("sheep", "Sheep", "🐑", "Fluffy Lamb", "🐑", "Sheep", "Lamb"),
            MatchPair("duck", "Mother Duck", "🦆", "Baby Duckling", "🐥", "Mother Duck", "Baby Duckling")
        )
    ),
    MatchingCategoryKey.HOME to MatchingCategoryData(
        key = MatchingCategoryKey.HOME,
        title = "Animal to Home",
        subtitle = "Where does each animal live?",
        badgeBg = Color(0xFFFFFBEB),
        borderColor = Color(0xFFFFA000),
        pairs = listOf(
            MatchPair("cow_barn", "Farm Cow", "🐮", "Red Barn", "🏡", "Cow", "Red Barn"),
            MatchPair("bee", "Honeybee", "🐝", "Beehive", "🍯", "Honeybee", "Beehive"),
            MatchPair("bird", "Robin Bird", "🐦", "Tree Nest", "🪺", "Bird", "Cozy Nest"),
            MatchPair("dog_house", "Puppy Dog", "🐶", "Doghouse", "🏠", "Dog", "Doghouse"),
            MatchPair("bear", "Brown Bear", "🐻", "Cave", "⛰️", "Bear", "Mountain Cave"),
            MatchPair("fish", "Goldfish", "🐟", "Fish Bowl", "🫧", "Fish", "Fish Bowl")
        )
    ),
    MatchingCategoryKey.SHADOW to MatchingCategoryData(
        key = MatchingCategoryKey.SHADOW,
        title = "Shadow Matching",
        subtitle = "Find the matching dark...",
        badgeBg = Color(0xFFFAF5FF),
        borderColor = Color(0xFFB9A2FF),
        isHot = true,
        pairs = listOf(
            MatchPair("elephant", "Elephant", "elephant", "Shadow ?", "elephant", "Elephant", "Elephant Shadow", isShadowItem = true),
            MatchPair("lion", "Lion", "lion", "Shadow ?", "lion", "Lion", "Lion Shadow", isShadowItem = true),
            MatchPair("rocket", "Rocket", "rocket", "Shadow ?", "rocket", "Rocket", "Rocket Shadow", isShadowItem = true),
            MatchPair("apple", "Red Apple", "apple", "Shadow ?", "apple", "Red Apple", "Apple Shadow", isShadowItem = true),
            MatchPair("car", "Car", "car", "Shadow ?", "car", "Car", "Car Shadow", isShadowItem = true),
            MatchPair("butterfly", "Butterfly", "butterfly", "Shadow ?", "butterfly", "Butterfly", "Butterfly Shadow", isShadowItem = true)
        )
    ),
    MatchingCategoryKey.UPPER_LOWER to MatchingCategoryData(
        key = MatchingCategoryKey.UPPER_LOWER,
        title = "Letters Matching",
        subtitle = "Match Big A to Small a!",
        badgeBg = Color(0xFFFFF1F2),
        borderColor = Color(0xFFFF817A),
        pairs = listOf(
            MatchPair("A", "Capital A", "A", "Small a", "a", "Big A", "Little a"),
            MatchPair("B", "Capital B", "B", "Small b", "b", "Big B", "Little b"),
            MatchPair("G", "Capital G", "G", "Small g", "g", "Big G", "Little g"),
            MatchPair("R", "Capital R", "R", "Small r", "r", "Big R", "Little r"),
            MatchPair("M", "Capital M", "M", "Small m", "m", "Big M", "Little m"),
            MatchPair("Q", "Capital Q", "Q", "Small q", "q", "Big Q", "Little q")
        )
    ),
    MatchingCategoryKey.NUMBER_QTY to MatchingCategoryData(
        key = MatchingCategoryKey.NUMBER_QTY,
        title = "Numbers Matching",
        subtitle = "Count objects and match the..",
        badgeBg = Color(0xFFFEFCE8),
        borderColor = Color(0xFFFFD65A),
        pairs = listOf(
            MatchPair("1", "Number 1", "1", "One Star", "⭐", "One", "One Star"),
            MatchPair("2", "Number 2", "2", "Two Hearts", "❤️❤️", "Two", "Two Hearts"),
            MatchPair("3", "Number 3", "3", "Three Apples", "🍎🍎🍎", "Three", "Three Apples"),
            MatchPair("4", "Number 4", "4", "Four Balloons", "🎈🎈🎈🎈", "Four", "Four Balloons"),
            MatchPair("5", "Number 5", "5", "Five Flowers", "🌸🌸🌸🌸🌸", "Five", "Five Flowers"),
            MatchPair("6", "Number 6", "6", "Six Fish", "🐟🐟🐟🐟🐟🐟", "Six", "Six Fish")
        )
    ),
    MatchingCategoryKey.FRUIT_NAME to MatchingCategoryData(
        key = MatchingCategoryKey.FRUIT_NAME,
        title = "Fruits & Veggies",
        subtitle = "Tomato is a vegetable in our..",
        badgeBg = Color(0xFFECFDF5),
        borderColor = Color(0xFF73DDB3),
        pairs = listOf(
            MatchPair("tomato", "Tomato", "🍅", "Fresh Veggie", "🥦", "Tomato", "Tomato is a vegetable in our kitchen!"),
            MatchPair("apple", "Apple", "🍎", "Sweet Fruit", "🍎", "Apple", "Sweet Apple"),
            MatchPair("carrot", "Carrot", "🥕", "Crunchy Veggie", "🥕", "Carrot", "Crunchy Carrot"),
            MatchPair("banana", "Banana", "🍌", "Sweet Fruit", "🍌", "Banana", "Sweet Banana"),
            MatchPair("broccoli", "Broccoli", "🥦", "Green Veggie", "🥦", "Broccoli", "Green Broccoli"),
            MatchPair("watermelon", "Watermelon", "🍉", "Juicy Fruit", "🍉", "Watermelon", "Juicy Watermelon")
        )
    ),
    MatchingCategoryKey.SHAPE_OUTLINE to MatchingCategoryData(
        key = MatchingCategoryKey.SHAPE_OUTLINE,
        title = "Shapes to Outlines",
        subtitle = "Match shapes to real objects!",
        badgeBg = Color(0xFFECFEFF),
        borderColor = Color(0xFF54C8F5),
        pairs = listOf(
            MatchPair("circle", "Circle", "⭕", "Donut", "🍩", "Circle", "Round Donut"),
            MatchPair("square", "Square", "⏹️", "Gift Box", "🎁", "Square", "Gift Box"),
            MatchPair("triangle", "Triangle", "🔺", "Pizza Slice", "🍕", "Triangle", "Pizza Slice"),
            MatchPair("star", "Star", "⭐", "Starfish", "🌟", "Star", "Starfish"),
            MatchPair("heart", "Heart", "❤️", "Card", "💌", "Heart", "Heart Card"),
            MatchPair("crescent", "Crescent", "🌙", "Banana", "🍌", "Crescent", "Banana")
        )
    ),
    MatchingCategoryKey.OBJECT_COLOR to MatchingCategoryData(
        key = MatchingCategoryKey.OBJECT_COLOR,
        title = "Object to Color",
        subtitle = "What color is each object?",
        badgeBg = Color(0xFFFDF2F8),
        borderColor = Color(0xFFB9A2FF),
        pairs = listOf(
            MatchPair("red", "Strawberry", "🍓", "Red Color", "🔴", "Strawberry", "Red"),
            MatchPair("blue", "Ocean Wave", "🌊", "Blue Color", "🔵", "Ocean Wave", "Blue"),
            MatchPair("yellow", "Sun", "☀️", "Yellow Color", "🟡", "Bright Sun", "Yellow"),
            MatchPair("green", "Frog", "🐸", "Green Color", "🟢", "Little Frog", "Green"),
            MatchPair("orange", "Carrot", "🥕", "Orange Color", "🟠", "Orange Carrot", "Orange"),
            MatchPair("purple", "Grapes", "🍇", "Purple Color", "🟣", "Grapes", "Purple")
        )
    ),
    MatchingCategoryKey.VEHICLE_LOCATION to MatchingCategoryData(
        key = MatchingCategoryKey.VEHICLE_LOCATION,
        title = "Vehicle to Location",
        subtitle = "Where does each vehicle travel?",
        badgeBg = Color(0xFFEFF6FF),
        borderColor = Color(0xFF54C8F5),
        pairs = listOf(
            MatchPair("airplane", "Airplane", "✈️", "Sky Clouds", "☁️", "Airplane", "Sky Clouds"),
            MatchPair("boat", "Sailboat", "⛵", "Ocean Waves", "🌊", "Sailboat", "Ocean Waves"),
            MatchPair("train", "Train", "🚂", "Railroad Track", "🛤️", "Train", "Railroad Track"),
            MatchPair("car", "Car", "🚗", "City Road", "🛣️", "Car", "City Road"),
            MatchPair("rocket", "Rocket", "🚀", "Outer Space", "🌌", "Rocket", "Outer Space"),
            MatchPair("sub", "Submarine", "🤿", "Deep Ocean", "🐠", "Submarine", "Deep Ocean")
        )
    ),
    MatchingCategoryKey.ANIMAL_SOUND to MatchingCategoryData(
        key = MatchingCategoryKey.ANIMAL_SOUND,
        title = "Animal to Sound",
        subtitle = "What sound does each animal make?",
        badgeBg = Color(0xFFECFDF5),
        borderColor = Color(0xFF73DDB3),
        pairs = listOf(
            MatchPair("cow", "Cow", "🐮", "\"Moo! Moo!\"", "📢", "Cow", "Moo Moo"),
            MatchPair("dog", "Dog", "🐶", "\"Woof! Woof!\"", "📢", "Dog", "Woof Woof"),
            MatchPair("cat", "Cat", "🐱", "\"Meow! Meow!\"", "📢", "Cat", "Meow Meow"),
            MatchPair("duck", "Duck", "🦆", "\"Quack! Quack!\"", "📢", "Duck", "Quack Quack"),
            MatchPair("lion", "Lion", "🦁", "\"Roar!\"", "📢", "Lion", "Roar"),
            MatchPair("sheep", "Sheep", "🐑", "\"Baa! Baa!\"", "📢", "Sheep", "Baa Baa")
        )
    )
)

val SHOWCASE_FEATURED_KEYS = listOf(
    MatchingCategoryKey.BABY,
    MatchingCategoryKey.HOME,
    MatchingCategoryKey.SHADOW,
    MatchingCategoryKey.UPPER_LOWER,
    MatchingCategoryKey.NUMBER_QTY,
    MatchingCategoryKey.FRUIT_NAME
)

val MORE_EDUCATIONAL_KEYS = listOf(
    MatchingCategoryKey.SHAPE_OUTLINE to ("Shape..." to "🔺"),
    MatchingCategoryKey.OBJECT_COLOR to ("Objec..." to "🎨"),
    MatchingCategoryKey.VEHICLE_LOCATION to ("Vehic..." to "🚀"),
    MatchingCategoryKey.ANIMAL_SOUND to ("Anim..." to "🎵")
)

// =============================================================================
// 2. MAIN SCREEN COMPOSABLE
// =============================================================================

@Composable
fun MatchingGameScreen(
    onBack: () -> Unit = {},
    streakDays: Int = 1,
    starsCount: Int = 80,
    onReward: (Int) -> Unit = {},
    onRewardEarned: (Int) -> Unit = onReward,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val hapticManager = remember { HapticManager.getInstance(context) }
    val coroutineScope = rememberCoroutineScope()

    var isPlaying by remember { mutableStateOf(false) }
    var activeKey by remember { mutableStateOf(MatchingCategoryKey.SHADOW) }
    var difficultyPairs by remember { mutableIntStateOf(4) } // 3, 4, or 6
    var soundEnabled by remember { mutableStateOf(true) }

    // Gameplay active round state
    var leftItems by remember { mutableStateOf<List<MatchPair>>(emptyList()) }
    var rightItems by remember { mutableStateOf<List<MatchPair>>(emptyList()) }
    var selectedLeftId by remember { mutableStateOf<String?>(null) }
    var selectedRightId by remember { mutableStateOf<String?>(null) }
    var matchedIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var wrongRightId by remember { mutableStateOf<String?>(null) }
    var showWinCelebration by remember { mutableStateOf(false) }

    fun startRound(key: MatchingCategoryKey, count: Int = difficultyPairs) {
        activeKey = key
        difficultyPairs = count
        val cat = MATCHING_CATEGORIES_DB[key] ?: return
        val chosen = cat.pairs.shuffled().take(count)
        leftItems = chosen
        rightItems = chosen.shuffled()
        selectedLeftId = null
        selectedRightId = null
        wrongRightId = null
        matchedIds = emptySet()
        showWinCelebration = false
        isPlaying = true

        if (key == MatchingCategoryKey.SHADOW) {
            VoiceOverManager.speak(context, "Shadow Matching! Tap any colorful picture or dark silhouette to make a match!")
        } else {
            VoiceOverManager.speak(context, "Match ${cat.title}!")
        }
    }

    fun checkMatch(leftId: String, rightId: String) {
        if (leftId == rightId) {
            // Correct match!
            soundManager.playGiggleChime()
            hapticManager.performSuccessHaptic()
            val newMatched = matchedIds + leftId
            matchedIds = newMatched
            selectedLeftId = null
            selectedRightId = null
            wrongRightId = null

            val item = leftItems.find { it.id == leftId }
            if (activeKey == MatchingCategoryKey.SHADOW) {
                VoiceOverManager.speak(context, "Super! You matched the ${item?.speakLeft ?: "picture"} with its shadow!")
            } else if (leftId == "tomato") {
                VoiceOverManager.speak(context, "Yes! Fresh Tomato is a healthy vegetable in our kitchen!")
            } else {
                VoiceOverManager.speak(context, "Yes! ${item?.speakLeft ?: ""} matches!")
            }

            onRewardEarned(2)

            if (newMatched.size == leftItems.size) {
                // Round Win!
                soundManager.playMissionCompleteCheer()
                hapticManager.performSuccessHaptic()
                showWinCelebration = true
                onRewardEarned(5)
            }
        } else {
            // Wrong match
            soundManager.playCartoonBoing()
            hapticManager.performErrorHaptic()
            wrongRightId = rightId
            VoiceOverManager.speak(context, "Oops! Not quite that one. Try another match!")
            coroutineScope.launch {
                delay(900)
                wrongRightId = null
            }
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
                            if (isPlaying) {
                                isPlaying = false
                            } else {
                                onBack()
                            }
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
                        text = "Matching Game",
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
                            Text("${streakDays}d", color = Color.White, fontWeight = FontWeight.Black, fontSize = 12.sp)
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
                            Text("$starsCount", color = Color(0xFF333333), fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }

                    // Sound Toggle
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

                    // Parents Gate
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
            if (!isPlaying) {
                // =============================================================
                // VIEW 1: CATEGORY SELECTION MENU (EXACT SCREENSHOT 456 MATCH)
                // =============================================================
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                ) {
                    // Sub Header Yellow Banner matching screenshot
                    Surface(
                        color = Color(0xFFFFD65A),
                        border = BorderStroke(2.dp, Color(0xFFFBBF24)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            IconButton(
                                onClick = {
                                    soundManager.playPop()
                                    onBack()
                                },
                                modifier = Modifier
                                    .size(38.dp)
                                    .background(Color.White, CircleShape)
                                    .border(1.5.dp, Color(0xFFF59E0B), CircleShape)
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                    contentDescription = "Back",
                                    tint = Color(0xFF78350F)
                                )
                            }

                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = "Matching Games",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 19.sp,
                                        color = Color(0xFF451A03)
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Text("✨", fontSize = 16.sp)
                                }
                                Text(
                                    text = "Find pairs & learn!",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 11.sp,
                                    color = Color(0xFF78350F)
                                )
                            }

                            // Star Rating Pill
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.5.dp, Color(0xFFF59E0B))
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                ) {
                                    Text("⭐", fontSize = 12.sp)
                                    Spacer(Modifier.width(3.dp))
                                    Text("9/10", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF451A03))
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(14.dp))

                    // Title Header
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "Choose a Game!",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF1E293B)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "Tap any card to play and earn shiny golden stars!",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF64748B)
                        )
                    }

                    Spacer(Modifier.height(14.dp))

                    // 6 FEATURED CARDS GRID (2 COLUMNS x 3 ROWS)
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        val pairsList = SHOWCASE_FEATURED_KEYS.chunked(2)
                        pairsList.forEach { rowKeys ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                rowKeys.forEach { key ->
                                    val cat = MATCHING_CATEGORIES_DB[key] ?: return@forEach
                                    FeaturedGameCard(
                                        category = cat,
                                        modifier = Modifier.weight(1f),
                                        onClick = {
                                            soundManager.playPop()
                                            startRound(key, 4)
                                        }
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(16.dp))

                    // MORE EDUCATIONAL MATCHING SECTION
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "More Educational Matching:",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF475569)
                        )

                        Spacer(Modifier.height(8.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            MORE_EDUCATIONAL_KEYS.forEach { (key, pair) ->
                                val (label, icon) = pair
                                Surface(
                                    onClick = {
                                        soundManager.playPop()
                                        startRound(key, 4)
                                    },
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                    shadowElevation = 1.dp,
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center,
                                        modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp)
                                    ) {
                                        Text(icon, fontSize = 13.sp)
                                        Spacer(Modifier.width(3.dp))
                                        Text(
                                            text = label,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 10.sp,
                                            color = Color(0xFF1E293B),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(16.dp))

                    // Tip Footer
                    Text(
                        text = "Match correctly to earn bonus stars! ⭐",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 20.dp)
                    )
                }
            } else {
                // =============================================================
                // VIEW 2: INTERACTIVE MATCHING GAMEPLAY BOARD
                // =============================================================
                val cat = MATCHING_CATEGORIES_DB[activeKey] ?: return@Box
                val isShadowMode = activeKey == MatchingCategoryKey.SHADOW

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    // Gameplay Sub-Header Bar
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Button(
                            onClick = {
                                soundManager.playPop()
                                isPlaying = false
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.5.dp, Color(0xFFCBD5E1)),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null, tint = Color(0xFF334155), modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("All Games", color = Color(0xFF334155), fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }

                        // Title with speaker button
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White,
                            border = BorderStroke(1.5.dp, Color(0xFF54C8F5))
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text(cat.title, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF1E293B))
                                Spacer(Modifier.width(4.dp))
                                IconButton(
                                    onClick = {
                                        if (isShadowMode) {
                                            VoiceOverManager.speak(context, "Shadow Matching! Tap a colorful picture on the left, then find its dark silhouette on the right!")
                                        } else {
                                            VoiceOverManager.speak(context, "Match ${cat.title}!")
                                        }
                                    },
                                    modifier = Modifier.size(22.dp)
                                ) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = null, tint = Color(0xFF0284C7), modifier = Modifier.size(14.dp))
                                }
                            }
                        }

                        // Shuffle Button
                        Button(
                            onClick = {
                                soundManager.playPop()
                                startRound(activeKey, difficultyPairs)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.5.dp, Color(0xFFCBD5E1)),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF475569), modifier = Modifier.size(15.dp))
                            Spacer(Modifier.width(3.dp))
                            Text("Shuffle", color = Color(0xFF475569), fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }

                    Spacer(Modifier.height(8.dp))

                    // Next/Prev Game Switcher
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFF54C8F5)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 8.dp, vertical = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            val keys = MatchingCategoryKey.values().toList()
                            val currentIndex = keys.indexOf(activeKey)

                            TextButton(
                                onClick = {
                                    soundManager.playPop()
                                    val prevIndex = if (currentIndex > 0) currentIndex - 1 else keys.lastIndex
                                    startRound(keys[prevIndex], difficultyPairs)
                                }
                            ) {
                                Text("◀ Prev Game", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color(0xFF0284C7))
                            }

                            Text(
                                text = cat.title,
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFF1E293B)
                            )

                            Button(
                                onClick = {
                                    soundManager.playPop()
                                    val nextIndex = (currentIndex + 1) % keys.size
                                    startRound(keys[nextIndex], difficultyPairs)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7)),
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text("Next Game ▶", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color.White)
                            }
                        }
                    }

                    Spacer(Modifier.height(8.dp))

                    // Difficulty selector + Match counter
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Pairs: ", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Color(0xFF64748B))
                            listOf(3, 4, 6).forEach { cnt ->
                                val isSelected = difficultyPairs == cnt
                                Surface(
                                    onClick = {
                                        soundManager.playPop()
                                        startRound(activeKey, cnt)
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (isSelected) Color(0xFFFFD65A) else Color.White,
                                    border = BorderStroke(1.dp, if (isSelected) Color(0xFFF59E0B) else Color(0xFFCBD5E1)),
                                    modifier = Modifier.padding(end = 4.dp)
                                ) {
                                    Text(
                                        text = "$cnt",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = if (isSelected) Color(0xFF78350F) else Color(0xFF475569),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                    )
                                }
                            }
                        }

                        // Progress Badge
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFECFDF5),
                            border = BorderStroke(1.dp, Color(0xFFA7F3D0))
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text("⭐", fontSize = 11.sp)
                                Spacer(Modifier.width(3.dp))
                                Text(
                                    "${matchedIds.size} / ${leftItems.size}",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF047857)
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    // INTERACTIVE MATCHING BOARD
                    Surface(
                        shape = RoundedCornerShape(24.dp),
                        color = Color.White,
                        border = BorderStroke(3.dp, Color(0xFF54C8F5)),
                        shadowElevation = 3.dp,
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            // Left Column (Items / Pictures)
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = "1. Tap picture:",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )

                                leftItems.forEach { item ->
                                    val isMatched = matchedIds.contains(item.id)
                                    val isSelected = selectedLeftId == item.id

                                    MatchingCardItem(
                                        text = item.leftText,
                                        icon = item.leftIcon,
                                        isShadowMode = isShadowMode,
                                        isSilhouette = false,
                                        isMatched = isMatched,
                                        isSelected = isSelected,
                                        isWrong = false,
                                        modifier = Modifier.weight(1f),
                                        onClick = {
                                            if (!isMatched) {
                                                soundManager.playPop()
                                                if (selectedRightId != null) {
                                                    checkMatch(item.id, selectedRightId!!)
                                                } else {
                                                    selectedLeftId = item.id
                                                    VoiceOverManager.speak(context, item.speakLeft)
                                                }
                                            }
                                        }
                                    )
                                }
                            }

                            // Right Column (Matches / Shadows)
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = if (isShadowMode) "2. Find shadow:" else "2. Find match:",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )

                                rightItems.forEach { item ->
                                    val isMatched = matchedIds.contains(item.id)
                                    val isSelected = selectedRightId == item.id
                                    val isWrong = wrongRightId == item.id

                                    MatchingCardItem(
                                        text = if (isShadowMode) (if (isMatched) "${item.speakLeft} Shadow" else "Shadow ?") else item.rightText,
                                        icon = item.rightIcon,
                                        isShadowMode = isShadowMode,
                                        isSilhouette = isShadowMode && !isMatched,
                                        isMatched = isMatched,
                                        isSelected = isSelected,
                                        isWrong = isWrong,
                                        modifier = Modifier.weight(1f),
                                        onClick = {
                                            if (!isMatched) {
                                                soundManager.playPop()
                                                if (selectedLeftId != null) {
                                                    checkMatch(selectedLeftId!!, item.id)
                                                } else {
                                                    selectedRightId = item.id
                                                    VoiceOverManager.speak(context, if (isShadowMode) "Find its colorful picture!" else item.speakRight)
                                                }
                                            }
                                        }
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(8.dp))

                    // Motivation Tip
                    Text(
                        text = "Tap an item on the left, then tap its matching friend on the right! 💡",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // =================================================================
            // CELEBRATION WIN DIALOG
            // =================================================================
            if (showWinCelebration) {
                Surface(
                    color = Color.Black.copy(alpha = 0.5f),
                    modifier = Modifier.fillMaxSize()
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                        Surface(
                            shape = RoundedCornerShape(24.dp),
                            color = Color.White,
                            border = BorderStroke(3.dp, Color(0xFFF59E0B)),
                            shadowElevation = 8.dp,
                            modifier = Modifier
                                .fillMaxWidth(0.85f)
                                .padding(16.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text("🎉", fontSize = 48.sp)
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    text = "Matching Round Won!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 20.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = "Splendid! You matched all items correctly! (+5 ⭐)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = Color(0xFF059669),
                                    textAlign = TextAlign.Center
                                )
                                Spacer(Modifier.height(16.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Button(
                                        onClick = {
                                            showWinCelebration = false
                                            isPlaying = false
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF1F5F9)),
                                        shape = RoundedCornerShape(14.dp)
                                    ) {
                                        Text("All Games", color = Color(0xFF475569), fontWeight = FontWeight.Black)
                                    }

                                    Button(
                                        onClick = {
                                            showWinCelebration = false
                                            startRound(activeKey, difficultyPairs)
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7)),
                                        shape = RoundedCornerShape(14.dp)
                                    ) {
                                        Text("Play Again ▶", color = Color.White, fontWeight = FontWeight.Black)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// =============================================================================
// 3. SHOWCASE FEATURED GAME CARD (Matching Screenshot 456 Grid)
// =============================================================================

@Composable
fun FeaturedGameCard(
    category: MatchingCategoryData,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(22.dp),
        color = Color.White,
        border = BorderStroke(3.dp, category.borderColor),
        shadowElevation = 2.dp,
        modifier = modifier.fillMaxWidth()
    ) {
        Box(modifier = Modifier.padding(10.dp)) {
            // HOT badge for Shadow Matching
            if (category.isHot) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = Color(0xFF9333EA),
                    modifier = Modifier.align(Alignment.TopEnd)
                ) {
                    Text(
                        text = "HOT ⭐",
                        color = Color.White,
                        fontWeight = FontWeight.Black,
                        fontSize = 8.sp,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                Spacer(Modifier.height(4.dp))

                // Card Preview Box
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = category.badgeBg,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(58.dp)
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                        when (category.key) {
                            MatchingCategoryKey.SHADOW -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Canvas(modifier = Modifier.size(28.dp)) {
                                        drawVectorIconArt("elephant", isShadow = false)
                                    }
                                    Spacer(Modifier.width(4.dp))
                                    Text("➔", fontSize = 11.sp, color = Color(0xFF94A3B8))
                                    Spacer(Modifier.width(4.dp))
                                    Surface(
                                        shape = RoundedCornerShape(8.dp),
                                        color = Color(0xFFF1F5F9),
                                        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                        modifier = Modifier.size(28.dp)
                                    ) {
                                        Canvas(modifier = Modifier.fillMaxSize()) {
                                            drawVectorIconArt("elephant", isShadow = true)
                                        }
                                    }
                                }
                            }

                            MatchingCategoryKey.BABY -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Text("🐮", fontSize = 20.sp)
                                    Spacer(Modifier.width(4.dp))
                                    Text("➔", fontSize = 11.sp, color = Color(0xFF94A3B8))
                                    Spacer(Modifier.width(4.dp))
                                    Text("🐄", fontSize = 18.sp)
                                }
                            }

                            MatchingCategoryKey.HOME -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Text("🐮", fontSize = 20.sp)
                                    Spacer(Modifier.width(4.dp))
                                    Text("➔", fontSize = 11.sp, color = Color(0xFF94A3B8))
                                    Spacer(Modifier.width(4.dp))
                                    Text("🏡", fontSize = 18.sp)
                                }
                            }

                            MatchingCategoryKey.UPPER_LOWER -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(24.dp)
                                            .background(Color(0xFFEF4444), CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text("A", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                    }
                                    Spacer(Modifier.width(4.dp))
                                    Text("➔", fontSize = 11.sp, color = Color(0xFF94A3B8))
                                    Spacer(Modifier.width(4.dp))
                                    Box(
                                        modifier = Modifier
                                            .size(24.dp)
                                            .background(Color(0xFF38BDF8), CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text("a", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                    }
                                }
                            }

                            MatchingCategoryKey.NUMBER_QTY -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Text("3", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color(0xFF0284C7))
                                    Spacer(Modifier.width(4.dp))
                                    Text("➔", fontSize = 11.sp, color = Color(0xFF94A3B8))
                                    Spacer(Modifier.width(4.dp))
                                    Text("🍎🍎", fontSize = 11.sp)
                                }
                            }

                            MatchingCategoryKey.FRUIT_NAME -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Text("🍎", fontSize = 18.sp)
                                    Spacer(Modifier.width(4.dp))
                                    Text("+", fontSize = 12.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Black)
                                    Spacer(Modifier.width(4.dp))
                                    Text("🥕", fontSize = 18.sp)
                                }
                            }

                            else -> {
                                Text("✨", fontSize = 22.sp)
                            }
                        }
                    }
                }

                Spacer(Modifier.height(8.dp))

                // Title
                Text(
                    text = category.title,
                    fontWeight = FontWeight.Black,
                    fontSize = 13.sp,
                    color = Color(0xFF1E293B),
                    textAlign = TextAlign.Center
                )

                Spacer(Modifier.height(2.dp))

                // Subtitle
                Text(
                    text = category.subtitle,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF64748B),
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

// =============================================================================
// 4. MATCHING CARD ITEM (Left or Right Column Card)
// =============================================================================

@Composable
fun MatchingCardItem(
    text: String,
    icon: String,
    isShadowMode: Boolean,
    isSilhouette: Boolean,
    isMatched: Boolean,
    isSelected: Boolean,
    isWrong: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val bgColor = when {
        isWrong -> Color(0xFFFEE2E2)
        isMatched -> Color(0xFFD1FAE5)
        isSelected -> Color(0xFFE0F2FE)
        else -> Color.White
    }

    val borderColor = when {
        isWrong -> Color(0xFFEF4444)
        isMatched -> Color(0xFF10B981)
        isSelected -> Color(0xFF0284C7)
        else -> Color(0xFFE2E8F0)
    }

    var popBounce by remember(isMatched) { mutableStateOf(isMatched) }
    LaunchedEffect(isMatched) {
        if (isMatched) {
            popBounce = true
            delay(320)
            popBounce = false
        }
    }
    val cardScale by animateFloatAsState(
        targetValue = if (popBounce) 1.07f else if (isSelected) 1.03f else 1f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "matchCardBounce"
    )

    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        color = bgColor,
        border = BorderStroke(if (isSelected || isWrong) 2.5.dp else 1.5.dp, borderColor),
        shadowElevation = if (isSelected) 3.dp else 1.dp,
        modifier = modifier
            .fillMaxWidth()
            .graphicsLayer(scaleX = cardScale, scaleY = cardScale)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 8.dp, vertical = 6.dp)
        ) {
            // Icon / Silhouette Area
            if (isShadowMode) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = if (isSilhouette) Color(0xFFF1F5F9) else Color(0xFFFEF3C7),
                    border = BorderStroke(1.dp, if (isSilhouette) Color(0xFFCBD5E1) else Color(0xFFFDE68A)),
                    modifier = Modifier.size(38.dp)
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        drawVectorIconArt(icon, isShadow = isSilhouette)
                    }
                }
            } else {
                Text(
                    text = icon,
                    fontSize = if (icon.length <= 2) 22.sp else 14.sp
                )
            }

            Spacer(Modifier.width(8.dp))

            // Text Label
            Text(
                text = text,
                fontWeight = if (isSelected || isMatched) FontWeight.Black else FontWeight.Bold,
                fontSize = 11.sp,
                color = if (isMatched) Color(0xFF047857) else Color(0xFF1E293B),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f)
            )

            // Matched Checkmark
            if (isMatched) {
                Icon(
                    imageVector = Icons.Default.CheckCircle,
                    contentDescription = null,
                    tint = Color(0xFF10B981),
                    modifier = Modifier.size(16.dp)
                )
            }
        }
    }
}

// =============================================================================
// 5. VECTOR ART & SHADOW SILHOUETTE RENDERER
// =============================================================================

fun DrawScope.drawVectorIconArt(iconId: String, isShadow: Boolean) {
    val w = size.width
    val h = size.height
    val shadowFill = Color(0xFF1E293B)

    when (iconId) {
        "elephant" -> {
            if (isShadow) {
                // Solid Silhouette
                drawOval(color = shadowFill, topLeft = Offset(w * 0.15f, h * 0.25f), size = Size(w * 0.65f, h * 0.55f))
                drawCircle(color = shadowFill, radius = w * 0.22f, center = Offset(w * 0.70f, h * 0.42f))
                drawRect(color = shadowFill, topLeft = Offset(w * 0.25f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
                drawRect(color = shadowFill, topLeft = Offset(w * 0.45f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
                drawRect(color = shadowFill, topLeft = Offset(w * 0.65f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
            } else {
                // Colorful Art
                drawOval(color = Color(0xFF38BDF8), topLeft = Offset(w * 0.15f, h * 0.25f), size = Size(w * 0.65f, h * 0.55f))
                drawCircle(color = Color(0xFF7DD3FC), radius = w * 0.22f, center = Offset(w * 0.70f, h * 0.42f))
                drawCircle(color = Color(0xFFF472B6), radius = w * 0.12f, center = Offset(w * 0.70f, h * 0.42f))
                drawRect(color = Color(0xFF0284C7), topLeft = Offset(w * 0.25f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
                drawRect(color = Color(0xFF0284C7), topLeft = Offset(w * 0.45f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
                drawRect(color = Color(0xFF0284C7), topLeft = Offset(w * 0.65f, h * 0.65f), size = Size(w * 0.12f, h * 0.25f))
                drawCircle(color = Color(0xFF0F172A), radius = 2.5.dp.toPx(), center = Offset(w * 0.74f, h * 0.38f))
            }
        }

        "lion" -> {
            if (isShadow) {
                drawCircle(color = shadowFill, radius = w * 0.42f, center = center)
                drawCircle(color = shadowFill, radius = w * 0.12f, center = Offset(w * 0.30f, h * 0.25f))
                drawCircle(color = shadowFill, radius = w * 0.12f, center = Offset(w * 0.70f, h * 0.25f))
            } else {
                drawCircle(color = Color(0xFFEA580C), radius = w * 0.42f, center = center)
                drawCircle(color = Color(0xFFFACC15), radius = w * 0.30f, center = center)
                drawCircle(color = Color(0xFF0F172A), radius = 2.5.dp.toPx(), center = Offset(w * 0.42f, h * 0.46f))
                drawCircle(color = Color(0xFF0F172A), radius = 2.5.dp.toPx(), center = Offset(w * 0.58f, h * 0.46f))
                drawCircle(color = Color(0xFF7C2D12), radius = 3.dp.toPx(), center = Offset(w * 0.50f, h * 0.54f))
            }
        }

        "rocket" -> {
            if (isShadow) {
                val p = Path().apply {
                    moveTo(w * 0.5f, h * 0.1f)
                    lineTo(w * 0.75f, h * 0.75f)
                    lineTo(w * 0.25f, h * 0.75f)
                    close()
                }
                drawPath(p, color = shadowFill)
            } else {
                val p = Path().apply {
                    moveTo(w * 0.5f, h * 0.1f)
                    lineTo(w * 0.75f, h * 0.75f)
                    lineTo(w * 0.25f, h * 0.75f)
                    close()
                }
                drawPath(p, color = Color(0xFFEF4444))
                drawCircle(color = Color(0xFF38BDF8), radius = w * 0.10f, center = Offset(w * 0.5f, h * 0.45f))
            }
        }

        "apple" -> {
            if (isShadow) {
                drawCircle(color = shadowFill, radius = w * 0.38f, center = center)
                drawRect(color = shadowFill, topLeft = Offset(w * 0.46f, h * 0.12f), size = Size(w * 0.08f, h * 0.18f))
            } else {
                drawCircle(color = Color(0xFFEF4444), radius = w * 0.38f, center = center)
                drawRect(color = Color(0xFF78350F), topLeft = Offset(w * 0.46f, h * 0.12f), size = Size(w * 0.08f, h * 0.18f))
                drawOval(color = Color(0xFF22C55E), topLeft = Offset(w * 0.52f, h * 0.12f), size = Size(w * 0.20f, h * 0.10f))
            }
        }

        "car" -> {
            if (isShadow) {
                drawRoundRect(color = shadowFill, topLeft = Offset(w * 0.1f, h * 0.45f), size = Size(w * 0.8f, h * 0.35f), cornerRadius = CornerRadius(6.dp.toPx()))
                drawCircle(color = shadowFill, radius = w * 0.12f, center = Offset(w * 0.28f, h * 0.80f))
                drawCircle(color = shadowFill, radius = w * 0.12f, center = Offset(w * 0.72f, h * 0.80f))
            } else {
                drawRoundRect(color = Color(0xFFEF4444), topLeft = Offset(w * 0.1f, h * 0.45f), size = Size(w * 0.8f, h * 0.35f), cornerRadius = CornerRadius(6.dp.toPx()))
                drawRoundRect(color = Color(0xFF7DD3FC), topLeft = Offset(w * 0.3f, h * 0.32f), size = Size(w * 0.4f, h * 0.22f), cornerRadius = CornerRadius(4.dp.toPx()))
                drawCircle(color = Color(0xFF1E293B), radius = w * 0.12f, center = Offset(w * 0.28f, h * 0.80f))
                drawCircle(color = Color(0xFF1E293B), radius = w * 0.12f, center = Offset(w * 0.72f, h * 0.80f))
            }
        }

        else -> { // butterfly or fallback
            if (isShadow) {
                drawCircle(color = shadowFill, radius = w * 0.25f, center = Offset(w * 0.35f, h * 0.40f))
                drawCircle(color = shadowFill, radius = w * 0.25f, center = Offset(w * 0.65f, h * 0.40f))
                drawRoundRect(color = shadowFill, topLeft = Offset(w * 0.45f, h * 0.25f), size = Size(w * 0.10f, h * 0.50f), cornerRadius = CornerRadius(4.dp.toPx()))
            } else {
                drawCircle(color = Color(0xFFEC4899), radius = w * 0.25f, center = Offset(w * 0.35f, h * 0.40f))
                drawCircle(color = Color(0xFFA855F7), radius = w * 0.25f, center = Offset(w * 0.65f, h * 0.40f))
                drawRoundRect(color = Color(0xFF1E293B), topLeft = Offset(w * 0.45f, h * 0.25f), size = Size(w * 0.10f, h * 0.50f), cornerRadius = CornerRadius(4.dp.toPx()))
            }
        }
    }
}
