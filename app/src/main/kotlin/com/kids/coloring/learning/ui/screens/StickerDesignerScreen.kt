package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Casino
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Star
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.data.CustomStickerBadgeView
import com.kids.coloring.learning.data.CustomStickerSpec
import com.kids.coloring.learning.data.CustomStickerStorage
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager

private val DESIGNER_BASES = listOf("🐱", "🦖", "🦄", "🚀", "🦁", "🐼", "🐬", "🦋", "🐸", "🦊", "🍓", "🤖")
private val DESIGNER_ACCESSORIES = listOf(
    "👑" to "top",
    "🎩" to "top",
    "🎀" to "top",
    "🌟" to "top",
    "🕶️" to "center",
    "🌈" to "top",
    "⚡" to "center",
    "" to "none"
)
private val DESIGNER_CHARMS = listOf("✨", "⭐", "💖", "🔥", "🍀", "💎", "🎵", "")
private val DESIGNER_SHAPES = listOf(
    "circle" to "Circle",
    "rounded" to "Square",
    "badge" to "Shield"
)
private val DESIGNER_BG_COLORS = listOf(
    "#FEF3C7", "#FCE7F3", "#DBEAFE", "#D1FAE5",
    "#EDE9FE", "#FFEDD5", "#E0F2FE", "#FFE4E6"
)

@Composable
fun StickerDesignerScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit = {},
    onOpenAlbum: () -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    var baseEmoji by remember { mutableStateOf("🦄") }
    var accessoryPair by remember { mutableStateOf("👑" to "top") }
    var charmEmoji by remember { mutableStateOf("✨") }
    var shapeId by remember { mutableStateOf("circle") }
    var bgHex by remember { mutableStateOf("#FCE7F3") }
    var stickerName by remember { mutableStateOf("Royal Unicorn") }

    var savedStickers by remember { mutableStateOf(CustomStickerStorage.getAll(context)) }
    var bounceTrigger by remember { mutableStateOf(false) }
    var feedbackBanner by remember { mutableStateOf<String?>(null) }

    val previewScale by animateFloatAsState(
        targetValue = if (bounceTrigger) 1.12f else 1f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMedium),
        label = "designerPreviewBounce"
    )

    LaunchedEffect(bounceTrigger) {
        if (bounceTrigger) {
            kotlinx.coroutines.delay(220)
            bounceTrigger = false
        }
    }

    val currentSpec = remember(baseEmoji, accessoryPair, charmEmoji, shapeId, bgHex, stickerName) {
        CustomStickerSpec(
            id = "custom_${System.currentTimeMillis()}",
            name = stickerName.ifBlank { "Super Sticker" },
            baseEmoji = baseEmoji,
            accessoryEmoji = accessoryPair.first,
            accessoryPlacement = accessoryPair.second,
            charmEmoji = charmEmoji,
            shapeId = shapeId,
            bgHex = bgHex
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFFFFF7ED), Color(0xFFFDF2F8), Color(0xFFF0F9FF))
                )
            )
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Header Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Surface(
                shape = CircleShape,
                color = Color.White,
                shadowElevation = 2.dp,
                modifier = Modifier
                    .size(40.dp)
                    .clickable {
                        soundManager.playPop()
                        onBack()
                    }
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFF1E293B))
                }
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    "🪄 Sticker Studio",
                    fontWeight = FontWeight.Black,
                    fontSize = 18.sp,
                    color = Color(0xFF1E293B)
                )
                Text(
                    "Mix & match to create your own stickers!",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF64748B)
                )
            }

            Button(
                onClick = {
                    soundManager.playRandomCartoonStickerSfx()
                    baseEmoji = DESIGNER_BASES.random()
                    accessoryPair = DESIGNER_ACCESSORIES.random()
                    charmEmoji = DESIGNER_CHARMS.random()
                    shapeId = DESIGNER_SHAPES.random().first
                    bgHex = DESIGNER_BG_COLORS.random()
                    bounceTrigger = true
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF8B5CF6)),
                shape = RoundedCornerShape(14.dp),
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Icon(Icons.Default.Casino, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text("Mix!", fontWeight = FontWeight.Black, fontSize = 12.sp)
            }
        }

        // Live Sticker Preview Card
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            border = BorderStroke(2.dp, Color(0xFFFBCFE8)),
            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(136.dp)
                        .clip(RoundedCornerShape(24.dp))
                        .background(Color(0xFFF8FAFC))
                        .border(1.5.dp, Color(0xFFE2E8F0), RoundedCornerShape(24.dp))
                        .clickable {
                            soundManager.playRandomCartoonStickerSfx()
                            bounceTrigger = true
                        },
                    contentAlignment = Alignment.Center
                ) {
                    CustomStickerBadgeView(
                        spec = currentSpec,
                        size = 104.dp,
                        modifier = Modifier.scale(previewScale)
                    )
                }

                OutlinedTextField(
                    value = stickerName,
                    onValueChange = { if (it.length <= 24) stickerName = it },
                    label = { Text("Sticker Name") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = {
                            soundManager.playGiggleChime()
                            val saved = CustomStickerStorage.save(context, currentSpec)
                            savedStickers = saved
                            bounceTrigger = true
                            onReward(5)
                            feedbackBanner = "🎉 Saved \"${currentSpec.name}\"! +5 ⭐ Bonus!"
                            voiceOver.speak("Awesome! You created ${currentSpec.name}!")
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1.3f).height(46.dp)
                    ) {
                        Icon(Icons.Default.Star, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Save Sticker (+5 ⭐)", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }

                    OutlinedButton(
                        onClick = {
                            soundManager.playPop()
                            onOpenAlbum()
                        },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(0.9f).height(46.dp)
                    ) {
                        Text("My Album 🖼️", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }

                feedbackBanner?.let { msg ->
                    Text(
                        msg,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF059669)
                    )
                }
            }
        }

        // 1. Character Base Picker
        DesignerSectionCard(title = "1. Pick Character") {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(DESIGNER_BASES) { emoji ->
                    val selected = baseEmoji == emoji
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (selected) Color(0xFFFEF3C7) else Color(0xFFF8FAFC),
                        border = BorderStroke(if (selected) 2.5.dp else 1.dp, if (selected) Color(0xFFF59E0B) else Color(0xFFE2E8F0)),
                        modifier = Modifier
                            .size(50.dp)
                            .clickable {
                                soundManager.playPop()
                                baseEmoji = emoji
                                bounceTrigger = true
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(emoji, fontSize = 26.sp)
                        }
                    }
                }
            }
        }

        // 2. Accessories Picker
        DesignerSectionCard(title = "2. Add Cartoon Accessory") {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(DESIGNER_ACCESSORIES) { pair ->
                    val selected = accessoryPair == pair
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (selected) Color(0xFFFCE7F3) else Color(0xFFF8FAFC),
                        border = BorderStroke(if (selected) 2.5.dp else 1.dp, if (selected) Color(0xFFEC4899) else Color(0xFFE2E8F0)),
                        modifier = Modifier
                            .size(50.dp)
                            .clickable {
                                soundManager.playSparkle()
                                accessoryPair = pair
                                bounceTrigger = true
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(if (pair.first.isEmpty()) "🚫" else pair.first, fontSize = 22.sp)
                        }
                    }
                }
            }
        }

        // 3. Side Charms & Shapes
        DesignerSectionCard(title = "3. Side Charm & Die-Cut Shape") {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(DESIGNER_CHARMS) { charm ->
                    val selected = charmEmoji == charm
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = if (selected) Color(0xFFDBEAFE) else Color(0xFFF8FAFC),
                        border = BorderStroke(if (selected) 2.dp else 1.dp, if (selected) Color(0xFF3B82F6) else Color(0xFFE2E8F0)),
                        modifier = Modifier
                            .size(44.dp)
                            .clickable {
                                soundManager.playPop()
                                charmEmoji = charm
                                bounceTrigger = true
                            }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(if (charm.isEmpty()) "🚫" else charm, fontSize = 20.sp)
                        }
                    }
                }
            }

            Spacer(Modifier.height(6.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                DESIGNER_SHAPES.forEach { (id, label) ->
                    val selected = shapeId == id
                    FilterChip(
                        selected = selected,
                        onClick = {
                            soundManager.playTap()
                            shapeId = id
                            bounceTrigger = true
                        },
                        label = { Text(label, fontWeight = FontWeight.Black, fontSize = 11.sp) }
                    )
                }
            }
        }

        // 4. Backdrop Colors
        DesignerSectionCard(title = "4. Backdrop Glow Color") {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                items(DESIGNER_BG_COLORS) { hex ->
                    val selected = bgHex == hex
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(CustomStickerStorage.parseBgColor(hex))
                            .border(if (selected) 3.dp else 1.5.dp, if (selected) Color(0xFF1E293B) else Color.White, CircleShape)
                            .clickable {
                                soundManager.playPop()
                                bgHex = hex
                                bounceTrigger = true
                            }
                    )
                }
            }
        }

        // 5. My Custom Stickers Collection Shelf
        DesignerSectionCard(title = "My Saved Custom Stickers (${savedStickers.size})") {
            if (savedStickers.isEmpty()) {
                Text(
                    "Design a sticker above and tap Save Sticker to use it in Sticker Album and Coloring Book!",
                    fontSize = 12.sp,
                    color = Color(0xFF64748B)
                )
            } else {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(savedStickers, key = { it.id }) { spec ->
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFF8FAFC),
                            border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.width(96.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(8.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                CustomStickerBadgeView(spec = spec, size = 54.dp)
                                Text(
                                    spec.name,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 10.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    color = Color(0xFF1E293B)
                                )
                                IconButton(
                                    onClick = {
                                        soundManager.playBoing()
                                        savedStickers = CustomStickerStorage.delete(context, spec.id)
                                    },
                                    modifier = Modifier.size(24.dp)
                                ) {
                                    Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFEF4444), modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(16.dp))
    }
}

@Composable
private fun DesignerSectionCard(
    title: String,
    content: @Composable ColumnScope.() -> Unit
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            content = {
                Text(title, fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF334155))
                content()
            }
        )
    }
}
