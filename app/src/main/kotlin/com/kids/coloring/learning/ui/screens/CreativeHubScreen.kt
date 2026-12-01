package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.*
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
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import java.util.*
import kotlin.math.roundToInt

data class StudioItem(
    val id: String,
    val name: String,
    val tagline: String,
    val icon: String,
    val gradient: List<Color>,
    val badge: String,
    val baseEmoji: String,
    val elements: List<Pair<String, String>>
)

val CREATIVE_STUDIOS = listOf(
    StudioItem("cupcake", "Cupcake Decorator", "Swirl frosting & sprinkles!", "🧁", listOf(Color(0xFFF472B6), Color(0xFFFB7185)), "Sweet Treats", "🧁", listOf("🍓" to "Berry", "🍒" to "Cherry", "✨" to "Sparkles", "🕯️" to "Candle", "🍫" to "Choco")),
    StudioItem("donut", "Donut Designer", "Dip glazes & toppings!", "🍩", listOf(Color(0xFFFBBF24), Color(0xFFF59E0B)), "Bakery", "🍩", listOf("🍫" to "Choco", "🍓" to "Berry", "✨" to "Stars", "🍬" to "Gummy", "💖" to "Heart")),
    StudioItem("birthday_card", "Card Maker", "Create pop-up greeting cards!", "💌", listOf(Color(0xFF818CF8), Color(0xFF6366F1)), "Crafts", "📜", listOf("🎂" to "Cake", "🎈" to "Balloon", "🎉" to "Popper", "🎁" to "Gift", "💖" to "Love")),
    StudioItem("room_decor", "Room Decoration", "Arrange your dream bedroom!", "🛋️", listOf(Color(0xFF2DD4BF), Color(0xFF10B981)), "Design", "🛏️", listOf("🧸" to "Teddy", "🖼️" to "Art", "🪴" to "Plant", "💡" to "Lamp", "🚀" to "Toy")),
    StudioItem("sticker_maker", "Sticker Maker", "Design sparkling stickers!", "⭐", listOf(Color(0xFF22D3EE), Color(0xFF0EA5E9)), "Art", "✨", listOf("🦄" to "Unicorn", "🐱" to "Cat", "🌈" to "Rainbow", "💎" to "Gem", "🏵️" to "Badge")),
    StudioItem("aquarium", "Aquarium Designer", "Build an ocean paradise!", "🐠", listOf(Color(0xFF38BDF8), Color(0xFF0284C7)), "Nature", "🫧", listOf("🐠" to "Fish", "🐢" to "Turtle", "🪸" to "Coral", "🐙" to "Octo", "🐚" to "Shell")),
    StudioItem("flower_garden", "Flower Garden", "Plant blooms & butterflies!", "🌸", listOf(Color(0xFF4ADE80), Color(0xFF16A34A)), "Nature", "🪴", listOf("🌻" to "Sun", "🌷" to "Tulip", "🦋" to "Fly", "🐝" to "Bee", "🐞" to "Bug")),
    StudioItem("glow_doodle", "Magic Doodle", "Glow pens & fireworks!", "🪄", listOf(Color(0xFFE879F9), Color(0xFFC026D3)), "Art", "🎨", listOf("💫" to "Star", "✨" to "Glow", "🎇" to "Fire", "⚡" to "Bolt", "🌙" to "Moon"))
)

data class PlacedElement(
    val id: String,
    val emoji: String,
    var x: Float,
    var y: Float
)

@Composable
fun CreativeHubScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val voiceOver = VoiceOverManager.getInstance(context)
    val sounds = SoundManager.getInstance(context)
    
    var activeStudio by remember { mutableStateOf<StudioItem?>(null) }
    val placedElements = remember { mutableStateListOf<PlacedElement>() }
    var selectedId by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFF9F2)) // Cream background
    ) {
        // Header
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.horizontalGradient(listOf(Color(0xFFFB923C), Color(0xFFF472B6), Color(0xFF818CF8))))
                .padding(horizontal = 16.dp, vertical = 12.dp)
                .drawBehind {
                    val strokeWidth = 4.dp.toPx()
                    val y = size.height - strokeWidth / 2
                    drawLine(
                        color = Color(0xFFF97316),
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
                IconButton(
                    onClick = { if (activeStudio != null) activeStudio = null else onBack() },
                    modifier = Modifier.size(40.dp).background(Color.White, RoundedCornerShape(12.dp))
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = activeStudio?.name ?: "Creative Art Studio",
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp,
                        color = Color.White
                    )
                    Text(
                        text = activeStudio?.tagline ?: "Explore all craft workshops",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White.copy(alpha = 0.8f)
                    )
                }

                if (activeStudio != null) {
                    Button(
                        onClick = {
                            sounds.playFanfare()
                            onReward(10)
                            activeStudio = null
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("DONE", fontWeight = FontWeight.Black)
                    }
                } else {
                    Box(modifier = Modifier.size(40.dp).background(Color.White, CircleShape), contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.Brush, contentDescription = null, tint = Color(0xFFF472B6))
                    }
                }
            }
        }
        } else if (activeStudio != null) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFFFFEDD5))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedButton(
                    onClick = { activeStudio = null },
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp)
                ) {
                    Text("← Studios", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFFC2410C))
                }
                Text(
                    text = activeStudio?.name ?: "",
                    fontWeight = FontWeight.Black,
                    fontSize = 14.sp,
                    color = Color(0xFF9A3412)
                )
                Button(
                    onClick = {
                        sounds.playFanfare()
                        onReward(10)
                        activeStudio = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp)
                ) {
                    Text("DONE", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color.White)
                }
            }
        }

        AnimatedContent(
            targetState = activeStudio,
            transitionSpec = { fadeIn() togetherWith fadeOut() },
            label = "StudioTransition"
        ) { studio ->
            if (studio == null) {
                HubView(CREATIVE_STUDIOS) { 
                    activeStudio = it
                    placedElements.clear()
                    sounds.playPop()
                    voiceOver.speak("Welcome to ${it.name}! ${it.tagline}")
                }
            } else {
                StudioWorkshop(
                    studio = studio,
                    placedElements = placedElements,
                    selectedId = selectedId,
                    onSelect = { selectedId = it },
                    onPlace = { emoji ->
                        placedElements.add(PlacedElement(UUID.randomUUID().toString(), emoji, 100f, 100f))
                        sounds.playPop()
                    },
                    onClear = { 
                        placedElements.clear()
                        sounds.playBoing()
                    }
                )
            }
        }
    }
}

@Composable
fun HubView(studios: List<StudioItem>, onSelect: (StudioItem) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            "Choose Your Workshop!",
            fontSize = 20.sp,
            fontWeight = FontWeight.Black,
            color = Color(0xFF451A03),
            modifier = Modifier.padding(bottom = 16.dp)
        )

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            modifier = Modifier.height(600.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            contentPadding = PaddingValues(bottom = 32.dp)
        ) {
            items(studios) { studio ->
                Card(
                    onClick = { onSelect(studio) },
                    shape = RoundedCornerShape(24.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(2.dp),
                    modifier = Modifier.aspectRatio(0.9f).border(2.dp, Color(0xFFFEF3C7), RoundedCornerShape(24.dp))
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize().padding(12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Box(
                            modifier = Modifier
                                .size(64.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.linearGradient(studio.gradient)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(studio.icon, fontSize = 36.sp)
                        }
                        
                        Text(
                            text = studio.name,
                            fontWeight = FontWeight.Black,
                            fontSize = 14.sp,
                            textAlign = TextAlign.Center,
                            color = Color(0xFF1E293B)
                        )
                        
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(Color(0xFFFEF3C7))
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(studio.badge, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD97706))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StudioWorkshop(
    studio: StudioItem,
    placedElements: List<PlacedElement>,
    selectedId: String?,
    onSelect: (String?) -> Unit,
    onPlace: (String) -> Unit,
    onClear: () -> Unit
) {
    Column(modifier = Modifier.fillMaxSize()) {
        // Stage
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(16.dp)
                .clip(RoundedCornerShape(32.dp))
                .background(Color.White)
                .border(4.dp, Color(0xFFFEF3C7), RoundedCornerShape(32.dp))
        ) {
            // Base
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(studio.baseEmoji, fontSize = 120.sp, modifier = Modifier.alpha(0.8f))
            }

            // Interactive Elements
            Box(modifier = Modifier.fillMaxSize()) {
                placedElements.forEach { item ->
                    val isSelected = selectedId == item.id
                    Box(
                        modifier = Modifier
                            .offset { IntOffset(item.x.roundToInt(), item.y.roundToInt()) }
                            .pointerInput(item.id) {
                                detectDragGestures(
                                    onDragStart = { onSelect(item.id) },
                                    onDrag = { change, dragAmount ->
                                        item.x += dragAmount.x
                                        item.y += dragAmount.y
                                        change.consume()
                                    }
                                )
                            }
                            .then(if (isSelected) Modifier.border(2.dp, Color(0xFFF472B6), CircleShape).padding(4.dp) else Modifier)
                    ) {
                        Text(item.emoji, fontSize = 44.sp)
                    }
                }
            }
            
            IconButton(onClick = onClear, modifier = Modifier.align(Alignment.TopEnd).padding(12.dp)) {
                Icon(Icons.Default.Refresh, contentDescription = "Clear", tint = Color.LightGray)
            }
        }

        // Materials Tray
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = Color.White,
            shape = RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp),
            shadowElevation = 8.dp
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("CRAFT MATERIALS", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color.Gray, modifier = Modifier.padding(bottom = 12.dp))
                
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(studio.elements) { (emoji, name) ->
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFFF1F5F9))
                                .clickable { onPlace(emoji) }
                                .padding(12.dp)
                        ) {
                            Text(emoji, fontSize = 32.sp)
                            Text(name, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                        }
                    }
                }
            }
        }
    }
}
