package com.kids.coloring.learning.ui.screens

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas as AndroidCanvas
import android.graphics.Paint as AndroidPaint
import android.graphics.Path as AndroidPath
import android.graphics.RectF
import androidx.compose.animation.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.ParentalGateDialog
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

data class ColoringItemDef(
    val id: String,
    val title: String,
    val category: String,
    val icon: String,
    val assetPath: String
)

data class StickerStamp(
    val id: String,
    val emoji: String,
    val xPercent: Float,
    val yPercent: Float,
    val sizeDp: Float = 44f
)

val COLORING_CATEGORIES = listOf(
    Pair("All", "🎨 All (265)"),
    Pair("Animals", "🦁 Animals (42)"),
    Pair("Vehicles", "🚀 Vehicles (36)"),
    Pair("Ocean", "🐬 Ocean (36)"),
    Pair("Dinosaurs", "🦖 Dinosaurs (30)"),
    Pair("Fantasy", "🏰 Fantasy (36)"),
    Pair("Food", "🧁 Sweet Treats (32)"),
    Pair("Space", "🚀 Space (32)"),
    Pair("Nature", "🌳 Nature (21)")
)

private fun loadColoringCatalog(context: android.content.Context): List<ColoringItemDef> {
    val catalog = mutableListOf<ColoringItemDef>()
    try {
        context.assets.open("coloring_pages/265_Unique_Coloring_Pages/coloring_pages_265/manifest.csv").bufferedReader().useLines { lines ->
            val iterator = lines.iterator()
            if (iterator.hasNext()) iterator.next() // skip header
            while (iterator.hasNext()) {
                val line = iterator.next()
                val parts = line.split(",")
                if (parts.size >= 2) {
                    val folder = parts[0].trim()
                    val filename = parts[1].trim()
                    val id = filename.substringBefore(".")
                    val rawTitle = id.replace(Regex("^\\d+_"), "").replace("_", " ")
                    val category = when (folder) {
                        "01_Cute_Animals" -> "Animals"
                        "02_Speedy_Vehicles" -> "Vehicles"
                        "03_Ocean_Wonders" -> "Ocean"
                        "04_Fairy_Tales_Fantasy" -> "Fantasy"
                        "05_Sweet_Treats" -> "Food"
                        "06_Space_Cosmos" -> "Space"
                        "07_Garden_Flora" -> "Nature"
                        "08_Birds_Farm" -> "Animals"
                        else -> "Animals"
                    }
                    val icon = when (category) {
                        "Animals" -> "🦁"
                        "Vehicles" -> "🚀"
                        "Ocean" -> "🐬"
                        "Fantasy" -> "🏰"
                        "Food" -> "🧁"
                        "Space" -> "🪐"
                        "Nature" -> "🌳"
                        else -> "🎨"
                    }
                    val assetPath = "coloring_pages/265_Unique_Coloring_Pages/coloring_pages_265/$folder/$filename"
                    catalog.add(ColoringItemDef(id = id, title = rawTitle, category = category, icon = icon, assetPath = assetPath))
                }
            }
        }
    } catch (e: Exception) {
        e.printStackTrace()
    }
    return catalog
}

val PALETTE_SWATCHES = listOf(
    Color(0xFFEF4444), Color(0xFFF43F5E), Color(0xFFF97316), Color(0xFFFB923C),
    Color(0xFFF59E0B), Color(0xFFFBBF24), Color(0xFFEAB308), Color(0xFF84CC16),
    Color(0xFF22C55E), Color(0xFF10B981), Color(0xFF14B8A6), Color(0xFF06B6D4),
    Color(0xFF0284C7), Color(0xFF3B82F6), Color(0xFF6366F1), Color(0xFF8B5CF6),
    Color(0xFFA855F7), Color(0xFFD946EF), Color(0xFFEC4899), Color(0xFFFDA4AF),
    Color(0xFF78350F), Color(0xFFB45309), Color(0xFF1E293B), Color(0xFFFFFFFF)
)

val PALETTE_SWATCH_NAMES = listOf(
    "Bright Red", "Rose Pink", "Orange", "Peach Orange",
    "Amber", "Sun Yellow", "Golden Yellow", "Lime Green",
    "Bright Green", "Emerald Green", "Teal Green", "Cyan",
    "Ocean Blue", "Sky Blue", "Indigo Blue", "Purple",
    "Bright Violet", "Magenta", "Pink", "Soft Rose",
    "Chocolate Brown", "Caramel Brown", "Slate Dark", "Pure White"
)

@Composable
fun ColoringBookScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val coroutineScope = rememberCoroutineScope()

    val catalogList = remember {
        val loaded = loadColoringCatalog(context)
        if (loaded.isNotEmpty()) loaded else listOf(
            ColoringItemDef("01_Puppy", "Puppy", "Animals", "🐶", "coloring_pages/265_Unique_Coloring_Pages/coloring_pages_265/01_Cute_Animals/01_Puppy.png"),
            ColoringItemDef("04_Lion", "Lion", "Animals", "🦁", "coloring_pages/265_Unique_Coloring_Pages/coloring_pages_265/01_Cute_Animals/04_Lion.png")
        )
    }

    var isMuted by remember { mutableStateOf(false) }
    var showParentalGate by remember { mutableStateOf(false) }
    var showCelebrationDialog by remember { mutableStateOf(false) }

    var selectedCategory by remember { mutableStateOf("All") }
    var selectedItemIndex by remember { mutableIntStateOf(0) }

    val filteredCatalog = remember(selectedCategory, catalogList) {
        if (selectedCategory == "All") catalogList
        else catalogList.filter { it.category.equals(selectedCategory, ignoreCase = true) }
    }

    val currentItem = filteredCatalog.getOrElse(selectedItemIndex) { filteredCatalog.getOrElse(0) { catalogList[0] } }

    var activeTool by remember { mutableStateOf("bucket") }
    var activeColor by remember { mutableStateOf(PALETTE_SWATCHES[0]) }
    var zoomLevel by remember { mutableFloatStateOf(1.0f) }

    val placedStickers = remember { mutableStateListOf<StickerStamp>() }
    var showStickersDialog by remember { mutableStateOf(false) }

    val canvasSize = 600
    var colorBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var outlineBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var outlinePixelsCache by remember { mutableStateOf<IntArray?>(null) }
    var canvasDrawTrigger by remember { mutableLongStateOf(0L) }

    LaunchedEffect(currentItem.assetPath) {
        withContext(Dispatchers.Default) {
            val drawBmp = Bitmap.createBitmap(canvasSize, canvasSize, Bitmap.Config.ARGB_8888)
            drawBmp.eraseColor(android.graphics.Color.WHITE)

            var outBmp: Bitmap? = null
            try {
                context.assets.open(currentItem.assetPath).use { inputStream ->
                    val decoded = BitmapFactory.decodeStream(inputStream)
                    if (decoded != null) {
                        outBmp = Bitmap.createScaledBitmap(decoded, canvasSize, canvasSize, true)
                        if (decoded != outBmp) decoded.recycle()
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }

            if (outBmp == null) {
                outBmp = Bitmap.createBitmap(canvasSize, canvasSize, Bitmap.Config.ARGB_8888)
                outBmp!!.eraseColor(android.graphics.Color.WHITE)
            }

            val outPx = IntArray(canvasSize * canvasSize)
            outBmp!!.getPixels(outPx, 0, canvasSize, 0, 0, canvasSize, canvasSize)

            colorBitmap = drawBmp
            outlineBitmap = outBmp
            outlinePixelsCache = outPx
            canvasDrawTrigger++
        }
        placedStickers.clear()
        voiceOver.speak("${currentItem.title}!")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFF9F0))
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        // 1. TOP HEADER (Back, Title, Streak, Stars, Audio, Parents)
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color(0xFFFDE68A),
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Surface(
                        shape = CircleShape,
                        color = Color(0xFFFB7185),
                        shadowElevation = 2.dp,
                        modifier = Modifier
                            .size(36.dp)
                            .clickable {
                                soundManager.playPop()
                                onBack()
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = "Back",
                                tint = Color.White,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }

                    Text(
                        text = "Coloring Book",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF1E293B)
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Surface(shape = RoundedCornerShape(20.dp), color = Color(0xFFEA580C)) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text("🔥", fontSize = 11.sp)
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("1d", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFFDE68A))
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text("⭐", fontSize = 11.sp)
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("80", color = Color(0xFF1E293B), fontWeight = FontWeight.Black, fontSize = 11.sp)
                        }
                    }

                    Surface(
                        shape = CircleShape,
                        color = Color.White,
                        modifier = Modifier
                            .size(30.dp)
                            .clickable {
                                isMuted = !isMuted
                                soundManager.setMuted(isMuted)
                                voiceOver.setMuted(isMuted)
                                if (!isMuted) {
                                    soundManager.playPop()
                                    voiceOver.speak("Sound on!")
                                }
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (isMuted) Icons.Default.VolumeOff else Icons.Default.VolumeUp,
                                contentDescription = if (isMuted) "Unmute" else "Mute",
                                tint = if (isMuted) Color(0xFFEF4444) else Color(0xFF0D9488),
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFF6EE7B7),
                        modifier = Modifier.clickable {
                            soundManager.playPop()
                            showParentalGate = true
                        }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Shield, contentDescription = null, tint = Color(0xFF065F46), modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("Parents", color = Color(0xFF065F46), fontWeight = FontWeight.Black, fontSize = 10.5.sp)
                        }
                    }
                }
            }
        }

        // 2. ACTION CONTROLS SUB-HEADER (Done, 265, Tutorial, Next/Prev, Read Aloud)
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFF10B981),
                    shadowElevation = 2.dp,
                    modifier = Modifier.clickable {
                        soundManager.playFanfare()
                        voiceOver.speak("Awesome artwork! You earned 50 golden stars!")
                        onReward(50)
                        showCelebrationDialog = true
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                        Text("Done", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.5.sp)
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFFDE68A)),
                    modifier = Modifier.clickable {
                        soundManager.playChime()
                        voiceOver.speak("265 wonderful coloring pages to explore!")
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text("🎨", fontSize = 12.sp)
                        Text("${catalogList.size}", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFF472B6)),
                    modifier = Modifier.clickable {
                        soundManager.playPop()
                        voiceOver.speak("Tutorial! Tap any white area with Fill Bucket to color instantly, or choose Marker to draw freehand!")
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text("✏️", fontSize = 12.sp)
                        Text("Tutorial", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF9333EA))
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier
                        .size(32.dp)
                        .clickable {
                            if (selectedItemIndex > 0) {
                                selectedItemIndex--
                                soundManager.playPop()
                                voiceOver.speak(filteredCatalog[selectedItemIndex].title)
                            }
                        }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text("<", fontWeight = FontWeight.Black, color = Color(0xFF475569))
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFF43F5E),
                    modifier = Modifier.clickable {
                        soundManager.playChime()
                        voiceOver.speak("${currentItem.title}, page ${selectedItemIndex + 1} of ${filteredCatalog.size}!")
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(Icons.Default.GridOn, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                        Text(
                            text = "${currentItem.title} (${selectedItemIndex + 1}/${filteredCatalog.size})",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 11.5.sp
                        )
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier
                        .size(32.dp)
                        .clickable {
                            if (selectedItemIndex < filteredCatalog.size - 1) {
                                selectedItemIndex++
                                soundManager.playPop()
                                voiceOver.speak(filteredCatalog[selectedItemIndex].title)
                            }
                        }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(">", fontWeight = FontWeight.Black, color = Color(0xFF475569))
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFFEF3C7),
                    border = BorderStroke(1.dp, Color(0xFFFCD34D)),
                    modifier = Modifier.clickable {
                        soundManager.playChime()
                        voiceOver.speak("Coloring Book! Currently coloring ${currentItem.title}. Tap colors from the bottom tray, then tap on the picture to color! Tap stickers to add golden stars and crowns!")
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text("🔊", fontSize = 12.sp)
                        Text("Read Aloud", fontWeight = FontWeight.Black, fontSize = 10.5.sp, color = Color(0xFF92400E))
                    }
                }
            }
        }

        // 3. CATEGORIES HORIZONTAL BAR
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 2.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            items(COLORING_CATEGORIES) { cat ->
                val isSelected = selectedCategory == cat.first
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (isSelected) Color(0xFFF43F5E) else Color.White,
                    border = BorderStroke(1.dp, if (isSelected) Color(0xFFE11D48) else Color(0xFFE2E8F0)),
                    modifier = Modifier.clickable {
                        selectedCategory = cat.first
                        selectedItemIndex = 0
                        soundManager.playPop()
                        voiceOver.speak("${cat.first} coloring pages")
                    }
                ) {
                    Text(
                        text = cat.second,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isSelected) Color.White else Color(0xFF334155),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    )
                }
            }
        }

        // 4. ITEM SELECTOR ROW
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            items(filteredCatalog) { item ->
                val isSelected = item.id == currentItem.id
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (isSelected) Color(0xFFF43F5E) else Color.White,
                    border = BorderStroke(1.dp, if (isSelected) Color(0xFFE11D48) else Color(0xFFE2E8F0)),
                    modifier = Modifier.clickable {
                        val newIndex = filteredCatalog.indexOf(item)
                        if (newIndex >= 0) {
                            selectedItemIndex = newIndex
                            soundManager.playPop()
                            voiceOver.speak(item.title)
                        }
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(item.icon, fontSize = 12.sp)
                        Text(
                            text = item.title,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black,
                            color = if (isSelected) Color.White else Color(0xFF334155)
                        )
                    }
                }
            }
        }

        // 5. CANVAS HEADER CONTROLS (Zoom 100% & Stickers)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 2.dp),
            horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFCBD5E1))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = "🔍-",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        modifier = Modifier.clickable {
                            if (zoomLevel > 1.0f) {
                                zoomLevel -= 0.25f
                                soundManager.playPop()
                                voiceOver.speak("${(zoomLevel * 100).toInt()} percent zoom")
                            }
                        }
                    )
                    Text(
                        text = "${(zoomLevel * 100).toInt()}%",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF334155)
                    )
                    Text(
                        text = "🔍+",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        modifier = Modifier.clickable {
                            if (zoomLevel < 1.75f) {
                                zoomLevel += 0.25f
                                soundManager.playPop()
                                voiceOver.speak("${(zoomLevel * 100).toInt()} percent zoom")
                            }
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.width(8.dp))

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFFBBF24),
                border = BorderStroke(1.dp, Color(0xFFD97706)),
                modifier = Modifier.clickable {
                    soundManager.playPop()
                    voiceOver.speak("Pick a sticker to stamp!")
                    showStickersDialog = true
                }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text("😊", fontSize = 12.sp)
                    Text("Stickers", fontWeight = FontWeight.Black, fontSize = 10.5.sp, color = Color(0xFF78350F))
                }
            }
        }

        // 6. MAIN DRAWING CANVAS (Real Coloring Page Outline + Fast Color Buffer)
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 4.dp),
            contentAlignment = Alignment.Center
        ) {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = Color.White,
                border = BorderStroke(3.dp, Color(0xFFFDA4AF)),
                shadowElevation = 3.dp,
                modifier = Modifier
                    .fillMaxHeight()
                    .aspectRatio(1.0f)
            ) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    colorBitmap?.let { colBmp ->
                        Canvas(
                            modifier = Modifier
                                .fillMaxSize()
                                .pointerInput(activeTool, activeColor, canvasSize) {
                                    if (activeTool == "bucket") {
                                        detectTapGestures { offset ->
                                            val x = (offset.x / size.width * canvasSize).toInt().coerceIn(0, canvasSize - 1)
                                            val y = (offset.y / size.height * canvasSize).toInt().coerceIn(0, canvasSize - 1)
                                            soundManager.playPop()
                                            coroutineScope.launch(Dispatchers.Default) {
                                                fastScanlineFloodFill(colBmp, outlinePixelsCache, x, y, activeColor.toArgb())
                                                withContext(Dispatchers.Main) {
                                                    canvasDrawTrigger++
                                                }
                                            }
                                        }
                                    } else {
                                        var lastPos: Offset? = null
                                        detectDragGestures(
                                            onDragStart = { offset ->
                                                lastPos = offset
                                            },
                                            onDrag = { change, _ ->
                                                val start = lastPos ?: change.position
                                                val end = change.position

                                                val x1 = (start.x / size.width * canvasSize).coerceIn(0f, canvasSize.toFloat())
                                                val y1 = (start.y / size.height * canvasSize).coerceIn(0f, canvasSize.toFloat())
                                                val x2 = (end.x / size.width * canvasSize).coerceIn(0f, canvasSize.toFloat())
                                                val y2 = (end.y / size.height * canvasSize).coerceIn(0f, canvasSize.toFloat())

                                                drawStrokeOnBitmap(colBmp, x1, y1, x2, y2, activeTool, activeColor)
                                                canvasDrawTrigger++

                                                lastPos = end
                                                change.consume()
                                            }
                                        )
                                    }
                                }
                        ) {
                            @Suppress("UNUSED_VARIABLE")
                            val drawTrigger = canvasDrawTrigger

                            drawIntoCanvas { canvas ->
                                canvas.nativeCanvas.drawBitmap(
                                    colBmp,
                                    null,
                                    RectF(0f, 0f, size.width, size.height),
                                    null
                                )

                                outlineBitmap?.let { outBmp ->
                                    canvas.nativeCanvas.drawBitmap(
                                        outBmp,
                                        null,
                                        RectF(0f, 0f, size.width, size.height),
                                        null
                                    )
                                }
                            }
                        }
                    }

                    placedStickers.forEach { sticker ->
                        Box(
                            modifier = Modifier
                                .offset(x = (sticker.xPercent * 280).dp, y = (sticker.yPercent * 280).dp)
                        ) {
                            Text(sticker.emoji, fontSize = 28.sp)
                        }
                    }
                }
            }
        }

        // 7. TOOLS & COLOR PALETTE TRAY (Fill Bucket, Marker, Rainbow, Eraser)
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
            shadowElevation = 8.dp,
            border = BorderStroke(1.dp, Color(0xFFFDE68A))
        ) {
            Column(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    ColoringToolPill("🪣 Fill Bucket", activeTool == "bucket", Modifier.weight(1f)) {
                        activeTool = "bucket"
                        soundManager.playPop()
                        voiceOver.speak("Fill Bucket! Tap inside lines to color!")
                    }
                    ColoringToolPill("🖌️ Marker", activeTool == "marker", Modifier.weight(1f)) {
                        activeTool = "marker"
                        soundManager.playPop()
                        voiceOver.speak("Marker tool! Draw freehand lines!")
                    }
                    ColoringToolPill("✨ Rainbow", activeTool == "rainbow", Modifier.weight(1f)) {
                        activeTool = "rainbow"
                        soundManager.playChime()
                        voiceOver.speak("Magic Rainbow brush!")
                    }
                    ColoringToolPill("🧼 Eraser", activeTool == "eraser", Modifier.weight(1f)) {
                        activeTool = "eraser"
                        soundManager.playBoing()
                        voiceOver.speak("Eraser! Erase back to white!")
                    }
                }

                // 24 Swatches Color Palette Row
                LazyRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    contentPadding = PaddingValues(horizontal = 2.dp)
                ) {
                    itemsIndexed(PALETTE_SWATCHES) { index, color ->
                        val isSelected = activeColor == color
                        val colorName = PALETTE_SWATCH_NAMES.getOrElse(index) { "Color" }
                        Box(
                            modifier = Modifier
                                .size(if (isSelected) 38.dp else 32.dp)
                                .clip(CircleShape)
                                .background(color)
                                .border(
                                    width = if (isSelected) 3.dp else 1.dp,
                                    color = if (isSelected) Color(0xFF1E293B) else Color(0xFFE2E8F0),
                                    shape = CircleShape
                                )
                                .clickable {
                                    activeColor = color
                                    soundManager.playPop()
                                    voiceOver.speak(colorName)
                                }
                        )
                    }
                }
            }
        }

        // 8. BOTTOM NAVIGATION BAR (Previous, Page X of 265, Next Page)
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color(0xFFFFFBEB),
            border = BorderStroke(1.dp, Color(0xFFFDE68A))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color.White,
                    border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier.clickable {
                        if (selectedItemIndex > 0) {
                            selectedItemIndex--
                            soundManager.playPop()
                            voiceOver.speak(filteredCatalog[selectedItemIndex].title)
                        }
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text("<", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF1E293B))
                        Text("Previous", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF1E293B))
                    }
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(currentItem.title, fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF1E293B))
                        Text(
                            text = "🔊",
                            fontSize = 11.sp,
                            modifier = Modifier.clickable {
                                soundManager.playChime()
                                voiceOver.speak("${currentItem.title}! Page ${selectedItemIndex + 1} of ${filteredCatalog.size}!")
                            }
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color(0xFFFFE4E6),
                        border = BorderStroke(1.dp, Color(0xFFFDA4AF))
                    ) {
                        Text(
                            text = "Page ${selectedItemIndex + 1} of ${filteredCatalog.size}",
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFE11D48),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 1.dp)
                        )
                    }
                }

                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0xFF10B981),
                    shadowElevation = 2.dp,
                    modifier = Modifier.clickable {
                        if (selectedItemIndex < filteredCatalog.size - 1) {
                            selectedItemIndex++
                            soundManager.playPop()
                            voiceOver.speak(filteredCatalog[selectedItemIndex].title)
                        }
                    }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text("Next Page ➡️", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color.White)
                        Text(">", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color.White)
                    }
                }
            }
        }
    }

    // 9. STICKERS DRAWER POPUP DIALOG
    if (showStickersDialog) {
        Dialog(onDismissRequest = { showStickersDialog = false }) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFFDE68A)),
                shadowElevation = 16.dp,
                modifier = Modifier.fillMaxWidth().padding(8.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("😊 Pick a Sticker to Stamp!", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF1E293B))
                        IconButton(onClick = { showStickersDialog = false }, modifier = Modifier.size(24.dp)) {
                            Icon(Icons.Default.Close, contentDescription = null, tint = Color(0xFF64748B))
                        }
                    }

                    val stickerOptions = listOf("⭐", "👑", "🎈", "🌈", "❤️", "🍭", "🦖", "🚀", "🌸", "🧁", "🦁", "🎨")
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        stickerOptions.take(6).forEach { stk ->
                            Text(
                                text = stk,
                                fontSize = 32.sp,
                                modifier = Modifier.clickable {
                                    placedStickers.add(StickerStamp("stk_${System.currentTimeMillis()}", stk, 0f, 0f))
                                    soundManager.playSparkle()
                                    voiceOver.speak("Awesome sticker added!")
                                    showStickersDialog = false
                                }
                            )
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        stickerOptions.drop(6).forEach { stk ->
                            Text(
                                text = stk,
                                fontSize = 32.sp,
                                modifier = Modifier.clickable {
                                    placedStickers.add(StickerStamp("stk_${System.currentTimeMillis()}", stk, 0f, 0f))
                                    soundManager.playSparkle()
                                    voiceOver.speak("Awesome sticker added!")
                                    showStickersDialog = false
                                }
                            )
                        }
                    }
                }
            }
        }
    }

    // 10. PARENTAL GATE CHALLENGE DIALOG
    if (showParentalGate) {
        ParentalGateDialog(
            onDismiss = { showParentalGate = false },
            onSuccess = {
                showParentalGate = false
                soundManager.playFanfare()
                voiceOver.speak("Parents Zone unlocked!")
            }
        )
    }

    // 11. DONE CELEBRATION REWARD DIALOG
    if (showCelebrationDialog) {
        Dialog(onDismissRequest = { showCelebrationDialog = false }) {
            Surface(
                shape = RoundedCornerShape(28.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFFDE68A)),
                shadowElevation = 20.dp,
                modifier = Modifier.fillMaxWidth().padding(12.dp)
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Text("🎉 Masterpiece Complete!", fontWeight = FontWeight.Black, fontSize = 20.sp, color = Color(0xFF1E293B))
                    Text(
                        text = "⭐ +50 Golden Stars Awarded! ⭐",
                        fontWeight = FontWeight.Black,
                        fontSize = 15.sp,
                        color = Color(0xFFEA580C)
                    )
                    Text(
                        text = "${currentItem.title} looks absolutely stunning and colorful!",
                        fontSize = 13.sp,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFF1F5F9),
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    showCelebrationDialog = false
                                    soundManager.playPop()
                                }
                        ) {
                            Box(modifier = Modifier.padding(vertical = 12.dp), contentAlignment = Alignment.Center) {
                                Text("Keep Coloring", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color(0xFF475569))
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFF10B981),
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    showCelebrationDialog = false
                                    soundManager.playPop()
                                    onBack()
                                }
                        ) {
                            Box(modifier = Modifier.padding(vertical = 12.dp), contentAlignment = Alignment.Center) {
                                Text("Save & Exit", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color.White)
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun drawStrokeOnBitmap(
    bitmap: Bitmap,
    x1: Float,
    y1: Float,
    x2: Float,
    y2: Float,
    tool: String,
    color: Color
) {
    val canvas = AndroidCanvas(bitmap)
    val paint = AndroidPaint().apply {
        strokeWidth = if (tool == "eraser") 36f else 22f
        strokeCap = AndroidPaint.Cap.ROUND
        strokeJoin = AndroidPaint.Join.ROUND
        style = AndroidPaint.Style.STROKE
        isAntiAlias = true
        this.color = when (tool) {
            "eraser" -> android.graphics.Color.WHITE
            "rainbow" -> android.graphics.Color.HSVToColor(floatArrayOf((System.currentTimeMillis() % 360).toFloat(), 0.9f, 0.95f))
            else -> color.toArgb()
        }
    }
    canvas.drawLine(x1, y1, x2, y2, paint)
}

private suspend fun fastScanlineFloodFill(
    colorBitmap: Bitmap,
    outlinePixels: IntArray?,
    startX: Int,
    startY: Int,
    fillColor: Int
) {
    withContext(Dispatchers.Default) {
        val width = colorBitmap.width
        val height = colorBitmap.height
        if (startX !in 0 until width || startY !in 0 until height) return@withContext

        val startIdx = startY * width + startX
        if (outlinePixels != null) {
            val outlinePixel = outlinePixels[startIdx]
            val alpha = (outlinePixel ushr 24) and 0xFF
            val red = (outlinePixel ushr 16) and 0xFF
            val green = (outlinePixel ushr 8) and 0xFF
            val blue = outlinePixel and 0xFF
            if (alpha > 40 && (red + green + blue) < 300) return@withContext
        }

        val pixels = IntArray(width * height)
        colorBitmap.getPixels(pixels, 0, width, 0, 0, width, height)

        val targetColor = pixels[startIdx]
        if (targetColor == fillColor) return@withContext

        val stackX = IntArray(width * height / 2)
        val stackY = IntArray(width * height / 2)
        var stackPtr = 0

        stackX[stackPtr] = startX
        stackY[stackPtr] = startY
        stackPtr++

        while (stackPtr > 0) {
            stackPtr--
            var curX = stackX[stackPtr]
            val curY = stackY[stackPtr]

            while (curX >= 0) {
                val idx = curY * width + curX
                if (outlinePixels != null) {
                    val op = outlinePixels[idx]
                    val alpha = (op ushr 24) and 0xFF
                    val r = (op ushr 16) and 0xFF
                    val g = (op ushr 8) and 0xFF
                    val b = op and 0xFF
                    if (alpha > 40 && (r + g + b) < 300) break
                }
                if (pixels[idx] != targetColor) break
                curX--
            }
            curX++

            var spanAbove = false
            var spanBelow = false

            while (curX < width) {
                val idx = curY * width + curX
                if (outlinePixels != null) {
                    val op = outlinePixels[idx]
                    val alpha = (op ushr 24) and 0xFF
                    val r = (op ushr 16) and 0xFF
                    val g = (op ushr 8) and 0xFF
                    val b = op and 0xFF
                    if (alpha > 40 && (r + g + b) < 300) break
                }
                if (pixels[idx] != targetColor) break

                pixels[idx] = fillColor

                if (curY > 0) {
                    val aboveIdx = (curY - 1) * width + curX
                    var canFillAbove = pixels[aboveIdx] == targetColor
                    if (canFillAbove && outlinePixels != null) {
                        val oAbove = outlinePixels[aboveIdx]
                        val a = (oAbove ushr 24) and 0xFF
                        val r = (oAbove ushr 16) and 0xFF
                        val g = (oAbove ushr 8) and 0xFF
                        val b = oAbove and 0xFF
                        if (a > 40 && (r + g + b) < 300) canFillAbove = false
                    }

                    if (!spanAbove && canFillAbove) {
                        if (stackPtr < stackX.size) {
                            stackX[stackPtr] = curX
                            stackY[stackPtr] = curY - 1
                            stackPtr++
                        }
                        spanAbove = true
                    } else if (spanAbove && !canFillAbove) {
                        spanAbove = false
                    }
                }

                if (curY < height - 1) {
                    val belowIdx = (curY + 1) * width + curX
                    var canFillBelow = pixels[belowIdx] == targetColor
                    if (canFillBelow && outlinePixels != null) {
                        val oBelow = outlinePixels[belowIdx]
                        val a = (oBelow ushr 24) and 0xFF
                        val r = (oBelow ushr 16) and 0xFF
                        val g = (oBelow ushr 8) and 0xFF
                        val b = oBelow and 0xFF
                        if (a > 40 && (r + g + b) < 300) canFillBelow = false
                    }

                    if (!spanBelow && canFillBelow) {
                        if (stackPtr < stackX.size) {
                            stackX[stackPtr] = curX
                            stackY[stackPtr] = curY + 1
                            stackPtr++
                        }
                        spanBelow = true
                    } else if (spanBelow && !canFillBelow) {
                        spanBelow = false
                    }
                }

                curX++
            }
        }

        colorBitmap.setPixels(pixels, 0, width, 0, 0, width, height)
    }
}

@Composable
private fun ColoringToolPill(
    label: String,
    isSelected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = if (isSelected) Color(0xFFF43F5E) else Color.White,
        border = BorderStroke(1.dp, if (isSelected) Color(0xFFE11D48) else Color(0xFFE2E8F0)),
        shadowElevation = if (isSelected) 2.dp else 0.dp,
        modifier = modifier
            .height(38.dp)
            .clickable(onClick = onClick)
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(
                text = label,
                fontSize = 11.sp,
                fontWeight = FontWeight.Black,
                color = if (isSelected) Color.White else Color(0xFF334155),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
