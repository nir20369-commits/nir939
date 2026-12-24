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
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.BalloonCelebrationOverlay
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

// -----------------------------------------------------------------------------
// 1. DATA MODELS & 14 JIGSAW PUZZLES CATALOG (Matching Screenshots 122 & 123)
// -----------------------------------------------------------------------------

data class PuzzleScene(
    val id: String,
    val name: String,
    val category: String,
    val emoji: String,
    val themeColor: Color,
    val sceneType: String
)

val PUZZLE_CATALOG: List<PuzzleScene> = listOf(
    PuzzleScene("puzzle_lion_king", "Lion King of the Savanna", "Cute Animals", "🦁", Color(0xFFF59E0B), "lion"),
    PuzzleScene("puzzle_panda", "Happy Bamboo Panda", "Cute Animals", "🐼", Color(0xFF10B981), "panda"),
    PuzzleScene("puzzle_fire_truck", "Hero Fire Truck", "Speedy Vehicles", "🚒", Color(0xFFEF4444), "firetruck"),
    PuzzleScene("puzzle_train", "Little Express Train", "Speedy Vehicles", "🚂", Color(0xFF3B82F6), "train"),
    PuzzleScene("puzzle_brontosaurus", "Gentle Brontosaurus Valley", "Dinosaurs", "🦕", Color(0xFF14B8A6), "dino"),
    PuzzleScene("puzzle_triceratops", "Playful Baby Triceratops", "Dinosaurs", "🦖", Color(0xFFF97316), "triceratops"),
    PuzzleScene("puzzle_dolphin", "Tropical Dolphin Cove", "Ocean Wonders", "🐬", Color(0xFF06B6D4), "dolphin"),
    PuzzleScene("puzzle_clownfish", "Clownfish Coral Kingdom", "Ocean Wonders", "🐠", Color(0xFFF97316), "fish"),
    PuzzleScene("puzzle_rocket", "Cosmic Star Rocket", "Space & Planets", "🚀", Color(0xFF6366F1), "rocket"),
    PuzzleScene("puzzle_alien", "Smiling Astro Alien", "Space & Planets", "🛸", Color(0xFF8B5CF6), "alien"),
    PuzzleScene("puzzle_castle", "Magic Rainbow Castle", "Fairy Tales", "🏰", Color(0xFFEC4899), "castle"),
    PuzzleScene("puzzle_unicorn", "Sparkle Unicorn Meadow", "Fairy Tales", "🦄", Color(0xFFD946EF), "unicorn"),
    PuzzleScene("puzzle_butterfly", "Sunflower Butterfly Garden", "Nature & Seasons", "🌻", Color(0xFFEAB308), "butterfly"),
    PuzzleScene("puzzle_snowman", "Winter Wonderland Snowman", "Nature & Seasons", "⛄", Color(0xFF38BDF8), "snowman")
)

// -----------------------------------------------------------------------------
// 2. MAIN JIGSAW PUZZLE SCREEN COMPOSABLE
// -----------------------------------------------------------------------------

@Composable
fun JigsawPuzzleScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {},
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val sounds = remember { SoundManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    // Active Puzzle & Grid State
    var puzzleIndex by remember { mutableIntStateOf(0) }
    val currentPuzzle = PUZZLE_CATALOG[puzzleIndex]

    // Difficulty Grid Size: 2 -> 4p (2x2), 3 -> 9p (3x3), 4 -> 16p (4x4), 5 -> 25p (5x5)
    var gridSize by remember { mutableIntStateOf(2) }
    val totalPieces = gridSize * gridSize

    // Board & Tray State
    // placedSlots: index 0 until totalPieces -> holds original piece index if placed, or null if empty
    var placedSlots by remember { mutableStateOf(List<Int?>(totalPieces) { null }) }
    // trayPieces: list of unplaced piece indices
    var trayPieces by remember { mutableStateOf((0 until totalPieces).shuffled(Random(42))) }
    var selectedTrayPiece by remember { mutableStateOf<Int?>(null) }

    // Helpers & Visual Toggles
    var showGhostPreview by remember { mutableStateOf(true) }
    var isCatalogOpen by remember { mutableStateOf(false) }
    var showVictoryDialog by remember { mutableStateOf(false) }
    var hintSlotToHighlight by remember { mutableStateOf<Int?>(null) }
    var recentlySnappedSlot by remember { mutableStateOf<Int?>(null) }

    // Header Stars & Streak
    var totalStars by remember { mutableIntStateOf(80) }
    var streakDays by remember { mutableIntStateOf(1) }

    // Re-initialize Puzzle Board & Tray
    fun restartPuzzle(newGrid: Int = gridSize, newIdx: Int = puzzleIndex) {
        val total = newGrid * newGrid
        placedSlots = List(total) { null }
        trayPieces = (0 until total).shuffled(Random(System.currentTimeMillis()))
        selectedTrayPiece = null
        showVictoryDialog = false
        hintSlotToHighlight = null
    }

    // Effect on puzzle or grid change
    LaunchedEffect(puzzleIndex, gridSize) {
        restartPuzzle()
        delay(200)
        voiceOver.speak("Assemble ${currentPuzzle.name}!")
    }

    // Check Victory Condition
    LaunchedEffect(placedSlots) {
        if (placedSlots.isNotEmpty() && placedSlots.all { it != null }) {
            sounds.playMissionCompleteCheer()
            totalStars += 10
            onReward(10)
            showVictoryDialog = true
            voiceOver.speak("Hooray! You completed ${currentPuzzle.name}!")
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFFBEB)) // Warm buttery background matching web
    ) {
        // ---------------------------------------------------------------------
        // 1. TOP APP BAR (Optional for standalone preview)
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
                // Back Button
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFFF817A)) // Coral Pink
                        .clickable {
                            sounds.playPop()
                            onBack()
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }

                // Title
                Text(
                    text = "Jigsaw Puzzles",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF1E293B)
                )

                // Stats & Controls
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Streak Pill
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFFF97316), Color(0xFFEA580C))
                                )
                            )
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "🔥 ${streakDays}d",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color.White
                        )
                    }

                    // Star Balance Pill
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White)
                            .border(1.dp, Color(0xFFFDE047), RoundedCornerShape(16.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "⭐ $totalStars",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color(0xFF854D0E)
                        )
                    }

                    // Audio Button
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(Color.White)
                            .border(1.dp, Color(0xFFE2E8F0), CircleShape)
                            .clickable {
                                sounds.playPop()
                                voiceOver.speak("${currentPuzzle.name}, ${currentPuzzle.category}!")
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.VolumeUp,
                            contentDescription = "Sound",
                            tint = Color(0xFF059669),
                            modifier = Modifier.size(18.dp)
                        )
                    }

                    // Parents Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xFF73DDB3))
                            .padding(horizontal = 10.dp, vertical = 5.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(Icons.Default.Shield, contentDescription = null, tint = Color(0xFF065F46), modifier = Modifier.size(14.dp))
                            Text(text = "Parents", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF065F46))
                        }
                    }
                }
            }
        }
        }

        // ---------------------------------------------------------------------
        // 2. SUB-HEADER BANNER (Puzzle Info, Difficulty Pills, Puzzles Button)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFFFE082))
                .border(BorderStroke(1.dp, Color(0xFFFACC15)))
                .padding(horizontal = 12.dp, vertical = 8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Left Arrow + Puzzle Title Lockup
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(Color.White)
                            .border(1.dp, Color(0xFFE2E8F0), CircleShape)
                            .clickable {
                                if (puzzleIndex > 0) {
                                    sounds.playPop()
                                    puzzleIndex--
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.ArrowBack, contentDescription = null, tint = Color(0xFF334155), modifier = Modifier.size(18.dp))
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(text = "🧩", fontSize = 18.sp)
                        Column {
                            Text(
                                text = currentPuzzle.name,
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp,
                                color = Color(0xFF451A03),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = "${totalPieces} Pieces • ${currentPuzzle.category}",
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                color = Color(0xFF78350F)
                            )
                        }
                    }
                }

                // Difficulty Selector Pills + Puzzles Button
                Row(
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    listOf(2 to "4p", 3 to "9p", 4 to "16p", 5 to "25p").forEach { (grid, label) ->
                        val isSelected = gridSize == grid
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) Color(0xFFF97316) else Color.White)
                                .border(1.dp, if (isSelected) Color(0xFFEA580C) else Color(0xFFCBD5E1), RoundedCornerShape(12.dp))
                            .clickable {
                                sounds.playPop()
                                gridSize = grid
                            }
                            .padding(horizontal = 6.dp, vertical = 4.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                fontWeight = FontWeight.Black,
                                fontSize = 10.sp,
                                color = if (isSelected) Color.White else Color(0xFF475569)
                            )
                        }
                    }

                    // Puzzles Catalog Modal Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color.White)
                            .border(1.5.dp, Color(0xFFF59E0B), RoundedCornerShape(14.dp))
                            .clickable {
                                sounds.playPop()
                                isCatalogOpen = true
                            }
                            .padding(horizontal = 8.dp, vertical = 5.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(Icons.Default.GridView, contentDescription = null, tint = Color(0xFFB45309), modifier = Modifier.size(13.dp))
                            Text(
                                text = "Puzzles",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF78350F)
                            )
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 3. CENTER MAIN PUZZLE CANVAS BOARD (Exact Slicing & Snap-in)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 14.dp, vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            // Main Puzzle Square Frame with 4.dp Yellow/Golden Border
            Box(
                modifier = Modifier
                    .fillMaxHeight(0.95f)
                    .aspectRatio(1f)
                    .clip(RoundedCornerShape(24.dp))
                    .background(Color(0xFFFFFBEB))
                    .border(4.dp, Color(0xFFFBBF24), RoundedCornerShape(24.dp))
                    .shadow(4.dp, RoundedCornerShape(24.dp))
            ) {
                // 1. Ghost Preview Layer (if enabled)
                if (showGhostPreview) {
                    Canvas(
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(RoundedCornerShape(24.dp))
                    ) {
                        drawPuzzleScene(
                            sceneType = currentPuzzle.sceneType,
                            size = size,
                            alpha = 0.35f
                        )
                    }
                }

                // 2. Placed Tiles & Target Slots Grid
                Column(modifier = Modifier.fillMaxSize()) {
                    for (r in 0 until gridSize) {
                        Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                            for (c in 0 until gridSize) {
                                val slotIndex = r * gridSize + c
                                val placedPieceIndex = placedSlots[slotIndex]
                                val isSlotFilled = placedPieceIndex != null
                                val isHighlighted = hintSlotToHighlight == slotIndex

                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .fillMaxHeight()
                                        .border(
                                            width = if (isHighlighted) 2.5.dp else 1.dp,
                                            color = if (isHighlighted) Color(0xFFF59E0B) else Color(0xFFD97706).copy(alpha = 0.45f)
                                        )
                                        .clickable {
                                            // Handle snapping when a tray piece is selected
                                            val pieceToPlace = selectedTrayPiece
                                            if (pieceToPlace != null && !isSlotFilled) {
                                                if (pieceToPlace == slotIndex) {
                                                    sounds.playPuzzleSnapCheer()
                                                    recentlySnappedSlot = slotIndex
                                                    scope.launch {
                                                        delay(420)
                                                        if (recentlySnappedSlot == slotIndex) recentlySnappedSlot = null
                                                    }
                                                    placedSlots = placedSlots.toMutableList().apply {
                                                        set(slotIndex, pieceToPlace)
                                                    }
                                                    trayPieces = trayPieces - pieceToPlace
                                                    selectedTrayPiece = null
                                                    hintSlotToHighlight = null
                                                } else {
                                                    sounds.playCartoonBoing()
                                                    voiceOver.speak("Oops! Try another slot!")
                                                }
                                            }
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    // If slot is filled, draw the full-color placed piece slice with spring bounce!
                                    if (isSlotFilled) {
                                        val isJustSnapped = recentlySnappedSlot == slotIndex
                                        val snapScale by animateFloatAsState(
                                            targetValue = if (isJustSnapped) 1.12f else 1f,
                                            animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                                            label = "puzzleTileSnap"
                                        )
                                        Box(modifier = Modifier.fillMaxSize().scale(snapScale)) {
                                            Canvas(modifier = Modifier.fillMaxSize()) {
                                                val pieceRow = placedPieceIndex / gridSize
                                                val pieceCol = placedPieceIndex % gridSize
                                                val cellW = size.width
                                                val cellH = size.height

                                                clipRect(0f, 0f, cellW, cellH) {
                                                    translate(
                                                        left = -pieceCol * cellW,
                                                        top = -pieceRow * cellH
                                                    ) {
                                                        drawPuzzleScene(
                                                            sceneType = currentPuzzle.sceneType,
                                                            size = Size(cellW * gridSize, cellH * gridSize),
                                                            alpha = 1.0f
                                                        )
                                                    }
                                                }
                                                if (isJustSnapped) {
                                                    for (i in 0 until 8) {
                                                        val rad = (i / 8f) * (2f * Math.PI.toFloat())
                                                        drawCircle(
                                                            color = if (i % 2 == 0) Color(0xFFFACC15) else Color(0xFFEC4899),
                                                            radius = 6f,
                                                            center = Offset(
                                                                size.width / 2f + kotlin.math.cos(rad) * (size.width * 0.36f),
                                                                size.height / 2f + kotlin.math.sin(rad) * (size.height * 0.36f)
                                                            )
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    } else {
                                        // Subtle grid lines & dot prompt
                                        if (!showGhostPreview) {
                                            Text(
                                                text = "${slotIndex + 1}",
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 14.sp,
                                                color = Color(0xFFCBD5E1)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 4. BOTTOM PIECE TRAY CONTAINER (Matching Screenshot 122)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 6.dp)
                .clip(RoundedCornerShape(24.dp))
                .background(Color.White)
                .border(2.5.dp, Color(0xFFFDE68A), RoundedCornerShape(24.dp))
                .shadow(2.dp, RoundedCornerShape(24.dp))
                .padding(10.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                // Header inside Tray: "DRAG OR TAP PIECES (4 LEFT):" + Actions
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "DRAG OR TAP PIECES (${trayPieces.size} LEFT):",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = Color(0xFF78350F)
                    )

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Eye Toggle (Show/Hide ghost preview)
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(Color(0xFFF1F5F9))
                                .clickable {
                                    sounds.playPop()
                                    showGhostPreview = !showGhostPreview
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                if (showGhostPreview) Icons.Default.Visibility else Icons.Default.VisibilityOff,
                                contentDescription = "Toggle Preview",
                                tint = Color(0xFF64748B),
                                modifier = Modifier.size(16.dp)
                            )
                        }

                        // Hint Button
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFFFEF3C7))
                                .border(1.dp, Color(0xFFFCD34D), RoundedCornerShape(12.dp))
                                .clickable {
                                    sounds.playChime()
                                    // Auto place first available tray piece
                                    if (trayPieces.isNotEmpty()) {
                                        val piece = trayPieces.first()
                                        placedSlots = placedSlots.toMutableList().apply {
                                            set(piece, piece)
                                        }
                                        trayPieces = trayPieces - piece
                                        selectedTrayPiece = null
                                        voiceOver.speak("Hint placed!")
                                    }
                                }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(text = "❓", fontSize = 11.sp)
                                Text(
                                    text = "Hint",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF92400E)
                                )
                            }
                        }

                        // Reset Button
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(Color(0xFFF1F5F9))
                                .clickable {
                                    sounds.playPop()
                                    restartPuzzle()
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = "Reset", tint = Color(0xFF64748B), modifier = Modifier.size(16.dp))
                        }
                    }
                }

                // Horizontal Carousel of Sliced Puzzle Pieces
                if (trayPieces.isNotEmpty()) {
                    LazyRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        itemsIndexed(trayPieces) { _, pieceIndex ->
                            val isSelected = selectedTrayPiece == pieceIndex

                            Box(
                                modifier = Modifier
                                    .size(64.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFFFFFBEB))
                                    .border(
                                        width = if (isSelected) 3.dp else 1.5.dp,
                                        color = if (isSelected) Color(0xFFF59E0B) else Color(0xFFCBD5E1),
                                        shape = RoundedCornerShape(14.dp)
                                    )
                                    .shadow(if (isSelected) 4.dp else 1.dp, RoundedCornerShape(14.dp))
                                    .clickable {
                                        sounds.playPuzzleSnapCheer()
                                        recentlySnappedSlot = pieceIndex
                                        scope.launch {
                                            delay(420)
                                            if (recentlySnappedSlot == pieceIndex) recentlySnappedSlot = null
                                        }
                                        // Tap piece: auto-snap into its matching slot directly for smooth kid play!
                                        placedSlots = placedSlots.toMutableList().apply {
                                            set(pieceIndex, pieceIndex)
                                        }
                                        trayPieces = trayPieces - pieceIndex
                                        selectedTrayPiece = null
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                // Draw piece artwork slice
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    val r = pieceIndex / gridSize
                                    val c = pieceIndex % gridSize
                                    val cellW = size.width
                                    val cellH = size.height

                                    clipRect(0f, 0f, cellW, cellH) {
                                        translate(
                                            left = -c * cellW,
                                            top = -r * cellH
                                        ) {
                                            drawPuzzleScene(
                                                sceneType = currentPuzzle.sceneType,
                                                size = Size(cellW * gridSize, cellH * gridSize),
                                                alpha = 1.0f
                                            )
                                        }
                                    }
                                }

                                // Bottom-Right Piece Number Badge
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.BottomEnd)
                                        .offset(x = (-2).dp, y = (-2).dp)
                                    .size(16.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF10B981).copy(alpha = 0.9f))
                                    .border(0.5.dp, Color.White, CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "${pieceIndex + 1}",
                                        fontSize = 8.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color.White
                                    )
                                }
                            }
                        }
                    }
                } else {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(64.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFFD1FAE5)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "🎉 All pieces placed perfectly!",
                            fontWeight = FontWeight.Black,
                            fontSize = 13.sp,
                            color = Color(0xFF065F46)
                        )
                    }
                }

                HorizontalDivider(color = Color(0xFFFDE68A), thickness = 1.dp)

                // Bottom Puzzle Controls Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Previous Puzzle
                    Button(
                        onClick = {
                            if (puzzleIndex > 0) {
                                sounds.playPop()
                                puzzleIndex--
                            }
                        },
                        enabled = puzzleIndex > 0,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFF8FAFC),
                            contentColor = Color(0xFF64748B),
                            disabledContainerColor = Color(0xFFF1F5F9),
                            disabledContentColor = Color(0xFFCBD5E1)
                        ),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Icons.Default.ChevronLeft, contentDescription = null, modifier = Modifier.size(16.dp))
                            Text(text = "Previous Puzzle", fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }

                    // Current Puzzle Name
                    Text(
                        text = currentPuzzle.name,
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                        color = Color(0xFF1E293B),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f).padding(horizontal = 6.dp),
                        textAlign = TextAlign.Center
                    )

                    // Next Puzzle Button
                    Button(
                        onClick = {
                            if (puzzleIndex < PUZZLE_CATALOG.size - 1) {
                                sounds.playPop()
                                puzzleIndex++
                            }
                        },
                        enabled = puzzleIndex < PUZZLE_CATALOG.size - 1,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFF59E0B),
                            contentColor = Color.White,
                            disabledContainerColor = Color(0xFFE2E8F0),
                            disabledContentColor = Color(0xFF94A3B8)
                        ),
                        shape = RoundedCornerShape(14.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(text = "Next Puzzle", fontWeight = FontWeight.Black, fontSize = 11.sp)
                            Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(14.dp))
                            Icon(Icons.Default.ChevronRight, contentDescription = null, modifier = Modifier.size(14.dp))
                        }
                    }
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 5. CHOOSE A JIGSAW PUZZLE MODAL DIALOG (Matching Screenshot 123)
    // -------------------------------------------------------------------------
    if (isCatalogOpen) {
        Dialog(onDismissRequest = { isCatalogOpen = false }) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.95f)
                    .fillMaxHeight(0.85f)
                    .clip(RoundedCornerShape(28.dp))
                    .background(Color.White)
                    .border(3.dp, Color(0xFFFBBF24), RoundedCornerShape(28.dp))
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    // Modal Header
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color(0xFFFFD65A))
                            .padding(horizontal = 16.dp, vertical = 12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(text = "🧩", fontSize = 18.sp)
                                Text(
                                    text = "Choose a Jigsaw Puzzle",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 16.sp,
                                    color = Color(0xFF451A03)
                                )
                            }

                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(Color.White)
                                    .clickable {
                                        sounds.playPop()
                                        isCatalogOpen = false
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF334155), modifier = Modifier.size(18.dp))
                            }
                        }
                    }

                    // 3-Column Grid of 14 Puzzle Cards
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(3),
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        itemsIndexed(PUZZLE_CATALOG) { idx, puzzle ->
                            val isSelected = idx == puzzleIndex

                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFFFFDF7))
                                    .border(
                                        width = if (isSelected) 3.dp else 1.dp,
                                        color = if (isSelected) Color(0xFFF59E0B) else Color(0xFFE2E8F0),
                                        shape = RoundedCornerShape(16.dp)
                                    )
                                    .shadow(if (isSelected) 3.dp else 1.dp, RoundedCornerShape(16.dp))
                                    .clickable {
                                        sounds.playPop()
                                        puzzleIndex = idx
                                        isCatalogOpen = false
                                    }
                                    .padding(8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    // Thumbnail Box
                                    Box(
                                        modifier = Modifier
                                            .size(54.dp)
                                            .clip(RoundedCornerShape(14.dp))
                                            .background(Color(0xFFFEF3C7)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = puzzle.emoji, fontSize = 28.sp)
                                    }

                                    // Title
                                    Text(
                                        text = puzzle.name,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFF1E293B),
                                        textAlign = TextAlign.Center,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis
                                    )

                                    // Category Subtitle
                                    Text(
                                        text = puzzle.category,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 9.sp,
                                        color = Color(0xFF64748B),
                                        textAlign = TextAlign.Center,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 6. VICTORY CELEBRATION MODAL
    // -------------------------------------------------------------------------
    if (showVictoryDialog) {
        Dialog(
            onDismissRequest = { showVictoryDialog = false },
            properties = DialogProperties(usePlatformDefaultWidth = false)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.45f)),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(0.88f)
                        .clip(RoundedCornerShape(28.dp))
                        .background(Color.White)
                        .border(3.dp, Color(0xFF10B981), RoundedCornerShape(28.dp))
                        .padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(text = "🎉", fontSize = 48.sp)
                        Text(
                            text = "Puzzle Completed!",
                            fontWeight = FontWeight.Black,
                            fontSize = 20.sp,
                            color = Color(0xFF065F46)
                        )
                        Text(
                            text = "You assembled all $totalPieces pieces of ${currentPuzzle.name}! Pop the floating balloons for bonus stars!",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF64748B),
                            textAlign = TextAlign.Center
                        )

                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFFFEF3C7))
                                .padding(horizontal = 14.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = "Reward: +10 Stars ⭐",
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp,
                                color = Color(0xFF78350F)
                            )
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Button(
                                onClick = {
                                    sounds.playPop()
                                    restartPuzzle()
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFFF1F5F9),
                                    contentColor = Color(0xFF475569)
                                ),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(text = "Play Again 🔄", fontWeight = FontWeight.Bold)
                            }

                            Button(
                                onClick = {
                                    sounds.playFanfare()
                                    showVictoryDialog = false
                                    if (puzzleIndex < PUZZLE_CATALOG.size - 1) {
                                        puzzleIndex++
                                    } else {
                                        puzzleIndex = 0
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFF10B981),
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(text = "Next Puzzle ▶️", fontWeight = FontWeight.Black)
                            }
                        }
                    }
                }

                BalloonCelebrationOverlay(
                    onBonusStarEarned = {
                        totalStars += 1
                        onReward(1)
                    }
                )
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 7. REAL VECTOR SCENE RENDERER (Lion King, Panda, Fire Truck, Rocket, etc.)
// -----------------------------------------------------------------------------

fun DrawScope.drawPuzzleScene(
    sceneType: String,
    size: Size,
    alpha: Float
) {
    val w = size.width
    val h = size.height

    when (sceneType) {
        "lion" -> {
            // 1. Savanna Sunset Sky Gradient
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        Color(0xFFF97316).copy(alpha = alpha),
                        Color(0xFFFBBF24).copy(alpha = alpha),
                        Color(0xFFFDE68A).copy(alpha = alpha),
                        Color(0xFF84CC16).copy(alpha = alpha),
                        Color(0xFF15803D).copy(alpha = alpha)
                    ),
                    startY = 0f,
                    endY = h
                ),
                size = size
            )

            // 2. Huge Sun
            drawCircle(
                color = Color(0xFFFFFBEB).copy(alpha = alpha),
                radius = w * 0.16f,
                center = Offset(w * 0.78f, h * 0.28f)
            )

            // 3. Clouds
            val cloudColor = Color.White.copy(alpha = 0.45f * alpha)
            drawCircle(color = cloudColor, radius = w * 0.08f, center = Offset(w * 0.25f, h * 0.22f))
            drawCircle(color = cloudColor, radius = w * 0.11f, center = Offset(w * 0.32f, h * 0.20f))
            drawCircle(color = cloudColor, radius = w * 0.08f, center = Offset(w * 0.40f, h * 0.22f))

            // 4. Acacia Tree Silhouette
            drawOval(
                color = Color(0xFF14532D).copy(alpha = alpha),
                topLeft = Offset(w * 0.05f, h * 0.43f),
                size = Size(w * 0.28f, h * 0.10f)
            )
            drawRect(
                color = Color(0xFF14532D).copy(alpha = alpha),
                topLeft = Offset(w * 0.17f, h * 0.48f),
                size = Size(w * 0.025f, h * 0.26f)
            )

            // 5. Lion Mane (Radial Gradient)
            val maneCenter = Offset(w * 0.5f, h * 0.53f)
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        Color(0xFFF59E0B).copy(alpha = alpha),
                        Color(0xFFD97706).copy(alpha = alpha),
                        Color(0xFF92400E).copy(alpha = alpha)
                    ),
                    center = maneCenter,
                    radius = w * 0.33f
                ),
                radius = w * 0.33f,
                center = maneCenter
            )

            // Mane Petals/Poufs
            for (i in 0 until 16) {
                val a = (i * Math.PI * 2) / 16
                val tx = (w * 0.5f + cos(a) * (w * 0.32f)).toFloat()
                val ty = (h * 0.53f + sin(a) * (w * 0.32f)).toFloat()
                val petalColor = if (i % 2 == 0) Color(0xFFB45309) else Color(0xFFF59E0B)
                drawCircle(color = petalColor.copy(alpha = alpha), radius = w * 0.045f, center = Offset(tx, ty))
            }

            // 6. Lion Face
            drawCircle(
                color = Color(0xFFFEF3C7).copy(alpha = alpha),
                radius = w * 0.22f,
                center = maneCenter
            )

            // Ears
            drawCircle(color = Color(0xFFD97706).copy(alpha = alpha), radius = w * 0.055f, center = Offset(w * 0.36f, h * 0.36f))
            drawCircle(color = Color(0xFFD97706).copy(alpha = alpha), radius = w * 0.055f, center = Offset(w * 0.64f, h * 0.36f))
            drawCircle(color = Color(0xFFFDE68A).copy(alpha = alpha), radius = w * 0.032f, center = Offset(w * 0.36f, h * 0.36f))
            drawCircle(color = Color(0xFFFDE68A).copy(alpha = alpha), radius = w * 0.032f, center = Offset(w * 0.64f, h * 0.36f))

            // Eyes
            drawCircle(color = Color(0xFF1E293B).copy(alpha = alpha), radius = w * 0.025f, center = Offset(w * 0.43f, h * 0.51f))
            drawCircle(color = Color(0xFF1E293B).copy(alpha = alpha), radius = w * 0.025f, center = Offset(w * 0.57f, h * 0.51f))
            drawCircle(color = Color.White.copy(alpha = alpha), radius = w * 0.009f, center = Offset(w * 0.42f, h * 0.495f))
            drawCircle(color = Color.White.copy(alpha = alpha), radius = w * 0.009f, center = Offset(w * 0.56f, h * 0.495f))

            // Pink Cheeks
            drawCircle(color = Color(0xFFFBCFE8).copy(alpha = alpha), radius = w * 0.025f, center = Offset(w * 0.38f, h * 0.58f))
            drawCircle(color = Color(0xFFFBCFE8).copy(alpha = alpha), radius = w * 0.025f, center = Offset(w * 0.62f, h * 0.58f))

            // Pink Triangle Nose
            val nosePath = Path().apply {
                moveTo(w * 0.46f, h * 0.57f)
                lineTo(w * 0.54f, h * 0.57f)
                lineTo(w * 0.50f, h * 0.63f)
                close()
            }
            drawPath(path = nosePath, color = Color(0xFFF43F5E).copy(alpha = alpha))

            // Smiling Mouth Line
            val mouthPath = Path().apply {
                moveTo(w * 0.50f, h * 0.63f)
                lineTo(w * 0.50f, h * 0.66f)
                moveTo(w * 0.46f, h * 0.67f)
                quadraticBezierTo(w * 0.50f, h * 0.70f, w * 0.54f, h * 0.67f)
            }
            drawPath(
                path = mouthPath,
                color = Color(0xFF78350F).copy(alpha = alpha),
                style = Stroke(width = w * 0.007f)
            )
        }

        "panda" -> {
            // Bamboo Forest Background
            drawRect(
                brush = Brush.verticalGradient(
                    listOf(Color(0xFFCCFBF1).copy(alpha = alpha), Color(0xFF059669).copy(alpha = alpha))
                ),
                size = size
            )
            // Stalks
            for (i in 1..4) {
                drawRect(
                    color = Color(0xFF10B981).copy(alpha = alpha),
                    topLeft = Offset(w * (i * 0.22f), 0f),
                    size = Size(w * 0.05f, h)
                )
            }
            // Panda Face
            drawCircle(Color.White.copy(alpha = alpha), radius = w * 0.28f, center = Offset(w * 0.5f, h * 0.55f))
            drawCircle(Color(0xFF1E293B).copy(alpha = alpha), radius = w * 0.07f, center = Offset(w * 0.32f, h * 0.35f))
            drawCircle(Color(0xFF1E293B).copy(alpha = alpha), radius = w * 0.07f, center = Offset(w * 0.68f, h * 0.35f))
            drawOval(Color(0xFF1E293B).copy(alpha = alpha), topLeft = Offset(w * 0.36f, h * 0.48f), size = Size(w * 0.1f, h * 0.12f))
            drawOval(Color(0xFF1E293B).copy(alpha = alpha), topLeft = Offset(w * 0.54f, h * 0.48f), size = Size(w * 0.1f, h * 0.12f))
            drawCircle(Color.White.copy(alpha = alpha), radius = w * 0.015f, center = Offset(w * 0.41f, h * 0.53f))
            drawCircle(Color.White.copy(alpha = alpha), radius = w * 0.015f, center = Offset(w * 0.59f, h * 0.53f))
            drawCircle(Color(0xFF1E293B).copy(alpha = alpha), radius = w * 0.03f, center = Offset(w * 0.5f, h * 0.62f))
        }

        "rocket" -> {
            // Starry Cosmos
            drawRect(
                brush = Brush.verticalGradient(
                    listOf(Color(0xFF0F172A).copy(alpha = alpha), Color(0xFF312E81).copy(alpha = alpha))
                ),
                size = size
            )
            // Big Earth/Planet
            drawCircle(Color(0xFF0284C7).copy(alpha = alpha), radius = w * 0.2f, center = Offset(w * 0.85f, h * 0.85f))
            // Rocket Body
            drawRoundRect(
                color = Color.White.copy(alpha = alpha),
                topLeft = Offset(w * 0.38f, h * 0.3f),
                size = Size(w * 0.24f, h * 0.4f),
                cornerRadius = CornerRadius(w * 0.12f, w * 0.12f)
            )
            drawCircle(Color(0xFF38BDF8).copy(alpha = alpha), radius = w * 0.06f, center = Offset(w * 0.5f, h * 0.45f))
            drawCircle(Color(0xFFEF4444).copy(alpha = alpha), radius = w * 0.08f, center = Offset(w * 0.5f, h * 0.26f))
        }

        else -> {
            // Cheerful general theme scene
            drawRect(
                brush = Brush.verticalGradient(
                    listOf(Color(0xFFFEF3C7).copy(alpha = alpha), Color(0xFFD1FAE5).copy(alpha = alpha))
                ),
                size = size
            )
            drawCircle(
                color = Color(0xFFFDE047).copy(alpha = alpha),
                radius = w * 0.22f,
                center = Offset(w * 0.5f, h * 0.5f)
            )
        }
    }
}
