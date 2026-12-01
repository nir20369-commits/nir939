package com.kids.coloring.learning.ui.screens

import android.content.res.Configuration
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.data.AppDatabase
import com.kids.coloring.learning.data.SavedArtwork
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.*
import kotlin.math.roundToInt

data class CakeFlavorInfo(
    val base: Color,
    val accent: Color,
    val label: String
)

val FLAVOR_COLORS = mapOf(
    "strawberry" to CakeFlavorInfo(Color(0xFFFFB6C1), Color(0xFFFF80AB), "Sweet Berry"),
    "chocolate" to CakeFlavorInfo(Color(0xFF5D4037), Color(0xFF3E2723), "Choco Fudge"),
    "vanilla" to CakeFlavorInfo(Color(0xFFFFF1D6), Color(0xFFEAD3A6), "Vanilla Cream"),
    "mint" to CakeFlavorInfo(Color(0xFFA7F3D0), Color(0xFF6EE7B7), "Mint Breeze"),
    "blueberry" to CakeFlavorInfo(Color(0xFFC7D2FE), Color(0xFFA5B4FC), "Blueberry Mist"),
    "lemon" to CakeFlavorInfo(Color(0xFFFEF08A), Color(0xFFFDE047), "Lemon Zest"),
    "red_velvet" to CakeFlavorInfo(Color(0xFFBE123C), Color(0xFF9F1239), "Red Velvet"),
    "rainbow" to CakeFlavorInfo(Color(0xFFFDE68A), Color(0xFFF472B6), "Rainbow Confetti")
)

val FROSTING_COLORS = listOf(
    Color(0xFFFFFFFF), // White
    Color(0xFFFF80AB), // Pastel Pink
    Color(0xFF60A5FA), // Sky Blue
    Color(0xFF34D399), // Mint Green
    Color(0xFFFBBF24), // Golden Amber
    Color(0xFFA78BFA), // Lavender
    Color(0xFFF472B6), // Bubblegum Pink
    Color(0xFF78350F)  // Rich Dark Choco
)

data class DecorationInstance(
    val id: String,
    val emoji: String,
    val name: String,
    var xPercent: Float, // 0 to 100% of stage width
    var yPercent: Float, // 0 to 100% of stage height
    var scale: Float = 1f,
    var rotation: Float = 0f,
    var isLit: Boolean? = null
)

val DECORATION_OPTIONS = listOf(
    Triple("🍓", "Strawberry", "fruit"),
    Triple("🍒", "Cherry", "fruit"),
    Triple("🫐", "Blueberry", "fruit"),
    Triple("🕯️", "Candle", "candle"),
    Triple("🌸", "Flower", "flower"),
    Triple("🦋", "Butterfly", "topper"),
    Triple("⭐", "Star Topper", "topper"),
    Triple("💖", "Candy Heart", "candy"),
    Triple("🍬", "Bonbon", "candy"),
    Triple("🍭", "Lollipop", "candy"),
    Triple("👑", "Crown", "topper"),
    Triple("🦄", "Unicorn", "topper"),
    Triple("🦖", "Cute Dino", "topper"),
    Triple("🎈", "Balloon", "topper"),
    Triple("🍦", "Swirl", "swirl"),
    Triple("🍫", "Choco Bar", "candy"),
    Triple("🍩", "Donut", "candy"),
    Triple("🧸", "Teddy Bear", "topper")
)

data class CakeStandOption(val id: String, val name: String, val color: Color, val accent: Color)

val CAKE_STANDS = listOf(
    CakeStandOption("gold", "Royal Gold", Color(0xFFF59E0B), Color(0xFFD97706)),
    CakeStandOption("white", "Porcelain White", Color(0xFFF8FAFC), Color(0xFFCBD5E1)),
    CakeStandOption("pink", "Pastel Rose", Color(0xFFF472B6), Color(0xFFDB2777)),
    CakeStandOption("mint", "Vintage Mint", Color(0xFF34D399), Color(0xFF059669))
)

data class CakeThemeOption(val id: String, val name: String, val bgGradient: List<Color>, val isDark: Boolean = false)

val BACKGROUND_THEMES = listOf(
    CakeThemeOption("bakery", "Cozy Bakery", listOf(Color(0xFFFFF0F5), Color(0xFFFFE4E6))),
    CakeThemeOption("polka", "Party Dots", listOf(Color(0xFFFDF4FF), Color(0xFFF5D0FE))),
    CakeThemeOption("minty", "Mint Garden", listOf(Color(0xFFF0FDF4), Color(0xFFDCFCE7))),
    CakeThemeOption("starry", "Starry Sky", listOf(Color(0xFF1E1B4B), Color(0xFF312E81)), isDark = true)
)

data class BakerChallenge(
    val id: String,
    val title: String,
    val description: String,
    val targetTier: Int,
    val requiredFlavor: String,
    val requiredTopper: String
)

val BAKER_CHALLENGES = listOf(
    BakerChallenge("princess", "Strawberry Princess Tower", "Bake a 3-tier Strawberry cake and place a Crown on top!", 3, "strawberry", "Crown"),
    BakerChallenge("birthday", "Choco Birthday Blast", "Bake a 2-tier Chocolate cake and place a Candle on top!", 2, "chocolate", "Candle"),
    BakerChallenge("rainbow", "Rainbow Party Sparkle", "Bake a 3-tier Rainbow cake and place Balloons on top!", 3, "rainbow", "Balloon"),
    BakerChallenge("star", "Sweet Star Dream", "Bake a 2-tier Vanilla cake and place a Star Topper on top!", 2, "vanilla", "Star")
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CakeStudioScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val sounds = remember { SoundManager.getInstance(context) }
    val voice = remember { VoiceOverManager.getInstance(context) }
    val database = remember { AppDatabase.getInstance(context) }
    val configuration = LocalConfiguration.current
    val isLandscape = configuration.orientation == Configuration.ORIENTATION_LANDSCAPE || configuration.screenWidthDp >= 640

    // Cake State
    var tierCount by remember { mutableIntStateOf(2) }
    var cakeShape by remember { mutableStateOf("round") } // round, square, heart
    var flavor by remember { mutableStateOf("strawberry") }
    var frostingColor by remember { mutableStateOf(Color.White) }
    var cakeStand by remember { mutableStateOf("gold") }
    var bgTheme by remember { mutableStateOf("bakery") }
    var cakeMessage by remember { mutableStateOf("Happy Birthday!") }

    // Placed Decorations
    val decorations = remember { mutableStateListOf<DecorationInstance>() }
    var selectedItemId by remember { mutableStateOf<String?>(null) }

    // Undo / Redo stacks
    val historyStack = remember { mutableStateListOf<List<DecorationInstance>>() }
    val redoStack = remember { mutableStateListOf<List<DecorationInstance>>() }

    fun pushHistory() {
        val snapshot = decorations.map { it.copy() }
        historyStack.add(snapshot)
        if (historyStack.size > 20) {
            historyStack.removeAt(0)
        }
        redoStack.clear()
    }

    fun handleUndo() {
        if (historyStack.isNotEmpty()) {
            sounds.playBoing()
            val currentSnapshot = decorations.map { it.copy() }
            redoStack.add(currentSnapshot)
            val previous = historyStack.removeAt(historyStack.size - 1)
            decorations.clear()
            decorations.addAll(previous)
            selectedItemId = null
        }
    }

    fun handleRedo() {
        if (redoStack.isNotEmpty()) {
            sounds.playTap()
            val currentSnapshot = decorations.map { it.copy() }
            historyStack.add(currentSnapshot)
            val next = redoStack.removeAt(redoStack.size - 1)
            decorations.clear()
            decorations.addAll(next)
            selectedItemId = null
        }
    }

    // Active Challenge State
    var currentChallengeIndex by remember { mutableIntStateOf(-1) }
    var challengeCompleted by remember { mutableStateOf(false) }

    val activeChallenge = remember(currentChallengeIndex) {
        if (currentChallengeIndex in BAKER_CHALLENGES.indices) BAKER_CHALLENGES[currentChallengeIndex] else null
    }

    // Check challenge completion
    fun checkChallenge() {
        val chal = activeChallenge ?: return
        if (challengeCompleted) return
        val hasTier = tierCount >= chal.targetTier
        val hasFlavor = flavor == chal.requiredFlavor
        val hasTopper = decorations.any { it.name.contains(chal.requiredTopper, ignoreCase = true) }

        if (hasTier && hasFlavor && hasTopper) {
            challengeCompleted = true
            sounds.playFanfare()
            voice.speak("Awesome! You completed the challenge: ${chal.title}!")
            onReward(15)
            scope.launch {
                withContext(Dispatchers.IO) {
                    database.progressDao().addStars(15)
                }
            }
        }
    }

    // Saved Cakes List from DB
    var savedCakesArtworks by remember { mutableStateOf<List<SavedArtwork>>(emptyList()) }
    var showGalleryDialog by remember { mutableStateOf(false) }
    var showSaveToast by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        database.savedArtworkDao().getAllArtworks().collect { list ->
            savedCakesArtworks = list.filter { it.category == "Cake" || it.templateId == "cake_studio" }
        }
    }

    // Category Tabs for Controls
    var selectedTab by remember { mutableIntStateOf(0) }
    val tabTitles = listOf("Layers", "Flavors", "Icing", "Toppings", "Stand", "Theme", "Message")

    // Active theme colors
    val currentTheme = BACKGROUND_THEMES.find { it.id == bgTheme } ?: BACKGROUND_THEMES[0]

    // Candle flame pulse animation
    val infiniteTransition = rememberInfiniteTransition(label = "candle")
    val flameScale by infiniteTransition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.25f,
        animationSpec = infiniteRepeatable(
            animation = tween(400, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "flame"
    )

    // Save Cake function
    fun saveCurrentCake() {
        pushHistory()
        sounds.playFanfare()
        voice.speak("Super yummy! Your cake was saved to your Sweet Gallery!")
        onReward(10)

        scope.launch {
            withContext(Dispatchers.IO) {
                database.progressDao().addStars(10)

                // Serialize cake structure to JSON
                val cakeObj = JSONObject()
                cakeObj.put("tiers", tierCount)
                cakeObj.put("shape", cakeShape)
                cakeObj.put("flavor", flavor)
                cakeObj.put("frostingColor", String.format("#%08X", frostingColor.value.toLong()))
                cakeObj.put("cakeStand", cakeStand)
                cakeObj.put("bgTheme", bgTheme)
                cakeObj.put("message", cakeMessage)

                val decorsArray = JSONArray()
                decorations.forEach { item ->
                    val d = JSONObject()
                    d.put("id", item.id)
                    d.put("emoji", item.emoji)
                    d.put("name", item.name)
                    d.put("xPercent", item.xPercent.toDouble())
                    d.put("yPercent", item.yPercent.toDouble())
                    d.put("scale", item.scale.toDouble())
                    d.put("rotation", item.rotation.toDouble())
                    d.put("isLit", item.isLit ?: true)
                    decorsArray.put(d)
                }
                cakeObj.put("decorations", decorsArray)

                val artwork = SavedArtwork(
                    title = cakeMessage.ifBlank { "My Sweet Cake" },
                    category = "Cake",
                    templateId = "cake_studio",
                    drawingDataUrl = cakeObj.toString(),
                    previewThumbnail = "🎂",
                    isFavorite = true,
                    timestamp = System.currentTimeMillis()
                )
                database.savedArtworkDao().saveArtwork(artwork)
            }
        }
        showSaveToast = true
    }

    // Load saved cake
    fun loadSavedCake(artwork: SavedArtwork) {
        try {
            sounds.playChime()
            if (artwork.drawingDataUrl.isNotBlank()) {
                val json = JSONObject(artwork.drawingDataUrl)
                tierCount = json.optInt("tiers", 2)
                cakeShape = json.optString("shape", "round")
                flavor = json.optString("flavor", "strawberry")
                val frostingHex = json.optString("frostingColor", "")
                if (frostingHex.isNotBlank()) {
                    try {
                        val colorLong = java.lang.Long.parseUnsignedLong(frostingHex.removePrefix("#"), 16)
                        frostingColor = Color(colorLong)
                    } catch (_: Exception) {}
                }
                cakeStand = json.optString("cakeStand", "gold")
                bgTheme = json.optString("bgTheme", "bakery")
                cakeMessage = json.optString("message", artwork.title)

                decorations.clear()
                val decorsArray = json.optJSONArray("decorations")
                if (decorsArray != null) {
                    for (i in 0 until decorsArray.length()) {
                        val d = decorsArray.getJSONObject(i)
                        decorations.add(
                            DecorationInstance(
                                id = d.optString("id", UUID.randomUUID().toString()),
                                emoji = d.optString("emoji", "🍓"),
                                name = d.optString("name", "Strawberry"),
                                xPercent = d.optDouble("xPercent", 50.0).toFloat(),
                                yPercent = d.optDouble("yPercent", 50.0).toFloat(),
                                scale = d.optDouble("scale", 1.0).toFloat(),
                                rotation = d.optDouble("rotation", 0.0).toFloat(),
                                isLit = d.optBoolean("isLit", true)
                            )
                        )
                    }
                }
            } else {
                cakeMessage = artwork.title
            }
            showGalleryDialog = false
            voice.speak("Loaded ${artwork.title}!")
        } catch (e: Exception) {
            sounds.playPop()
            showGalleryDialog = false
        }
    }

    // Quick Style Preset cycler
    fun cycleStyle(forward: Boolean) {
        sounds.playTap()
        val flavorKeys = FLAVOR_COLORS.keys.toList()
        val currIdx = flavorKeys.indexOf(flavor)
        val nextIdx = if (forward) {
            (currIdx + 1) % flavorKeys.size
        } else {
            if (currIdx <= 0) flavorKeys.size - 1 else currIdx - 1
        }
        flavor = flavorKeys[nextIdx]
        checkChallenge()
    }

    // MAIN CONTAINER
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(currentTheme.bgGradient))
    ) {
        // 1. TOP APP BAR OR COMPACT ACTION BAR
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.horizontalGradient(listOf(Color(0xFFF472B6), Color(0xFFFB923C), Color(0xFFFBBF24))))
                .padding(horizontal = 12.dp, vertical = 10.dp)
                .drawBehind {
                    val strokeWidth = 3.dp.toPx()
                    val y = size.height - strokeWidth / 2
                    drawLine(
                        color = Color(0xFFDB2777),
                        start = Offset(0f, y),
                        end = Offset(size.width, y),
                        strokeWidth = strokeWidth
                    )
                }
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Back Button
                IconButton(
                    onClick = {
                        sounds.playPop()
                        onBack()
                    },
                    modifier = Modifier
                        .size(42.dp)
                        .background(Color.White, RoundedCornerShape(14.dp))
                        .shadow(2.dp, RoundedCornerShape(14.dp))
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color(0xFFDB2777)
                    )
                }

                // Title Banner
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("🎂", fontSize = 20.sp)
                        Text(
                            "Cake Decor Studio",
                            fontWeight = FontWeight.Black,
                            fontSize = 18.sp,
                            color = Color.White
                        )
                    }
                    Text(
                        "Design, Bake & Decorate!",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White.copy(alpha = 0.9f)
                    )
                }

                // Action Buttons
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    // Challenge Mode Button
                    IconButton(
                        onClick = {
                            sounds.playChime()
                            currentChallengeIndex = (currentChallengeIndex + 1) % BAKER_CHALLENGES.size
                            challengeCompleted = false
                            val nextChal = BAKER_CHALLENGES[currentChallengeIndex]
                            voice.speak("Challenge: ${nextChal.description}")
                        },
                        modifier = Modifier
                            .size(38.dp)
                            .background(if (activeChallenge != null) Color(0xFF9333EA) else Color.White, RoundedCornerShape(12.dp))
                    ) {
                        Icon(
                            Icons.Default.EmojiEvents,
                            contentDescription = "Challenge",
                            tint = if (activeChallenge != null) Color(0xFFFDE047) else Color(0xFF9333EA)
                        )
                    }

                    // Gallery Button
                    IconButton(
                        onClick = {
                            sounds.playTap()
                            showGalleryDialog = true
                        },
                        modifier = Modifier
                            .size(38.dp)
                            .background(Color.White, RoundedCornerShape(12.dp))
                    ) {
                        BadgedBox(
                            badge = {
                                if (savedCakesArtworks.isNotEmpty()) {
                                    Badge(
                                        containerColor = Color(0xFFEF4444),
                                        contentColor = Color.White
                                    ) {
                                        Text("${savedCakesArtworks.size}", fontSize = 9.sp)
                                    }
                                }
                            }
                        ) {
                            Icon(Icons.Default.PhotoLibrary, contentDescription = "Gallery", tint = Color(0xFFD97706))
                        }
                    }

                    // Save Cake Button
                    Button(
                        onClick = { saveCurrentCake() },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        modifier = Modifier.height(38.dp)
                    ) {
                        Icon(Icons.Default.Star, contentDescription = null, tint = Color.Yellow, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("SAVE", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }
            }
        }
        } else {
            // Compact Studio Action Bar when global AppHeader is visible
            Surface(
                color = Color(0xFFFFF1F2),
                border = BorderStroke(1.dp, Color(0xFFFBCFE8)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "🎂 Design, Bake & Decorate!",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFFBE185D)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedButton(
                            onClick = {
                                sounds.playChime()
                                currentChallengeIndex = (currentChallengeIndex + 1) % BAKER_CHALLENGES.size
                                challengeCompleted = false
                                val nextChal = BAKER_CHALLENGES[currentChallengeIndex]
                                voice.speak("Challenge: ${nextChal.description}")
                            },
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                            modifier = Modifier.height(34.dp),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.5.dp, Color(0xFF9333EA))
                        ) {
                            Icon(Icons.Default.EmojiEvents, contentDescription = "Challenge", tint = Color(0xFF9333EA), modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Challenge", fontSize = 10.5.sp, fontWeight = FontWeight.Black, color = Color(0xFF9333EA))
                        }

                        OutlinedButton(
                            onClick = {
                                sounds.playTap()
                                showGalleryDialog = true
                            },
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                            modifier = Modifier.height(34.dp),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.5.dp, Color(0xFFD97706))
                        ) {
                            Icon(Icons.Default.PhotoLibrary, contentDescription = "Gallery", tint = Color(0xFFD97706), modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Gallery (${savedCakesArtworks.size})", fontSize = 10.5.sp, fontWeight = FontWeight.Black, color = Color(0xFFD97706))
                        }

                        Button(
                            onClick = { saveCurrentCake() },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.height(34.dp)
                        ) {
                            Icon(Icons.Default.Star, contentDescription = null, tint = Color.Yellow, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(3.dp))
                            Text("SAVE", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color.White)
                        }
                    }
                }
            }
        }

        // 2. ACTIVE CHALLENGE NOTIFICATION BANNER
        if (activeChallenge != null) {
            Surface(
                color = if (challengeCompleted) Color(0xFFDCFCE7) else Color(0xFFF3E8FF),
                border = BorderStroke(1.dp, if (challengeCompleted) Color(0xFF22C55E) else Color(0xFFC084FC)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (challengeCompleted) "🏆" else "🎯", fontSize = 16.sp)
                        Column {
                            Text(
                                activeChallenge.title,
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = if (challengeCompleted) Color(0xFF15803D) else Color(0xFF6B21A8)
                            )
                            Text(
                                activeChallenge.description,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Medium,
                                color = if (challengeCompleted) Color(0xFF166534) else Color(0xFF581C87),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }

                    if (challengeCompleted) {
                        Surface(
                            color = Color(0xFF10B981),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.padding(start = 6.dp)
                        ) {
                            Text(
                                "DONE ⭐ +15",
                                color = Color.White,
                                fontWeight = FontWeight.Black,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    } else {
                        TextButton(
                            onClick = {
                                tierCount = activeChallenge.targetTier
                                flavor = activeChallenge.requiredFlavor
                                sounds.playSparkle()
                            },
                            contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Text("Auto-Set", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF7C3AED))
                        }
                    }
                }
            }
        }

        // 3. MAIN WORKSPACE
        if (isLandscape) {
            // Landscape/Tablet: 2-Column Split
            Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                // Left: Stage
                Box(
                    modifier = Modifier
                        .weight(1.2f)
                        .fillMaxHeight()
                        .padding(10.dp)
                ) {
                    CakeStage(
                        tierCount = tierCount,
                        cakeShape = cakeShape,
                        flavor = flavor,
                        frostingColor = frostingColor,
                        cakeStand = cakeStand,
                        cakeMessage = cakeMessage,
                        decorations = decorations,
                        selectedItemId = selectedItemId,
                        onSelectItem = { selectedItemId = it },
                        onDragItem = { id, dx, dy, stageWidth, stageHeight ->
                            val item = decorations.find { it.id == id }
                            if (item != null && stageWidth > 0 && stageHeight > 0) {
                                item.xPercent = (item.xPercent + (dx / stageWidth) * 100f).coerceIn(5f, 95f)
                                item.yPercent = (item.yPercent + (dy / stageHeight) * 100f).coerceIn(5f, 95f)
                            }
                        },
                        flameScale = flameScale,
                        onCycleStyle = { cycleStyle(it) },
                        selectedItem = decorations.find { it.id == selectedItemId },
                        onTransform = { updater ->
                            selectedItemId?.let { id ->
                                val idx = decorations.indexOfFirst { it.id == id }
                                if (idx != -1) {
                                    pushHistory()
                                    updater(decorations[idx])
                                }
                            }
                        },
                        onDuplicate = {
                            selectedItemId?.let { id ->
                                val orig = decorations.find { it.id == id }
                                if (orig != null) {
                                    pushHistory()
                                    sounds.playPop()
                                    val copy = orig.copy(
                                        id = UUID.randomUUID().toString(),
                                        xPercent = (orig.xPercent + 5f).coerceAtMost(90f),
                                        yPercent = (orig.yPercent + 5f).coerceAtMost(90f)
                                    )
                                    decorations.add(copy)
                                    selectedItemId = copy.id
                                }
                            }
                        },
                        onDelete = {
                            selectedItemId?.let { id ->
                                pushHistory()
                                sounds.playPop()
                                decorations.removeAll { it.id == id }
                                selectedItemId = null
                            }
                        }
                    )
                }

                // Right: Controls Panel
                Surface(
                    modifier = Modifier
                        .width(340.dp)
                        .fillMaxHeight(),
                    color = Color.White,
                    shadowElevation = 6.dp
                ) {
                    BakeryControlsPanel(
                        selectedTab = selectedTab,
                        onSelectTab = { selectedTab = it },
                        tabTitles = tabTitles,
                        tierCount = tierCount,
                        onTierChange = {
                            pushHistory()
                            tierCount = it
                            sounds.playTap()
                            checkChallenge()
                        },
                        cakeShape = cakeShape,
                        onShapeChange = {
                            pushHistory()
                            cakeShape = it
                            sounds.playTap()
                        },
                        flavor = flavor,
                        onFlavorChange = {
                            pushHistory()
                            flavor = it
                            sounds.playTap()
                            checkChallenge()
                        },
                        frostingColor = frostingColor,
                        onFrostingChange = {
                            pushHistory()
                            frostingColor = it
                            sounds.playTap()
                        },
                        decorations = decorations,
                        onAddDecoration = { emoji, name, type ->
                            pushHistory()
                            sounds.playPop()
                            val newDec = DecorationInstance(
                                id = UUID.randomUUID().toString(),
                                emoji = emoji,
                                name = name,
                                xPercent = 35f + (Math.random() * 30f).toFloat(),
                                yPercent = 25f + (Math.random() * 30f).toFloat(),
                                scale = 1f,
                                rotation = 0f,
                                isLit = if (type == "candle") true else null
                            )
                            decorations.add(newDec)
                            selectedItemId = newDec.id
                            checkChallenge()
                        },
                        cakeStand = cakeStand,
                        onCakeStandChange = {
                            cakeStand = it
                            sounds.playTap()
                        },
                        bgTheme = bgTheme,
                        onBgThemeChange = {
                            bgTheme = it
                            sounds.playTap()
                        },
                        cakeMessage = cakeMessage,
                        onMessageChange = { cakeMessage = it },
                        canUndo = historyStack.isNotEmpty(),
                        canRedo = redoStack.isNotEmpty(),
                        onUndo = { handleUndo() },
                        onRedo = { handleRedo() },
                        onReset = {
                            pushHistory()
                            sounds.playBoing()
                            decorations.clear()
                            selectedItemId = null
                        }
                    )
                }
            }
        } else {
            // Portrait: Vertical Stack (Stage on top, Tools Drawer on bottom)
            Column(modifier = Modifier.weight(1f).fillMaxWidth()) {
                // Top Stage (48% of screen)
                Box(
                    modifier = Modifier
                        .weight(1.05f)
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                ) {
                    CakeStage(
                        tierCount = tierCount,
                        cakeShape = cakeShape,
                        flavor = flavor,
                        frostingColor = frostingColor,
                        cakeStand = cakeStand,
                        cakeMessage = cakeMessage,
                        decorations = decorations,
                        selectedItemId = selectedItemId,
                        onSelectItem = { selectedItemId = it },
                        onDragItem = { id, dx, dy, stageWidth, stageHeight ->
                            val item = decorations.find { it.id == id }
                            if (item != null && stageWidth > 0 && stageHeight > 0) {
                                item.xPercent = (item.xPercent + (dx / stageWidth) * 100f).coerceIn(5f, 95f)
                                item.yPercent = (item.yPercent + (dy / stageHeight) * 100f).coerceIn(5f, 95f)
                            }
                        },
                        flameScale = flameScale,
                        onCycleStyle = { cycleStyle(it) },
                        selectedItem = decorations.find { it.id == selectedItemId },
                        onTransform = { updater ->
                            selectedItemId?.let { id ->
                                val idx = decorations.indexOfFirst { it.id == id }
                                if (idx != -1) {
                                    pushHistory()
                                    updater(decorations[idx])
                                }
                            }
                        },
                        onDuplicate = {
                            selectedItemId?.let { id ->
                                val orig = decorations.find { it.id == id }
                                if (orig != null) {
                                    pushHistory()
                                    sounds.playPop()
                                    val copy = orig.copy(
                                        id = UUID.randomUUID().toString(),
                                        xPercent = (orig.xPercent + 5f).coerceAtMost(90f),
                                        yPercent = (orig.yPercent + 5f).coerceAtMost(90f)
                                    )
                                    decorations.add(copy)
                                    selectedItemId = copy.id
                                }
                            }
                        },
                        onDelete = {
                            selectedItemId?.let { id ->
                                pushHistory()
                                sounds.playPop()
                                decorations.removeAll { it.id == id }
                                selectedItemId = null
                            }
                        }
                    )
                }

                // Bottom Tools Drawer (Remaining height)
                Surface(
                    modifier = Modifier
                        .weight(0.95f)
                        .fillMaxWidth(),
                    color = Color.White,
                    shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
                    shadowElevation = 8.dp
                ) {
                    BakeryControlsPanel(
                        selectedTab = selectedTab,
                        onSelectTab = { selectedTab = it },
                        tabTitles = tabTitles,
                        tierCount = tierCount,
                        onTierChange = {
                            pushHistory()
                            tierCount = it
                            sounds.playTap()
                            checkChallenge()
                        },
                        cakeShape = cakeShape,
                        onShapeChange = {
                            pushHistory()
                            cakeShape = it
                            sounds.playTap()
                        },
                        flavor = flavor,
                        onFlavorChange = {
                            pushHistory()
                            flavor = it
                            sounds.playTap()
                            checkChallenge()
                        },
                        frostingColor = frostingColor,
                        onFrostingChange = {
                            pushHistory()
                            frostingColor = it
                            sounds.playTap()
                        },
                        decorations = decorations,
                        onAddDecoration = { emoji, name, type ->
                            pushHistory()
                            sounds.playPop()
                            val newDec = DecorationInstance(
                                id = UUID.randomUUID().toString(),
                                emoji = emoji,
                                name = name,
                                xPercent = 35f + (Math.random() * 30f).toFloat(),
                                yPercent = 25f + (Math.random() * 30f).toFloat(),
                                scale = 1f,
                                rotation = 0f,
                                isLit = if (type == "candle") true else null
                            )
                            decorations.add(newDec)
                            selectedItemId = newDec.id
                            checkChallenge()
                        },
                        cakeStand = cakeStand,
                        onCakeStandChange = {
                            cakeStand = it
                            sounds.playTap()
                        },
                        bgTheme = bgTheme,
                        onBgThemeChange = {
                            bgTheme = it
                            sounds.playTap()
                        },
                        cakeMessage = cakeMessage,
                        onMessageChange = { cakeMessage = it },
                        canUndo = historyStack.isNotEmpty(),
                        canRedo = redoStack.isNotEmpty(),
                        onUndo = { handleUndo() },
                        onRedo = { handleRedo() },
                        onReset = {
                            pushHistory()
                            sounds.playBoing()
                            decorations.clear()
                            selectedItemId = null
                        }
                    )
                }
            }
        }
    }

    // 4. GALLERY DIALOG
    if (showGalleryDialog) {
        Dialog(onDismissRequest = { showGalleryDialog = false }) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(4.dp, Color(0xFFF472B6)),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("🎂", fontSize = 24.sp)
                            Text(
                                "My Sweet Cake Gallery",
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp,
                                color = Color(0xFF831843)
                            )
                        }
                        IconButton(onClick = { showGalleryDialog = false }) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.Gray)
                        }
                    }

                    HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp), color = Color(0xFFFCE7F3))

                    if (savedCakesArtworks.isEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text("🍰", fontSize = 48.sp)
                            Spacer(Modifier.height(8.dp))
                            Text("No saved cakes yet!", fontWeight = FontWeight.Bold, color = Color.Gray)
                            Text("Decorate a cake and tap 'SAVE'!", fontSize = 12.sp, color = Color.LightGray)
                        }
                    } else {
                        LazyVerticalGrid(
                            columns = GridCells.Fixed(1),
                            modifier = Modifier
                                .heightIn(max = 340.dp)
                                .fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            items(savedCakesArtworks) { artwork ->
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color(0xFFFFF1F2),
                                    border = BorderStroke(1.5.dp, Color(0xFFFECDD3)),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(10.dp),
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
                                                    .size(46.dp)
                                                    .background(Color.White, RoundedCornerShape(12.dp)),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text("🎂", fontSize = 24.sp)
                                            }
                                            Column {
                                                Text(
                                                    artwork.title,
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 13.sp,
                                                    color = Color(0xFF881337)
                                                )
                                                val dateStr = SimpleDateFormat("MMM d, yyyy", Locale.getDefault()).format(Date(artwork.timestamp))
                                                Text(dateStr, fontSize = 10.sp, color = Color.Gray)
                                            }
                                        }

                                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            Button(
                                                onClick = { loadSavedCake(artwork) },
                                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEC4899)),
                                                shape = RoundedCornerShape(10.dp),
                                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                                modifier = Modifier.height(34.dp)
                                            ) {
                                                Text("Open", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            }

                                            IconButton(
                                                onClick = {
                                                    scope.launch {
                                                        withContext(Dispatchers.IO) {
                                                            database.savedArtworkDao().deleteArtwork(artwork)
                                                        }
                                                        sounds.playPop()
                                                    }
                                                },
                                                modifier = Modifier.size(34.dp)
                                            ) {
                                                Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFEF4444), modifier = Modifier.size(18.dp))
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
    }

    // 5. SAVE SUCCESS SNACKBAR / DIALOG
    if (showSaveToast) {
        LaunchedEffect(showSaveToast) {
            kotlinx.coroutines.delay(2200)
            showSaveToast = false
        }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = 60.dp),
            contentAlignment = Alignment.BottomCenter
        ) {
            Surface(
                color = Color(0xFF10B981),
                shape = RoundedCornerShape(16.dp),
                shadowElevation = 8.dp,
                modifier = Modifier.padding(horizontal = 24.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text("🎂", fontSize = 20.sp)
                    Text("Saved to Gallery! +10 Stars ⭐", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }
        }
    }
}

// =============================================================================
// CAKE STAGE DISPLAY & INTERACTIVE DECORATIONS
// =============================================================================

@Composable
fun CakeStage(
    tierCount: Int,
    cakeShape: String,
    flavor: String,
    frostingColor: Color,
    cakeStand: String,
    cakeMessage: String,
    decorations: List<DecorationInstance>,
    selectedItemId: String?,
    onSelectItem: (String) -> Unit,
    onDragItem: (id: String, dx: Float, dy: Float, width: Float, height: Float) -> Unit,
    flameScale: Float,
    onCycleStyle: (Boolean) -> Unit,
    selectedItem: DecorationInstance?,
    onTransform: ((DecorationInstance) -> DecorationInstance) -> Unit,
    onDuplicate: () -> Unit,
    onDelete: () -> Unit
) {
    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .clip(RoundedCornerShape(24.dp))
            .background(Color.White.copy(alpha = 0.85f))
            .border(3.dp, Color(0xFFFFD1DC), RoundedCornerShape(24.dp))
    ) {
        val stageWidth = constraints.maxWidth.toFloat()
        val stageHeight = constraints.maxHeight.toFloat()

        // Style Preset Cycler Bar (Top)
        Surface(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = 8.dp)
                .fillMaxWidth(0.92f),
            shape = RoundedCornerShape(16.dp),
            color = Color.White.copy(alpha = 0.95f),
            shadowElevation = 2.dp,
            border = BorderStroke(1.5.dp, Color(0xFFFBCFE8))
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                TextButton(
                    onClick = { onCycleStyle(false) },
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text("◀ Prev", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color(0xFFBE185D))
                }

                val flavorInfo = FLAVOR_COLORS[flavor]
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Box(
                        modifier = Modifier
                            .size(12.dp)
                            .background(flavorInfo?.base ?: Color.White, CircleShape)
                            .border(1.dp, Color.Black.copy(alpha = 0.2f), CircleShape)
                    )
                    Text(
                        "${flavorInfo?.label ?: flavor} ($tierCount ${if (tierCount == 1) "Tier" else "Tiers"})",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = Color(0xFF831843)
                    )
                }

                TextButton(
                    onClick = { onCycleStyle(true) },
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text("Next ▶", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color(0xFFBE185D))
                }
            }
        }

        // Main Cake Center Area
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.Bottom,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Cake Banner Message
            if (cakeMessage.isNotBlank()) {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFFF472B6)),
                    shadowElevation = 3.dp,
                    modifier = Modifier.padding(bottom = 14.dp)
                ) {
                    Text(
                        cakeMessage,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFFDB2777),
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 4.dp)
                    )
                }
            }

            // The Cake Tiers
            CakeAssemblyView(
                tiers = tierCount,
                shape = cakeShape,
                flavor = flavor,
                frosting = frostingColor
            )

            // Cake Stand Pedestal
            CakeStandPedestal(standId = cakeStand)
        }

        // Interactive Decorations Layer (Absolute position via percentages)
        Box(modifier = Modifier.fillMaxSize()) {
            decorations.forEach { item ->
                val isSelected = item.id == selectedItemId
                val posX = (stageWidth * (item.xPercent / 100f)) - 24.dp.value
                val posY = (stageHeight * (item.yPercent / 100f)) - 24.dp.value

                Box(
                    modifier = Modifier
                        .offset { IntOffset(posX.roundToInt(), posY.roundToInt()) }
                        .pointerInput(item.id) {
                            detectDragGestures(
                                onDragStart = { onSelectItem(item.id) },
                                onDrag = { change, dragAmount ->
                                    change.consume()
                                    onDragItem(item.id, dragAmount.x, dragAmount.y, stageWidth, stageHeight)
                                }
                            )
                        }
                        .graphicsLayer(
                            scaleX = item.scale,
                            scaleY = item.scale,
                            rotationZ = item.rotation
                        )
                        .then(
                            if (isSelected) {
                                Modifier
                                    .border(2.dp, Color(0xFFEC4899), CircleShape)
                                    .background(Color(0xFFFCE7F3).copy(alpha = 0.4f), CircleShape)
                                    .padding(4.dp)
                            } else {
                                Modifier.padding(4.dp)
                            }
                        )
                ) {
                    Text(item.emoji, fontSize = 34.sp)

                    // Candle flame
                    if (item.emoji == "🕯️" && (item.isLit != false)) {
                        Text(
                            "🔥",
                            fontSize = 15.sp,
                            modifier = Modifier
                                .align(Alignment.TopCenter)
                                .offset(y = (-11).dp)
                                .graphicsLayer(scaleX = flameScale, scaleY = flameScale)
                        )
                    }
                }
            }
        }

        // Floating Transform Toolbar (When an item is selected)
        if (selectedItem != null) {
            Surface(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 6.dp),
                shape = RoundedCornerShape(20.dp),
                color = Color.White.copy(alpha = 0.95f),
                shadowElevation = 8.dp,
                border = BorderStroke(1.5.dp, Color(0xFFF472B6))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        selectedItem.name.split(" ")[0],
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF831843),
                        modifier = Modifier.padding(horizontal = 4.dp)
                    )

                    // Scale Up (+)
                    IconButton(
                        onClick = { onTransform { it.scale = (it.scale + 0.15f).coerceAtMost(2.2f); it } },
                        modifier = Modifier.size(28.dp).background(Color(0xFFFDF2F8), RoundedCornerShape(8.dp))
                    ) {
                        Icon(Icons.Default.Add, "Bigger", modifier = Modifier.size(16.dp), tint = Color(0xFFBE185D))
                    }

                    // Scale Down (-)
                    IconButton(
                        onClick = { onTransform { it.scale = (it.scale - 0.15f).coerceAtLeast(0.5f); it } },
                        modifier = Modifier.size(28.dp).background(Color(0xFFFDF2F8), RoundedCornerShape(8.dp))
                    ) {
                        Icon(Icons.Default.Remove, "Smaller", modifier = Modifier.size(16.dp), tint = Color(0xFFBE185D))
                    }

                    // Rotate
                    IconButton(
                        onClick = { onTransform { it.rotation = (it.rotation + 45f) % 360f; it } },
                        modifier = Modifier.size(28.dp).background(Color(0xFFFDF2F8), RoundedCornerShape(8.dp))
                    ) {
                        Icon(Icons.Default.Refresh, "Rotate", modifier = Modifier.size(16.dp), tint = Color(0xFFBE185D))
                    }

                    // Candle flame toggle
                    if (selectedItem.emoji == "🕯️") {
                        IconButton(
                            onClick = { onTransform { it.isLit = !(it.isLit ?: true); it } },
                            modifier = Modifier.size(28.dp).background(Color(0xFFFEF3C7), RoundedCornerShape(8.dp))
                        ) {
                            Text(if (selectedItem.isLit != false) "💨" else "🔥", fontSize = 14.sp)
                        }
                    }

                    // Duplicate
                    IconButton(
                        onClick = onDuplicate,
                        modifier = Modifier.size(28.dp).background(Color(0xFFF1F5F9), RoundedCornerShape(8.dp))
                    ) {
                        Icon(Icons.Default.ContentCopy, "Duplicate", modifier = Modifier.size(14.dp), tint = Color(0xFF475569))
                    }

                    // Delete
                    IconButton(
                        onClick = onDelete,
                        modifier = Modifier.size(28.dp).background(Color(0xFFFFE4E6), RoundedCornerShape(8.dp))
                    ) {
                        Icon(Icons.Default.Delete, "Delete", modifier = Modifier.size(14.dp), tint = Color(0xFFE11D48))
                    }
                }
            }
        }
    }
}

// =============================================================================
// CAKE ASSEMBLY VIEW & TIER DRAWING
// =============================================================================

@Composable
fun CakeAssemblyView(
    tiers: Int,
    shape: String,
    flavor: String,
    frosting: Color
) {
    val flavorInfo = FLAVOR_COLORS[flavor] ?: FLAVOR_COLORS["strawberry"]!!

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Bottom
    ) {
        // Tier 3 (Top)
        if (tiers >= 3) {
            CakeTierLayer(
                width = 110.dp,
                height = 38.dp,
                baseColor = flavorInfo.base,
                accentColor = flavorInfo.accent,
                frostingColor = frosting,
                shape = shape,
                isTop = true
            )
        }

        // Tier 2 (Middle)
        if (tiers >= 2) {
            CakeTierLayer(
                width = 155.dp,
                height = 46.dp,
                baseColor = flavorInfo.base,
                accentColor = flavorInfo.accent,
                frostingColor = frosting,
                shape = shape,
                isTop = tiers == 2
            )
        }

        // Tier 1 (Base)
        CakeTierLayer(
            width = 205.dp,
            height = 54.dp,
            baseColor = flavorInfo.base,
            accentColor = flavorInfo.accent,
            frostingColor = frosting,
            shape = shape,
            isTop = tiers == 1
        )
    }
}

@Composable
fun CakeTierLayer(
    width: androidx.compose.ui.unit.Dp,
    height: androidx.compose.ui.unit.Dp,
    baseColor: Color,
    accentColor: Color,
    frostingColor: Color,
    shape: String,
    isTop: Boolean
) {
    val cornerRadius = when (shape) {
        "heart" -> 28.dp
        "square" -> 10.dp
        else -> 40.dp
    }

    Box(
        modifier = Modifier
            .padding(bottom = if (shape == "round") (-4).dp else (-2).dp)
            .width(width)
            .height(height)
            .clip(RoundedCornerShape(topStart = cornerRadius, topEnd = cornerRadius, bottomStart = 8.dp, bottomEnd = 8.dp))
            .background(
                Brush.verticalGradient(
                    listOf(baseColor, accentColor.copy(alpha = 0.85f))
                )
            )
            .border(2.5.dp, Color.Black.copy(alpha = 0.15f), RoundedCornerShape(topStart = cornerRadius, topEnd = cornerRadius, bottomStart = 8.dp, bottomEnd = 8.dp))
    ) {
        // Frosting Top Glaze
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height * 0.38f)
                .background(frostingColor)
        )

        // Scalloped Drip Frosting effect
        Canvas(modifier = Modifier.fillMaxWidth().height(height * 0.55f)) {
            val dripCount = (size.width / 18.dp.toPx()).toInt().coerceAtLeast(4)
            val dripWidth = size.width / dripCount
            for (i in 0 until dripCount) {
                val cx = (i + 0.5f) * dripWidth
                val cy = size.height * 0.45f
                val radius = dripWidth * 0.52f
                drawCircle(
                    color = frostingColor,
                    radius = radius,
                    center = Offset(cx, cy)
                )
            }
        }

        // Decorative sprinkles on the base
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .padding(bottom = 3.dp, start = 8.dp, end = 8.dp),
            horizontalArrangement = Arrangement.SpaceAround
        ) {
            Text("✨", fontSize = 10.sp, color = Color.White.copy(alpha = 0.8f))
            Text("✨", fontSize = 10.sp, color = Color.White.copy(alpha = 0.8f))
            Text("✨", fontSize = 10.sp, color = Color.White.copy(alpha = 0.8f))
        }
    }
}

@Composable
fun CakeStandPedestal(standId: String) {
    val stand = CAKE_STANDS.find { it.id == standId } ?: CAKE_STANDS[0]

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        // Stand Plate
        Box(
            modifier = Modifier
                .width(235.dp)
                .height(14.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(
                    Brush.verticalGradient(
                        listOf(stand.color, stand.accent)
                    )
                )
                .border(1.5.dp, Color.Black.copy(alpha = 0.12f), RoundedCornerShape(8.dp))
        )

        // Stand Neck
        Box(
            modifier = Modifier
                .width(42.dp)
                .height(16.dp)
                .background(
                    Brush.horizontalGradient(
                        listOf(stand.accent, stand.color, stand.accent)
                    )
                )
        )

        // Stand Base
        Box(
            modifier = Modifier
                .width(115.dp)
                .height(12.dp)
                .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp, bottomStart = 12.dp, bottomEnd = 12.dp))
                .background(
                    Brush.verticalGradient(
                        listOf(stand.color, stand.accent)
                    )
                )
                .shadow(4.dp)
        )
    }
}

// =============================================================================
// BAKERY CONTROLS DRAWER / TABS
// =============================================================================

@Composable
fun BakeryControlsPanel(
    selectedTab: Int,
    onSelectTab: (Int) -> Unit,
    tabTitles: List<String>,
    tierCount: Int,
    onTierChange: (Int) -> Unit,
    cakeShape: String,
    onShapeChange: (String) -> Unit,
    flavor: String,
    onFlavorChange: (String) -> Unit,
    frostingColor: Color,
    onFrostingChange: (Color) -> Unit,
    decorations: List<DecorationInstance>,
    onAddDecoration: (emoji: String, name: String, type: String) -> Unit,
    cakeStand: String,
    onCakeStandChange: (String) -> Unit,
    bgTheme: String,
    onBgThemeChange: (String) -> Unit,
    cakeMessage: String,
    onMessageChange: (String) -> Unit,
    canUndo: Boolean,
    canRedo: Boolean,
    onUndo: () -> Unit,
    onRedo: () -> Unit,
    onReset: () -> Unit
) {
    Column(modifier = Modifier.fillMaxSize()) {
        // 1. Horizontal Scrollable Category Tabs
        ScrollableTabRow(
            selectedTabIndex = selectedTab,
            edgePadding = 8.dp,
            divider = { HorizontalDivider(color = Color(0xFFFCE7F3)) },
            containerColor = Color(0xFFFFF5F7),
            contentColor = Color(0xFFDB2777)
        ) {
            tabTitles.forEachIndexed { index, title ->
                Tab(
                    selected = selectedTab == index,
                    onClick = { onSelectTab(index) },
                    text = {
                        Text(
                            title,
                            fontWeight = if (selectedTab == index) FontWeight.Black else FontWeight.Bold,
                            fontSize = 12.sp,
                            color = if (selectedTab == index) Color(0xFFDB2777) else Color(0xFF9CA3AF)
                        )
                    }
                )
            }
        }

        // 2. Tab Content Area
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(10.dp)
        ) {
            when (selectedTab) {
                // TAB 0: LAYERS & SHAPE
                0 -> {
                    Column(
                        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text("Cake Tiers", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF831843))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(1, 2, 3).forEach { t ->
                                FilterChip(
                                    selected = tierCount == t,
                                    onClick = { onTierChange(t) },
                                    label = { Text("$t ${if (t == 1) "Tier" else "Tiers"}", fontWeight = FontWeight.Bold) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = Color(0xFFEC4899),
                                        selectedLabelColor = Color.White
                                    )
                                )
                            }
                        }

                        HorizontalDivider(color = Color(0xFFFCE7F3))

                        Text("Cake Shape", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF831843))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("round" to "Round ⭕", "square" to "Square ⏹️", "heart" to "Heart 💖").forEach { (shapeKey, shapeLabel) ->
                                FilterChip(
                                    selected = cakeShape == shapeKey,
                                    onClick = { onShapeChange(shapeKey) },
                                    label = { Text(shapeLabel, fontWeight = FontWeight.Bold) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = Color(0xFFEC4899),
                                        selectedLabelColor = Color.White
                                    )
                                )
                            }
                        }
                    }
                }

                // TAB 1: FLAVORS
                1 -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(4),
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(FLAVOR_COLORS.toList()) { (key, info) ->
                            val isSelected = flavor == key
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = if (isSelected) Color(0xFFFDF2F8) else Color(0xFFF8FAFC),
                                border = BorderStroke(if (isSelected) 2.dp else 1.dp, if (isSelected) Color(0xFFEC4899) else Color(0xFFE2E8F0)),
                                modifier = Modifier
                                    .clickable { onFlavorChange(key) }
                                    .padding(2.dp)
                            ) {
                                Column(
                                    modifier = Modifier.padding(6.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(28.dp)
                                            .clip(CircleShape)
                                            .background(info.base)
                                            .border(1.dp, Color.Black.copy(alpha = 0.15f), CircleShape)
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        info.label.split(" ")[0],
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }

                // TAB 2: ICING
                2 -> {
                    Column(
                        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text("Frosting & Icing Glaze", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF831843))
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(FROSTING_COLORS) { color ->
                                val isSelected = frostingColor == color
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(CircleShape)
                                        .background(color)
                                        .border(if (isSelected) 3.dp else 1.5.dp, if (isSelected) Color(0xFFDB2777) else Color(0xFF94A3B8), CircleShape)
                                        .clickable { onFrostingChange(color) }
                                )
                            }
                        }
                    }
                }

                // TAB 3: TOPPINGS
                3 -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(4),
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        items(DECORATION_OPTIONS) { (emoji, name, type) ->
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFFFFF1F2),
                                border = BorderStroke(1.dp, Color(0xFFFBCFE8)),
                                modifier = Modifier
                                    .clickable { onAddDecoration(emoji, name, type) }
                            ) {
                                Column(
                                    modifier = Modifier.padding(6.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(emoji, fontSize = 24.sp)
                                    Text(
                                        name,
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF831843),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }

                // TAB 4: STAND
                4 -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(CAKE_STANDS) { s ->
                            val isSelected = cakeStand == s.id
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = if (isSelected) Color(0xFFFEF3C7) else Color(0xFFF8FAFC),
                                border = BorderStroke(if (isSelected) 2.dp else 1.dp, if (isSelected) Color(0xFFF59E0B) else Color(0xFFE2E8F0)),
                                modifier = Modifier.clickable { onCakeStandChange(s.id) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(24.dp)
                                            .clip(CircleShape)
                                            .background(s.color)
                                            .border(1.dp, Color.Black.copy(alpha = 0.15f), CircleShape)
                                    )
                                    Text(s.name, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                // TAB 5: THEME
                5 -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(BACKGROUND_THEMES) { theme ->
                            val isSelected = bgTheme == theme.id
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = if (isSelected) Color(0xFFFCE7F3) else Color(0xFFF8FAFC),
                                border = BorderStroke(if (isSelected) 2.dp else 1.dp, if (isSelected) Color(0xFFEC4899) else Color(0xFFE2E8F0)),
                                modifier = Modifier.clickable { onBgThemeChange(theme.id) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(24.dp)
                                            .clip(CircleShape)
                                            .background(Brush.linearGradient(theme.bgGradient))
                                    )
                                    Text(theme.name, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                // TAB 6: MESSAGE
                6 -> {
                    Column(
                        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = cakeMessage,
                            onValueChange = onMessageChange,
                            label = { Text("Cake Message") },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        )

                        Text("Quick Celebrations:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.Gray)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("Happy Birthday!", "Super Star!", "Sweet Party!").forEach { msg ->
                                SuggestionChip(
                                    onClick = { onMessageChange(msg) },
                                    label = { Text(msg, fontSize = 10.sp) }
                                )
                            }
                        }
                    }
                }
            }
        }

        // 3. Bottom Undo / Redo / Reset Toolbar
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color(0xFFFFF0F5),
            border = BorderStroke(1.dp, Color(0xFFFBCFE8))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = onUndo,
                        enabled = canUndo,
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                        modifier = Modifier.height(34.dp)
                    ) {
                        Icon(Icons.Default.Undo, contentDescription = "Undo", modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Undo", fontSize = 11.sp)
                    }

                    OutlinedButton(
                        onClick = onRedo,
                        enabled = canRedo,
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                        modifier = Modifier.height(34.dp)
                    ) {
                        Text("Redo", fontSize = 11.sp)
                        Spacer(Modifier.width(4.dp))
                        Icon(Icons.Default.Redo, contentDescription = "Redo", modifier = Modifier.size(14.dp))
                    }
                }

                Button(
                    onClick = onReset,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFE4E6)),
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp)
                ) {
                    Text("Clear All", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFBE123C))
                }
            }
        }
    }
}
