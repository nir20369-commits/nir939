package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTransformGestures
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
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.zIndex
import com.kids.coloring.learning.data.CustomStickerBadgeView
import com.kids.coloring.learning.data.CustomStickerSpec
import com.kids.coloring.learning.data.CustomStickerStorage
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.data.StickerItemDef
import com.kids.coloring.learning.data.StickersCatalog
import com.kids.coloring.learning.sound.SoundManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

data class PlaygroundStickerItem(
    val uid: Long,
    val emoji: String,
    val name: String,
    val offsetX: Float,
    val offsetY: Float,
    val scale: Float = 1.2f,
    val rotation: Float = 0f,
    val flipped: Boolean = false,
    val customSpec: CustomStickerSpec? = null
)

private data class AlbumStickerBurst(
    val id: Long,
    val xPx: Float,
    val yPx: Float
)

data class PlaygroundSceneTheme(
    val id: String,
    val label: String,
    val emoji: String,
    val colors: List<Color>,
    val decor: List<String>
)

private val PLAYGROUND_SCENES = listOf(
    PlaygroundSceneTheme("park", "Park", "🌳", listOf(Color(0xFFBAE6FD), Color(0xFFA7F3D0)), listOf("☀️", "☁️", "🌳", "🌷")),
    PlaygroundSceneTheme("space", "Space", "🚀", listOf(Color(0xFF1E1B4B), Color(0xFF4C1D95)), listOf("🪐", "🌙", "✨", "⭐")),
    PlaygroundSceneTheme("ocean", "Ocean", "🐠", listOf(Color(0xFF67E8F9), Color(0xFF2563EB)), listOf("🫧", "🪸", "🐚", "🌊")),
    PlaygroundSceneTheme("castle", "Magic", "🏰", listOf(Color(0xFFFBCFE8), Color(0xFFDDD6FE)), listOf("🌈", "🏰", "✨", "🌸"))
)

@Composable
fun StickerAlbumScreen(
    onBack: () -> Unit,
    progress: ProgressEntity?,
    onNavigateToStore: () -> Unit,
    onNavigateToDesigner: (() -> Unit)? = null,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val safeProgress = progress ?: ProgressEntity()
    val customStickers = remember { CustomStickerStorage.getAll(context) }

    val unlockedIds = remember(safeProgress.unlockedStickers) {
        (safeProgress.unlockedStickers.split(",").filter { it.isNotBlank() } +
            listOf("star_gold", "crown", "heart", "balloon_red", "happy_sun", "baby_lion", "rainbow", "trophy")).toSet()
    }

    var activeTab by remember { mutableStateOf("playground") } // "playground" | "collection"
    var playgroundTheme by remember { mutableStateOf("all") }
    var selectedCategory by remember { mutableStateOf("all") }
    var filterMode by remember { mutableStateOf("all") }
    var activeStickerDetail by remember { mutableStateOf<StickerItemDef?>(null) }

    // Interactive Playground state
    var sceneId by remember { mutableStateOf("park") }
    var placedStickers by remember {
        mutableStateOf(
            listOf(
                PlaygroundStickerItem(1L, "🦁", "Lion", 110f, 180f, 1.25f, -6f),
                PlaygroundStickerItem(2L, "🌈", "Rainbow", 340f, 110f, 1.3f, 8f)
            )
        )
    }
    var selectedUid by remember { mutableStateOf<Long?>(1L) }
    var bouncingUid by remember { mutableStateOf<Long?>(null) }
    var stickerBursts by remember { mutableStateOf<List<AlbumStickerBurst>>(emptyList()) }
    val coroutineScope = rememberCoroutineScope()

    fun triggerStickerBurstAndBounce(uid: Long, xPx: Float, yPx: Float) {
        bouncingUid = uid
        soundManager.playRandomCartoonStickerSfx()
        val burstId = System.currentTimeMillis() + (0..99).random()
        stickerBursts = stickerBursts + AlbumStickerBurst(burstId, xPx, yPx)
        coroutineScope.launch {
            delay(360)
            if (bouncingUid == uid) bouncingUid = null
            delay(260)
            stickerBursts = stickerBursts.filterNot { it.id == burstId }
        }
    }

    val allStickers = StickersCatalog.getAllStickers()
    val unlockedStickersList = remember(allStickers, unlockedIds, customStickers) {
        val base = listOf(
            Triple("⭐", "Star", "space") to null as CustomStickerSpec?,
            Triple("👑", "Crown", "royal") to null,
            Triple("💖", "Heart", "magic") to null,
            Triple("🎈", "Balloon", "food") to null,
            Triple("🌞", "Sun", "space") to null,
            Triple("🦁", "Lion", "animals") to null,
            Triple("🌈", "Rainbow", "magic") to null,
            Triple("🏆", "Trophy", "royal") to null
        )
        val catalogUnlocked = allStickers.filter { unlockedIds.contains(it.id) }.map {
            Triple(it.emoji, it.name, it.category) to null as CustomStickerSpec?
        }
        val customMapped = customStickers.map { cs ->
            Triple(cs.baseEmoji, cs.name, "custom") to cs
        }
        (customMapped + base + catalogUnlocked).distinctBy { "${it.first.first}_${it.first.second}" }
    }
    val filteredTrayStickers = remember(unlockedStickersList, playgroundTheme) {
        if (playgroundTheme == "all") unlockedStickersList
        else unlockedStickersList.filter { it.first.third == playgroundTheme }
    }

    val unlockedCount = remember(allStickers, unlockedIds) { allStickers.count { unlockedIds.contains(it.id) } }
    val filteredStickers = allStickers.filter { st ->
        val isUnl = unlockedIds.contains(st.id)
        val passFilter = when (filterMode) {
            "unlocked" -> isUnl
            "locked" -> !isUnl
            else -> true
        }
        val passCat = selectedCategory == "all" || st.packId == selectedCategory || st.category == selectedCategory
        passFilter && passCat
    }

    val activeScene = PLAYGROUND_SCENES.firstOrNull { it.id == sceneId } ?: PLAYGROUND_SCENES[0]
    val selectedPlaced = placedStickers.firstOrNull { it.uid == selectedUid }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFAF5FF))
    ) {
        if (showTopBar) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(Color.White)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFF6B21A8))
                }
                Text("Sticker Playground & Album", fontWeight = FontWeight.Black, fontSize = 17.sp, color = Color(0xFF581C87))
                Button(
                    onClick = {
                        soundManager.playPop()
                        onNavigateToStore()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEC4899)),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text("STORE", fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🎨 ${unlockedCount}/${allStickers.size} Stickers Ready",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF6B21A8)
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (onNavigateToDesigner != null) {
                        Button(
                            onClick = {
                                soundManager.playPop()
                                onNavigateToDesigner()
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF8B5CF6)),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.height(34.dp)
                        ) {
                            Text("🪄 Create", fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }
                    Button(
                        onClick = {
                            soundManager.playPop()
                            onNavigateToStore()
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEC4899)),
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                        modifier = Modifier.height(34.dp)
                    ) {
                        Icon(Icons.Default.ShoppingBag, contentDescription = null, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("STORE", fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                }
            }
        }

        // Mode Tabs: Playground vs Collection
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 4.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Color.White)
                .border(1.5.dp, Color(0xFFE9D5FF), RoundedCornerShape(16.dp))
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            listOf("playground" to "🎨 Sticker Playground", "collection" to "📖 Collection").forEach { (id, label) ->
                val isSel = activeTab == id
                Surface(
                    onClick = {
                        soundManager.playPop()
                        activeTab = id
                    },
                    shape = RoundedCornerShape(12.dp),
                    color = if (isSel) Color(0xFF9333EA) else Color.Transparent,
                    modifier = Modifier.weight(1f)
                ) {
                    Text(
                        text = label,
                        textAlign = TextAlign.Center,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isSel) Color.White else Color(0xFF6B21A8),
                        modifier = Modifier.padding(vertical = 8.dp)
                    )
                }
            }
        }

        if (activeTab == "playground") {
            // Scene Selector & Clear Bar
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                PLAYGROUND_SCENES.forEach { sc ->
                    val sel = sc.id == sceneId
                    Surface(
                        onClick = {
                            soundManager.playPop()
                            sceneId = sc.id
                        },
                        shape = RoundedCornerShape(12.dp),
                        color = if (sel) Color(0xFF7C3AED) else Color.White,
                        border = BorderStroke(1.dp, Color(0xFFD8B4FE)),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = "${sc.emoji} ${sc.label}",
                            textAlign = TextAlign.Center,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Black,
                            color = if (sel) Color.White else Color(0xFF581C87),
                            modifier = Modifier.padding(vertical = 6.dp)
                        )
                    }
                }
                Surface(
                    onClick = {
                        soundManager.playBoing()
                        placedStickers = emptyList()
                        selectedUid = null
                    },
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFFFE4E6),
                    border = BorderStroke(1.dp, Color(0xFFFDA4AF))
                ) {
                    Text(
                        text = "Clear",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFFBE123C),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }

            // Interactive Sticker Canvas with Drag, Pinch Resize & Two-Finger Rotate
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .padding(horizontal = 14.dp)
                    .clip(RoundedCornerShape(26.dp))
                    .background(Brush.verticalGradient(activeScene.colors))
                    .border(3.dp, Color(0xFFD8B4FE), RoundedCornerShape(26.dp))
                    .clipToBounds()
            ) {
                // Scene decorative emojis
                Row(
                    modifier = Modifier.fillMaxWidth().padding(18.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(activeScene.decor[0], fontSize = 34.sp, modifier = Modifier.alpha(0.75f))
                    Text(activeScene.decor[1], fontSize = 30.sp, modifier = Modifier.alpha(0.7f))
                }
                Row(
                    modifier = Modifier.fillMaxWidth().align(Alignment.BottomCenter).padding(18.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(activeScene.decor[2], fontSize = 38.sp, modifier = Modifier.alpha(0.55f))
                    Text(activeScene.decor[3], fontSize = 30.sp, modifier = Modifier.alpha(0.6f))
                }

                if (placedStickers.isEmpty()) {
                    Text(
                        text = "Tap any sticker below to place,\nthen drag, pinch & twist!",
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Black,
                        fontSize = 13.sp,
                        color = Color(0xFF334155),
                        modifier = Modifier
                            .align(Alignment.Center)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White.copy(alpha = 0.85f))
                            .padding(horizontal = 16.dp, vertical = 10.dp)
                    )
                }

                placedStickers.forEach { item ->
                    val isSelected = item.uid == selectedUid
                    val isBouncing = item.uid == bouncingUid
                    val animatedScale by animateFloatAsState(
                        targetValue = if (isBouncing) item.scale * 1.28f else item.scale,
                        animationSpec = spring(
                            dampingRatio = Spring.DampingRatioMediumBouncy,
                            stiffness = Spring.StiffnessMediumLow
                        ),
                        label = "albumStickerSpring"
                    )
                    Box(
                        modifier = Modifier
                            .offset { IntOffset(item.offsetX.roundToInt(), item.offsetY.roundToInt()) }
                            .zIndex(if (isSelected) 10f else 1f)
                            .graphicsLayer(
                                scaleX = if (item.flipped) -animatedScale else animatedScale,
                                scaleY = animatedScale,
                                rotationZ = item.rotation
                            )
                            .clip(RoundedCornerShape(16.dp))
                            .border(
                                width = if (isSelected) 2.5.dp else 0.dp,
                                color = if (isSelected) Color(0xFFFBBF24) else Color.Transparent,
                                shape = RoundedCornerShape(16.dp)
                            )
                            .pointerInput(item.uid) {
                                detectTransformGestures { _, pan, zoom, rotationChange ->
                                    selectedUid = item.uid
                                    placedStickers = placedStickers.map { cur ->
                                        if (cur.uid == item.uid) {
                                            cur.copy(
                                                offsetX = (cur.offsetX + pan.x).coerceIn(0f, 820f),
                                                offsetY = (cur.offsetY + pan.y).coerceIn(0f, 820f),
                                                scale = (cur.scale * zoom).coerceIn(0.5f, 2.6f),
                                                rotation = cur.rotation + rotationChange
                                            )
                                        } else cur
                                    }
                                }
                            }
                            .clickable {
                                selectedUid = item.uid
                                triggerStickerBurstAndBounce(item.uid, item.offsetX + 44f, item.offsetY + 44f)
                            }
                            .padding(8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        if (item.customSpec != null) {
                            CustomStickerBadgeView(spec = item.customSpec, size = 56.dp)
                        } else {
                            Text(item.emoji, fontSize = 46.sp)
                        }
                    }
                }

                // Joyful sparkle bursts on sticker placement and tap
                if (stickerBursts.isNotEmpty()) {
                    Canvas(modifier = Modifier.fillMaxSize().zIndex(20f)) {
                        val palette = listOf(
                            Color(0xFFF59E0B), Color(0xFFEC4899),
                            Color(0xFF10B981), Color(0xFF38BDF8),
                            Color(0xFFA855F7)
                        )
                        stickerBursts.forEach { burst ->
                            for (i in 0 until 10) {
                                val rad = (i / 10f) * (2f * Math.PI.toFloat())
                                val dist = 46f + (i % 2) * 18f
                                drawCircle(
                                    color = palette[i % palette.size],
                                    radius = if (i % 2 == 0) 7.5f else 5f,
                                    center = Offset(
                                        burst.xPx + cos(rad) * dist,
                                        burst.yPx + sin(rad) * dist
                                    )
                                )
                            }
                        }
                    }
                }
            }

            // Selected Sticker Controls Bar (Size, Rotate, Flip, Delete)
            if (selectedPlaced != null) {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.5.dp, Color(0xFFD8B4FE)),
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 6.dp)
                ) {
                    Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("${selectedPlaced.emoji} ${selectedPlaced.name}", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF581C87))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Surface(
                                    onClick = {
                                        soundManager.playPop()
                                        placedStickers = placedStickers.map {
                                            if (it.uid == selectedPlaced.uid) it.copy(flipped = !it.flipped) else it
                                        }
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFF3E8FF)
                                ) {
                                    Text("Flip", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFF6B21A8), modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                                }
                                Surface(
                                    onClick = {
                                        soundManager.playPop()
                                        placedStickers = placedStickers.filterNot { it.uid == selectedPlaced.uid }
                                        selectedUid = null
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFFFE4E6)
                                ) {
                                    Text("Remove", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFFBE123C), modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                                }
                            }
                        }

                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Size", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFF64748B), modifier = Modifier.width(36.dp))
                            Slider(
                                value = selectedPlaced.scale,
                                onValueChange = { nextScale ->
                                    placedStickers = placedStickers.map {
                                        if (it.uid == selectedPlaced.uid) it.copy(scale = nextScale) else it
                                    }
                                },
                                valueRange = 0.5f..2.5f,
                                modifier = Modifier.weight(1f).height(26.dp)
                            )
                            Text("Rot", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFF64748B))
                            Slider(
                                value = selectedPlaced.rotation,
                                onValueChange = { nextRot ->
                                    placedStickers = placedStickers.map {
                                        if (it.uid == selectedPlaced.uid) it.copy(rotation = nextRot) else it
                                    }
                                },
                                valueRange = -180f..180f,
                                modifier = Modifier.weight(1f).height(26.dp)
                            )
                        }
                    }
                }
            }

            // Thematic Tray Filter Chips
            val trayThemes = listOf(
                Triple("all", "✨", "All"),
                Triple("custom", "🪄", "My Custom"),
                Triple("animals", "🐾", "Animals"),
                Triple("space", "🚀", "Space"),
                Triple("dino", "🦖", "Dinosaurs"),
                Triple("magic", "🧚", "Magic Fairy Tales"),
                Triple("food", "🧁", "Food"),
                Triple("ocean", "🐬", "Ocean"),
                Triple("royal", "👑", "Royal")
            )
            LazyRow(
                modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                contentPadding = PaddingValues(horizontal = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                items(trayThemes) { (id, emoji, label) ->
                    val isSel = playgroundTheme == id
                    Surface(
                        onClick = {
                            soundManager.playTap()
                            playgroundTheme = id
                        },
                        shape = RoundedCornerShape(14.dp),
                        color = if (isSel) Color(0xFF7C3AED) else Color.White,
                        border = BorderStroke(1.dp, if (isSel) Color(0xFF6D28D9) else Color(0xFFE9D5FF))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(emoji, fontSize = 12.sp)
                            Text(
                                text = label,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Black,
                                color = if (isSel) Color.White else Color(0xFF581C87)
                            )
                        }
                    }
                }
            }

            // Unlocked Stickers Tray
            LazyRow(
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                contentPadding = PaddingValues(horizontal = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                if (filteredTrayStickers.isEmpty()) {
                    item {
                        Surface(
                            onClick = {
                                soundManager.playPop()
                                onNavigateToStore()
                            },
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White,
                            border = BorderStroke(1.5.dp, Color(0xFFFDA4AF))
                        ) {
                            Text(
                                text = "No unlocked stickers here yet — Visit Store! 🛍️",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFFBE123C),
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 14.dp)
                            )
                        }
                    }
                } else {
                    items(filteredTrayStickers) { (triple, customSpec) ->
                        val (emoji, name, _) = triple
                        Surface(
                            onClick = {
                                val newId = System.currentTimeMillis() + (0..999).random()
                                val ox = (120..360).random().toFloat()
                                val oy = (80..260).random().toFloat()
                                placedStickers = placedStickers + PlaygroundStickerItem(
                                    uid = newId,
                                    emoji = emoji,
                                    name = name,
                                    offsetX = ox,
                                    offsetY = oy,
                                    scale = 1.2f,
                                    rotation = (-12..12).random().toFloat(),
                                    customSpec = customSpec
                                )
                                selectedUid = newId
                                triggerStickerBurstAndBounce(newId, ox + 46f, oy + 46f)
                            },
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White,
                            border = BorderStroke(1.5.dp, Color(0xFFD8B4FE))
                        ) {
                            Column(
                                modifier = Modifier.width(64.dp).padding(vertical = 6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                if (customSpec != null) {
                                    CustomStickerBadgeView(spec = customSpec, size = 32.dp)
                                } else {
                                    Text(emoji, fontSize = 26.sp)
                                }
                                Text(name, fontSize = 9.sp, fontWeight = FontWeight.Black, color = Color(0xFF581C87), maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        } else {
            // Progress Banner
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 6.dp)
                    .clip(RoundedCornerShape(24.dp))
                    .background(Brush.horizontalGradient(listOf(Color(0xFF8B5CF6), Color(0xFFD946EF))))
                    .padding(14.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(
                        modifier = Modifier.size(44.dp).clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.2f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("✨", fontSize = 22.sp)
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Album Progress", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color.White)
                        Text("Unlock packs in the Store to use in Sticker Playground!", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White.copy(alpha = 0.9f))
                    }
                    Text(
                        "${unlockedCount} / ${allStickers.size}",
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp,
                        color = Color.White,
                        modifier = Modifier.clip(CircleShape).background(Color.White.copy(alpha = 0.2f)).padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }

            // Category Tabs (Themes & Packs)
            val themeFilters = listOf(
                Triple("custom", "My Custom", "🪄"),
                Triple("animals", "Animals", "🐾"),
                Triple("space", "Space", "🚀"),
                Triple("dino", "Dinosaurs", "🦖"),
                Triple("magic", "Magic Fairy Tales", "🧚"),
                Triple("food", "Food", "🧁"),
                Triple("ocean", "Ocean", "🐬"),
                Triple("royal", "Royal", "👑")
            )
            LazyRow(
                modifier = Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 6.dp),
                contentPadding = PaddingValues(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                item {
                    CategoryChip("all", "All Themes", "📚", selectedCategory == "all") { selectedCategory = it }
                }
                items(themeFilters) { (catId, label, emoji) ->
                    CategoryChip(catId, label, emoji, selectedCategory == catId) { selectedCategory = it }
                }
            }

            // Filter Row
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Filter", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Color(0xFF581C87))
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.White)
                        .border(1.dp, Color(0xFFE9D5FF), RoundedCornerShape(14.dp))
                        .padding(3.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    listOf("all" to "All", "unlocked" to "Unlocked ($unlockedCount)", "locked" to "Locked (${allStickers.size - unlockedCount})").forEach { (key, label) ->
                        val isSelected = filterMode == key
                        val activeColor = when (key) {
                            "unlocked" -> Color(0xFF10B981)
                            "locked" -> Color(0xFFF43F5E)
                            else -> Color(0xFF8B5CF6)
                        }
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (isSelected) activeColor else Color.Transparent,
                            modifier = Modifier.clickable {
                                filterMode = key
                                soundManager.playPop()
                            }
                        ) {
                            Text(label, fontSize = 10.sp, fontWeight = FontWeight.Black, color = if (isSelected) Color.White else Color(0xFF475569), modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                        }
                    }
                }
            }

            // Stickers Grid
            LazyVerticalGrid(
                columns = GridCells.Fixed(3),
                contentPadding = PaddingValues(16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                if (selectedCategory == "all" || selectedCategory == "custom") {
                    items(customStickers, key = { it.id }) { spec ->
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .aspectRatio(1f)
                                .shadow(2.dp, RoundedCornerShape(20.dp))
                                .clickable {
                                    val newId = System.currentTimeMillis()
                                    placedStickers = placedStickers + PlaygroundStickerItem(
                                        uid = newId,
                                        emoji = spec.baseEmoji,
                                        name = spec.name,
                                        offsetX = 180f,
                                        offsetY = 180f,
                                        scale = 1.25f,
                                        customSpec = spec
                                    )
                                    selectedUid = newId
                                    soundManager.playRandomCartoonStickerSfx()
                                    activeTab = "playground"
                                },
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = Color.White),
                            border = BorderStroke(2.dp, Color(0xFFF472B6))
                        ) {
                            Column(
                                modifier = Modifier.fillMaxSize().padding(6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                CustomStickerBadgeView(spec = spec, size = 48.dp)
                                Spacer(Modifier.height(4.dp))
                                Text(spec.name, fontSize = 9.sp, fontWeight = FontWeight.Black, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
                items(filteredStickers) { sticker ->
                    val isUnlocked = unlockedIds.contains(sticker.id)
                    StickerCard(sticker, isUnlocked) {
                        soundManager.playPop()
                        activeStickerDetail = sticker
                    }
                }
            }
        }
    }

    // Detail Modal
    activeStickerDetail?.let { sticker ->
        Dialog(onDismissRequest = { activeStickerDetail = null }) {
            Card(
                shape = RoundedCornerShape(32.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                modifier = Modifier.padding(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Box(
                        modifier = Modifier.size(100.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFFF3E8FF)).border(2.dp, Color(0xFFD8B4FE), RoundedCornerShape(24.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(sticker.emoji, fontSize = 60.sp)
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(sticker.name, fontWeight = FontWeight.Black, fontSize = 20.sp, color = Color(0xFF1E293B))
                        Text("Pack: ${sticker.packName}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF7E22CE))
                    }

                    Text(sticker.description, textAlign = TextAlign.Center, fontSize = 13.sp, color = Color(0xFF64748B))

                    if (unlockedIds.contains(sticker.id)) {
                        Button(
                            onClick = {
                                val newId = System.currentTimeMillis()
                                placedStickers = placedStickers + PlaygroundStickerItem(
                                    uid = newId,
                                    emoji = sticker.emoji,
                                    name = sticker.name,
                                    offsetX = 180f,
                                    offsetY = 180f,
                                    scale = 1.25f
                                )
                                selectedUid = newId
                                activeStickerDetail = null
                                activeTab = "playground"
                            },
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                        ) {
                            Text("✨ PLACE IN PLAYGROUND!", fontWeight = FontWeight.Black)
                        }
                    } else {
                        Button(
                            onClick = {
                                activeStickerDetail = null
                                onNavigateToStore()
                            },
                            modifier = Modifier.fillMaxWidth().height(52.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7C3AED))
                        ) {
                            Text("GET IN STORE", fontWeight = FontWeight.Black)
                        }
                    }

                    TextButton(onClick = { activeStickerDetail = null }) {
                        Text("Close", fontWeight = FontWeight.Bold, color = Color(0xFF94A3B8))
                    }
                }
            }
        }
    }
}

@Composable
fun CategoryChip(id: String, label: String, emoji: String, isSelected: Boolean, onClick: (String) -> Unit) {
    val context = LocalContext.current
    Surface(
        onClick = {
            SoundManager.getInstance(context).playTap()
            onClick(id)
        },
        shape = RoundedCornerShape(20.dp),
        color = if (isSelected) Color(0xFF7C3AED) else Color.White,
        border = BorderStroke(1.dp, if (isSelected) Color(0xFF6D28D9) else Color(0xFFE2E8F0)),
        modifier = Modifier.shadow(if (isSelected) 2.dp else 0.dp, RoundedCornerShape(20.dp))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(emoji, fontSize = 14.sp)
            Text(label, fontSize = 12.sp, fontWeight = FontWeight.Black, color = if (isSelected) Color.White else Color(0xFF581C87))
        }
    }
}

@Composable
fun StickerCard(sticker: StickerItemDef, isUnlocked: Boolean, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .aspectRatio(1f)
            .shadow(if (isUnlocked) 2.dp else 0.dp, RoundedCornerShape(20.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = if (isUnlocked) Color.White else Color(0xFFF1F5F9)),
        border = BorderStroke(2.dp, if (isUnlocked) Color(0xFFD8B4FE) else Color(0xFFE2E8F0))
    ) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
            if (!isUnlocked) {
                Icon(
                    Icons.Default.Lock,
                    contentDescription = null,
                    modifier = Modifier.align(Alignment.TopEnd).padding(6.dp).size(14.dp),
                    tint = Color(0xFF94A3B8)
                )
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    sticker.emoji,
                    fontSize = 40.sp,
                    modifier = Modifier.then(if (!isUnlocked) Modifier.alpha(0.3f) else Modifier)
                )
                Text(
                    sticker.name,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Black,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )
            }
        }
    }
}
