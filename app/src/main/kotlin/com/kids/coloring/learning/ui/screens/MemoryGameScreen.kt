package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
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

// =============================================================================
// 1. DATA MODELS & 10 THEMED CARD SETS (Matching Screenshot 4666)
// =============================================================================

data class MemoryCardDef(
    val pairId: String,
    val name: String,
    val icon: String,
    val startColor: Color,
    val endColor: Color
)

data class MemoryCardInstance(
    val uid: String,
    val pairId: String,
    val name: String,
    val icon: String,
    val startColor: Color,
    val endColor: Color
)

data class MemoryThemeDef(
    val id: String,
    val title: String,
    val cards: List<MemoryCardDef>
)

val MEMORY_THEMES_CATALOG: List<MemoryThemeDef> = listOf(
    MemoryThemeDef(
        id = "animals",
        title = "Cute Animals",
        cards = listOf(
            MemoryCardDef("lion", "Lion", "🦁", Color(0xFFF59E0B), Color(0xFFEA580C)),
            MemoryCardDef("panda", "Panda", "🐼", Color(0xFF475569), Color(0xFF0F172A)),
            MemoryCardDef("elephant", "Elephant", "🐘", Color(0xFF38BDF8), Color(0xFF0284C7)),
            MemoryCardDef("puppy", "Puppy", "🐶", Color(0xFFFBBF24), Color(0xFFD97706)),
            MemoryCardDef("bunny", "Bunny", "🐰", Color(0xFFF472B6), Color(0xFFE11D48)),
            MemoryCardDef("monkey", "Monkey", "🐵", Color(0xFF34D399), Color(0xFF059669)),
            MemoryCardDef("giraffe", "Giraffe", "🦒", Color(0xFFFCD34D), Color(0xFFCA8A04)),
            MemoryCardDef("tiger", "Tiger", "🐯", Color(0xFFFB923C), Color(0xFFDC2626))
        )
    ),
    MemoryThemeDef(
        id = "fruits_veggies",
        title = "Fruits & Veggies",
        cards = listOf(
            MemoryCardDef("apple", "Apple", "🍎", Color(0xFFF87171), Color(0xFFDC2626)),
            MemoryCardDef("banana", "Banana", "🍌", Color(0xFFFDE047), Color(0xFFF59E0B)),
            MemoryCardDef("carrot", "Carrot", "🥕", Color(0xFFFB923C), Color(0xFFD97706)),
            MemoryCardDef("grapes", "Grapes", "🍇", Color(0xFFA855F7), Color(0xFF6366F1)),
            MemoryCardDef("strawberry", "Strawberry", "🍓", Color(0xFFFB7185), Color(0xFFE11D48)),
            MemoryCardDef("broccoli", "Broccoli", "🥦", Color(0xFF34D399), Color(0xFF059669)),
            MemoryCardDef("watermelon", "Watermelon", "🍉", Color(0xFF22C55E), Color(0xFFF43F5E)),
            MemoryCardDef("pineapple", "Pineapple", "🍍", Color(0xFFFBBF24), Color(0xFFEA580C))
        )
    ),
    MemoryThemeDef(
        id = "vehicles",
        title = "Speedy Vehicles",
        cards = listOf(
            MemoryCardDef("racecar", "Racecar", "🏎️", Color(0xFFEF4444), Color(0xFFB91C1C)),
            MemoryCardDef("rocket", "Rocket", "🚀", Color(0xFF38BDF8), Color(0xFF4F46E5)),
            MemoryCardDef("train", "Train", "🚂", Color(0xFF3B82F6), Color(0xFF312E81)),
            MemoryCardDef("bus", "Bus", "🚌", Color(0xFFF59E0B), Color(0xFFCA8A04)),
            MemoryCardDef("airplane", "Airplane", "✈️", Color(0xFF06B6D4), Color(0xFF0284C7)),
            MemoryCardDef("helicopter", "Helicopter", "🚁", Color(0xFF10B981), Color(0xFF0D9488)),
            MemoryCardDef("sailboat", "Sailboat", "⛵", Color(0xFF60A5FA), Color(0xFF0891B2)),
            MemoryCardDef("firetruck", "Firetruck", "🚒", Color(0xFFF43F5E), Color(0xFFBE123C))
        )
    ),
    MemoryThemeDef(
        id = "sea",
        title = "Sea Creatures",
        cards = listOf(
            MemoryCardDef("dolphin", "Dolphin", "🐬", Color(0xFF22D3EE), Color(0xFF2563EB)),
            MemoryCardDef("whale", "Blue Whale", "🐳", Color(0xFF60A5FA), Color(0xFF4338CA)),
            MemoryCardDef("octopus", "Octopus", "🐙", Color(0xFFA855F7), Color(0xFFEC4899)),
            MemoryCardDef("turtle", "Sea Turtle", "🐢", Color(0xFF34D399), Color(0xFF0D9488)),
            MemoryCardDef("fish", "Tropical Fish", "🐠", Color(0xFFFBBF24), Color(0xFFEA580C)),
            MemoryCardDef("starfish", "Starfish", "⭐", Color(0xFFFB7185), Color(0xFFEF4444)),
            MemoryCardDef("crab", "Crab", "🦀", Color(0xFFFB923C), Color(0xFFE11D48)),
            MemoryCardDef("shark", "Friendly Shark", "🦈", Color(0xFF64748B), Color(0xFF1D4ED8))
        )
    ),
    MemoryThemeDef(
        id = "shapes",
        title = "Shapes & Colors",
        cards = listOf(
            MemoryCardDef("circle", "Circle", "🔴", Color(0xFFFB7185), Color(0xFFDC2626)),
            MemoryCardDef("square", "Square", "🟦", Color(0xFF60A5FA), Color(0xFF4338CA)),
            MemoryCardDef("triangle", "Triangle", "🔺", Color(0xFFFB923C), Color(0xFFD97706)),
            MemoryCardDef("star", "Star", "⭐", Color(0xFFFDE047), Color(0xFFF59E0B)),
            MemoryCardDef("heart", "Heart", "💖", Color(0xFFF472B6), Color(0xFFE11D48)),
            MemoryCardDef("diamond", "Diamond", "💎", Color(0xFF22D3EE), Color(0xFF0D9488)),
            MemoryCardDef("crescent", "Crescent", "🌙", Color(0xFF818CF8), Color(0xFF7C3AED)),
            MemoryCardDef("cube", "Cube", "🧊", Color(0xFF7DD3FC), Color(0xFF2563EB))
        )
    ),
    MemoryThemeDef(
        id = "letters",
        title = "Letters & Objects",
        cards = listOf(
            MemoryCardDef("A", "A - Apple", "🍎", Color(0xFFF87171), Color(0xFFDC2626)),
            MemoryCardDef("B", "B - Ball", "⚽", Color(0xFF60A5FA), Color(0xFF4338CA)),
            MemoryCardDef("C", "C - Cat", "🐱", Color(0xFFFBBF24), Color(0xFFEA580C)),
            MemoryCardDef("D", "D - Dog", "🐶", Color(0xFF34D399), Color(0xFF059669)),
            MemoryCardDef("S", "S - Sun", "☀️", Color(0xFFFDE047), Color(0xFFF59E0B)),
            MemoryCardDef("K", "K - Kite", "🪁", Color(0xFFA855F7), Color(0xFF7C3AED)),
            MemoryCardDef("F", "F - Fish", "🐟", Color(0xFF22D3EE), Color(0xFF0284C7)),
            MemoryCardDef("Z", "Z - Zebra", "🦓", Color(0xFF475569), Color(0xFF0F172A))
        )
    ),
    MemoryThemeDef(
        id = "numbers",
        title = "Numbers & Quantities",
        cards = listOf(
            MemoryCardDef("1", "1 One", "1️⃣", Color(0xFFF87171), Color(0xFFDC2626)),
            MemoryCardDef("2", "2 Two", "2️⃣", Color(0xFF60A5FA), Color(0xFF4338CA)),
            MemoryCardDef("3", "3 Three", "3️⃣", Color(0xFF34D399), Color(0xFF059669)),
            MemoryCardDef("4", "4 Four", "4️⃣", Color(0xFFFBBF24), Color(0xFFEA580C)),
            MemoryCardDef("5", "5 Five", "5️⃣", Color(0xFFA855F7), Color(0xFF7C3AED)),
            MemoryCardDef("6", "6 Six", "6️⃣", Color(0xFFF472B6), Color(0xFFE11D48)),
            MemoryCardDef("7", "7 Seven", "7️⃣", Color(0xFF22D3EE), Color(0xFF0284C7)),
            MemoryCardDef("8", "8 Eight", "8️⃣", Color(0xFF2DD4BF), Color(0xFF047857))
        )
    ),
    MemoryThemeDef(
        id = "birds_farm",
        title = "Birds & Farm",
        cards = listOf(
            MemoryCardDef("duck", "Duck", "🦆", Color(0xFFFDE047), Color(0xFFF59E0B)),
            MemoryCardDef("rooster", "Rooster", "🐓", Color(0xFFEF4444), Color(0xFFBE123C)),
            MemoryCardDef("owl", "Owl", "🦉", Color(0xFFD97706), Color(0xFF92400E)),
            MemoryCardDef("parrot", "Parrot", "🦜", Color(0xFF34D399), Color(0xFF059669)),
            MemoryCardDef("sheep", "Sheep", "🐑", Color(0xFF94A3B8), Color(0xFF475569)),
            MemoryCardDef("cow", "Cow", "🐮", Color(0xFF60A5FA), Color(0xFF4338CA)),
            MemoryCardDef("pig", "Pig", "🐷", Color(0xFFF472B6), Color(0xFFE11D48)),
            MemoryCardDef("horse", "Horse", "🐴", Color(0xFFF59E0B), Color(0xFFCA8A04))
        )
    ),
    MemoryThemeDef(
        id = "space",
        title = "Space & Planets",
        cards = listOf(
            MemoryCardDef("saturn", "Saturn", "🪐", Color(0xFFFBBF24), Color(0xFF4338CA)),
            MemoryCardDef("astronaut", "Astronaut", "👨‍🚀", Color(0xFF94A3B8), Color(0xFF2563EB)),
            MemoryCardDef("rocket", "Rocket", "🚀", Color(0xFFF43F5E), Color(0xFFB91C1C)),
            MemoryCardDef("ufo", "UFO Alien", "🛸", Color(0xFF34D399), Color(0xFF0D9488)),
            MemoryCardDef("moon", "Moon", "🌙", Color(0xFFFEF08A), Color(0xFF6366F1)),
            MemoryCardDef("sun", "Sun", "☀️", Color(0xFFFDE047), Color(0xFFEA580C)),
            MemoryCardDef("comet", "Comet", "☄️", Color(0xFF22D3EE), Color(0xFF4F46E5)),
            MemoryCardDef("station", "Space Station", "🛰️", Color(0xFF3B82F6), Color(0xFF1E1B4B))
        )
    ),
    MemoryThemeDef(
        id = "fantasy",
        title = "Fairy Tales",
        cards = listOf(
            MemoryCardDef("unicorn", "Unicorn", "🦄", Color(0xFFF472B6), Color(0xFF9333EA)),
            MemoryCardDef("castle", "Castle", "🏰", Color(0xFF818CF8), Color(0xFF6B21A8)),
            MemoryCardDef("dragon", "Dragon", "🐉", Color(0xFF10B981), Color(0xFF0F766E)),
            MemoryCardDef("crown", "Crown", "👑", Color(0xFFFDE047), Color(0xFFD97706)),
            MemoryCardDef("wand", "Wand", "🪄", Color(0xFFA855F7), Color(0xFFEC4899)),
            MemoryCardDef("rainbow", "Rainbow", "🌈", Color(0xFFF87171), Color(0xFF3B82F6)),
            MemoryCardDef("crystal", "Crystal", "🔮", Color(0xFFC084FC), Color(0xFF7E22CE)),
            MemoryCardDef("treasure", "Treasure", "💎", Color(0xFFFBBF24), Color(0xFFEAB308))
        )
    )
)

// =============================================================================
// 2. MAIN SCREEN COMPOSABLE
// =============================================================================

@Composable
fun MemoryGameScreen(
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

    var currentThemeIndex by remember { mutableIntStateOf(0) }
    val currentTheme = MEMORY_THEMES_CATALOG[currentThemeIndex]

    // Difficulty: 4 pairs (8 cards), 6 pairs (12 cards), or 8 pairs (16 cards)
    var selectedPairCount by remember { mutableIntStateOf(4) }
    var soundEnabled by remember { mutableStateOf(true) }

    // Game state
    var deck by remember { mutableStateOf<List<MemoryCardInstance>>(emptyList()) }
    var flippedUids by remember { mutableStateOf<List<String>>(emptyList()) }
    var matchedPairs by remember { mutableStateOf<Set<String>>(emptySet()) }
    var movesCount by remember { mutableIntStateOf(0) }
    var elapsedSeconds by remember { mutableIntStateOf(0) }
    var isVictory by remember { mutableStateOf(false) }
    var isChecking by remember { mutableStateOf(false) }

    fun initializeDeck(theme: MemoryThemeDef, pairCount: Int) {
        val pickedPool = theme.cards.take(pairCount)
        val generatedList = mutableListOf<MemoryCardInstance>()
        pickedPool.forEach { card ->
            generatedList.add(
                MemoryCardInstance(
                    uid = "${card.pairId}_1",
                    pairId = card.pairId,
                    name = card.name,
                    icon = card.icon,
                    startColor = card.startColor,
                    endColor = card.endColor
                )
            )
            generatedList.add(
                MemoryCardInstance(
                    uid = "${card.pairId}_2",
                    pairId = card.pairId,
                    name = card.name,
                    icon = card.icon,
                    startColor = card.startColor,
                    endColor = card.endColor
                )
            )
        }
        deck = generatedList.shuffled()
        flippedUids = emptyList()
        matchedPairs = emptySet()
        movesCount = 0
        elapsedSeconds = 0
        isVictory = false
        isChecking = false

        VoiceOverManager.speak(context, "Find matching cards in ${theme.title}!")
    }

    // Initialize on start or theme/difficulty change
    LaunchedEffect(currentThemeIndex, selectedPairCount) {
        initializeDeck(currentTheme, selectedPairCount)
    }

    // Timer Ticker
    LaunchedEffect(isVictory, movesCount) {
        if (!isVictory && movesCount > 0) {
            while (!isVictory) {
                delay(1000)
                elapsedSeconds++
            }
        }
    }

    // Card Tap Handler
    fun onCardTapped(card: MemoryCardInstance) {
        if (isChecking || flippedUids.contains(card.uid) || matchedPairs.contains(card.pairId)) {
            return
        }

        soundManager.playPop()
        hapticManager.performClickHaptic()

        val nextFlipped = flippedUids + card.uid
        flippedUids = nextFlipped

        if (nextFlipped.size == 2) {
            movesCount++
            val firstCard = deck.find { it.uid == nextFlipped[0] }
            val secondCard = card

            if (firstCard != null && firstCard.pairId == secondCard.pairId) {
                // MATCH!
                soundManager.playChime()
                hapticManager.performSuccessHaptic()
                val updated = matchedPairs + card.pairId
                matchedPairs = updated
                flippedUids = emptyList()
                VoiceOverManager.speak(context, "Match! That's ${card.name}!")
                onRewardEarned(2)

                if (updated.size == selectedPairCount) {
                    // VICTORY!
                    soundManager.playFanfare()
                    hapticManager.performSuccessHaptic()
                    isVictory = true
                    onRewardEarned(6)
                    VoiceOverManager.speak(context, "You won in $movesCount moves! Super memory!")
                }
            } else {
                // NO MATCH -> FLIP BACK AFTER DELAY
                isChecking = true
                coroutineScope.launch {
                    delay(900)
                    soundManager.playBoing()
                    flippedUids = emptyList()
                    isChecking = false
                }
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
                        text = "Memory Game",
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
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.SpaceBetween,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // 1. TOP THEME CAROUSEL (Matching Screenshot 4666)
                Column(modifier = Modifier.fillMaxWidth()) {
                    LazyRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        itemsIndexed(MEMORY_THEMES_CATALOG) { index, themeDef ->
                            val isSelected = index == currentThemeIndex
                            Surface(
                                onClick = {
                                    soundManager.playPop()
                                    currentThemeIndex = index
                                },
                                shape = RoundedCornerShape(16.dp),
                                color = if (isSelected) Color(0xFFB9A2FF) else Color.White,
                                border = BorderStroke(1.dp, if (isSelected) Color(0xFF8A68F0) else Color(0xFFE2E8F0)),
                                shadowElevation = if (isSelected) 2.dp else 1.dp
                            ) {
                                Text(
                                    text = themeDef.title,
                                    fontSize = 11.sp,
                                    fontWeight = if (isSelected) FontWeight.Black else FontWeight.Bold,
                                    color = if (isSelected) Color.White else Color(0xFF334155),
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    // 2. DEDICATED THEME CYCLING BAR
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFB9A2FF)),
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
                                    currentThemeIndex = if (currentThemeIndex > 0) currentThemeIndex - 1 else MEMORY_THEMES_CATALOG.lastIndex
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF5F3FF)),
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, Color(0xFFDDD6FE)),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text("◀ Prev Theme", color = Color(0xFF5B21B6), fontWeight = FontWeight.Black, fontSize = 11.sp)
                            }

                            Text(
                                text = currentTheme.title,
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFF2E1065)
                            )

                            Button(
                                onClick = {
                                    soundManager.playPop()
                                    currentThemeIndex = (currentThemeIndex + 1) % MEMORY_THEMES_CATALOG.size
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF8B5CF6)),
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text("Next Theme ▶", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.sp)
                            }
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    // 3. DIFFICULTY & STATS BAR
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            listOf(
                                4 to "4 Pairs (Easy)",
                                6 to "6 Pairs (Med)",
                                8 to "8 Pairs (Hard)"
                            ).forEach { (cnt, label) ->
                                val isSelected = selectedPairCount == cnt
                                Surface(
                                    onClick = {
                                        soundManager.playPop()
                                        selectedPairCount = cnt
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (isSelected) Color(0xFFFFD65A) else Color.White,
                                    border = BorderStroke(1.dp, if (isSelected) Color(0xFFF59E0B) else Color(0xFFCBD5E1))
                                ) {
                                    Text(
                                        text = label,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 10.sp,
                                        color = if (isSelected) Color(0xFF78350F) else Color(0xFF475569),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp)
                                    )
                                }
                            }
                        }

                        // Timer & Moves
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "🕒 ${elapsedSeconds / 60}:${(elapsedSeconds % 60).toString().padStart(2, '0')}",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF4F46E5)
                            )
                            Text(
                                text = "Moves: $movesCount",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF1E293B)
                            )
                        }
                    }
                }

                // 4. MAIN CARD GRID BOARD (Matching Screenshot 4666)
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(3.dp, Color(0xFFB9A2FF)),
                    shadowElevation = 3.dp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(10.dp)
                    ) {
                        val columns = 4
                        val rows = (deck.size + columns - 1) / columns

                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            for (r in 0 until rows) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    for (c in 0 until columns) {
                                        val idx = r * columns + c
                                        if (idx < deck.size) {
                                            val card = deck[idx]
                                            val isFlipped = flippedUids.contains(card.uid) || matchedPairs.contains(card.pairId)
                                            val isMatched = matchedPairs.contains(card.pairId)

                                            FlipMemoryCardItem(
                                                card = card,
                                                isFlipped = isFlipped,
                                                isMatched = isMatched,
                                                modifier = Modifier.weight(1f),
                                                onClick = { onCardTapped(card) }
                                            )
                                        } else {
                                            Spacer(Modifier.weight(1f))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // 5. MOTIVATION TIP FOOTER
                Text(
                    text = "Flip cards and remember where friends are hiding! ⭐",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF64748B),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(bottom = 12.dp)
                )
            }

            // 6. VICTORY MODAL OVERLAY
            if (isVictory) {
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
                                Text("🌟", fontSize = 48.sp)
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    text = "Super Memory Star!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 20.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = "You matched all $selectedPairCount pairs in $movesCount moves! (+6 ⭐)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = Color(0xFF059669),
                                    textAlign = TextAlign.Center
                                )
                                Spacer(Modifier.height(16.dp))
                                Button(
                                    onClick = {
                                        soundManager.playPop()
                                        initializeDeck(currentTheme, selectedPairCount)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF6366F1)),
                                    shape = RoundedCornerShape(14.dp)
                                ) {
                                    Icon(Icons.Default.Refresh, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(6.dp))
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

// =============================================================================
// 3. FLIP MEMORY CARD ITEM WITH 3D ROTATION ANIMATION
// =============================================================================

@Composable
fun FlipMemoryCardItem(
    card: MemoryCardInstance,
    isFlipped: Boolean,
    isMatched: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val rotation by animateFloatAsState(
        targetValue = if (isFlipped) 180f else 0f,
        animationSpec = tween(durationMillis = 350, easing = FastOutSlowInEasing),
        label = "cardFlip"
    )

    Box(
        modifier = modifier
            .aspectRatio(1f)
            .graphicsLayer {
                rotationY = rotation
                cameraDistance = 12f * density
            }
            .clip(RoundedCornerShape(16.dp))
            .clickable(enabled = !isMatched && !isFlipped) { onClick() }
    ) {
        if (rotation <= 90f) {
            // BACK OF CARD (Purple-Indigo Gradient with Question Mark)
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color(0xFF8B5CF6), Color(0xFF6366F1))
                        )
                    )
                    .border(2.dp, Color(0xFF7C3AED), RoundedCornerShape(16.dp)),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .background(Color.White.copy(alpha = 0.25f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "?",
                        color = Color.White,
                        fontWeight = FontWeight.Black,
                        fontSize = 13.sp
                    )
                }
            }
        } else {
            // FRONT OF CARD (Revealed Icon & Name, mirrored for rotationY)
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer { rotationY = 180f }
                    .background(
                        if (isMatched) androidx.compose.ui.graphics.SolidColor(Color(0xFFD1FAE5))
                        else Brush.verticalGradient(listOf(card.startColor, card.endColor))
                    )
                    .border(
                        2.dp,
                        if (isMatched) Color(0xFF10B981) else Color.White,
                        RoundedCornerShape(16.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.padding(2.dp)
                ) {
                    Text(text = card.icon, fontSize = 28.sp)
                    Spacer(Modifier.height(1.dp))
                    Text(
                        text = card.name,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isMatched) Color(0xFF065F46) else Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}
