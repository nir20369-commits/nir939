package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.data.StickersCatalog
import com.kids.coloring.learning.data.StickerPackDef
import com.kids.coloring.learning.sound.SoundManager

@Composable
fun StickerStoreScreen(
    onBack: () -> Unit,
    progress: ProgressEntity?,
    onUpdateProgress: (ProgressEntity) -> Unit,
    onNavigateToAlbum: () -> Unit,
    onNavigateToDesigner: (() -> Unit)? = null,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val safeProgress = progress ?: ProgressEntity()
    
    var activeTab by remember { mutableStateOf("stickers") } // "stickers", "stars"
    var selectedTheme by remember { mutableStateOf("all") }
    var showPurchaseSuccess by remember { mutableStateOf<StickerPackDef?>(null) }
    var showNotEnoughStars by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFF5F8))
    ) {
        // Header
        if (showTopBar) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color.White)
                    .shadow(1.dp, RoundedCornerShape(12.dp))
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFFBE123C))
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Sticker Store", fontWeight = FontWeight.Black, fontSize = 20.sp, color = Color(0xFF9F1239))
                Text("Collect 'em All!", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE11D48))
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFFFEF3C7))
                    .border(2.dp, Color(0xFFFBBF24), RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("⭐", fontSize = 14.sp)
                    Text("${safeProgress.stars}", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color(0xFF92400E))
                }
            }
        }
        } else {
            Spacer(modifier = Modifier.height(10.dp))
        }

        // Tabs
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(Color.White)
                .border(2.dp, Color(0xFFFFE4E6), RoundedCornerShape(20.dp))
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            listOf("stickers" to "🎨 Packs", "stars" to "⭐ Star Shop").forEach { (key, label) ->
                val isSelected = activeTab == key
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(40.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(if (isSelected) Color(0xFFE11D48) else Color.Transparent)
                        .clickable {
                            activeTab = key
                            SoundManager.getInstance(context).playTap()
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        label,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = if (isSelected) Color.White else Color(0xFF9F1239)
                    )
                }
            }
        }

        // Earn Free Bonus Stars Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.horizontalGradient(listOf(Color(0xFFF59E0B), Color(0xFFF97316), Color(0xFFEC4899))))
                .padding(horizontal = 14.dp, vertical = 10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.weight(1f)) {
                    Text("🎁", fontSize = 24.sp)
                    Column {
                        Text("Need Free Stars?", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color.White)
                        Text("Tap to claim +50 FREE Bonus Stars!", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White.copy(alpha = 0.9f))
                    }
                }
                Button(
                    onClick = {
                        SoundManager.getInstance(context).playFanfare()
                        onUpdateProgress(safeProgress.copy(stars = safeProgress.stars + 50))
                    },
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text("+50 STARS", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF78350F))
                }
            }
        }

        // Main Content
        Box(modifier = Modifier.weight(1f)) {
            if (activeTab == "stickers") {
                val filteredPacks = remember(selectedTheme) {
                    if (selectedTheme == "all") StickersCatalog.STICKER_PACKS
                    else StickersCatalog.STICKER_PACKS.filter { pack ->
                        pack.stickers.any { it.category == selectedTheme }
                    }
                }
                val themeChips = listOf(
                    Triple("all", "✨", "All Themes"),
                    Triple("animals", "🐾", "Animals"),
                    Triple("space", "🚀", "Space"),
                    Triple("dino", "🦖", "Dinosaurs"),
                    Triple("magic", "🧚", "Magic Fairy Tales"),
                    Triple("food", "🧁", "Food"),
                    Triple("ocean", "🐬", "Ocean"),
                    Triple("royal", "👑", "Royal")
                )

                Column(modifier = Modifier.fillMaxSize()) {
                    if (onNavigateToDesigner != null) {
                        Surface(
                            onClick = {
                                SoundManager.getInstance(context).playPop()
                                onNavigateToDesigner()
                            },
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFFAF5FF),
                            border = BorderStroke(1.5.dp, Color(0xFFD8B4FE)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 4.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Text("🪄", fontSize = 22.sp)
                                    Column {
                                        Text("Custom Sticker Studio", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF6B21A8))
                                        Text("Mix & match accessories for free!", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF9333EA))
                                    }
                                }
                                Text("OPEN ▶", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF7C3AED))
                            }
                        }
                    }

                    LazyRow(
                        modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(themeChips) { (themeId, emoji, label) ->
                            val isSel = selectedTheme == themeId
                            Surface(
                                onClick = {
                                    SoundManager.getInstance(context).playTap()
                                    selectedTheme = themeId
                                },
                                shape = RoundedCornerShape(16.dp),
                                color = if (isSel) Color(0xFFE11D48) else Color.White,
                                border = BorderStroke(1.dp, if (isSel) Color(0xFFBE123C) else Color(0xFFFFE4E6))
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    Text(emoji, fontSize = 13.sp)
                                    Text(
                                        text = label,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Black,
                                        color = if (isSel) Color.White else Color(0xFF9F1239)
                                    )
                                }
                            }
                        }
                    }

                    Box(modifier = Modifier.weight(1f)) {
                        StickerPacksList(
                            progress = safeProgress,
                            packs = filteredPacks,
                            onBuy = { pack ->
                                if (safeProgress.stars >= pack.priceStars) {
                                    SoundManager.getInstance(context).playFanfare()
                                    val newStickerIds = pack.stickers.map { it.id }
                                    val currentStickers = safeProgress.unlockedStickers.split(",").toSet()
                                    val updatedStickers = (currentStickers + newStickerIds).joinToString(",")

                                    val updated = safeProgress.copy(
                                        stars = safeProgress.stars - pack.priceStars,
                                        unlockedStickers = updatedStickers
                                    )
                                    onUpdateProgress(updated)
                                    showPurchaseSuccess = pack
                                } else {
                                    SoundManager.getInstance(context).playBoing()
                                    showNotEnoughStars = true
                                }
                            }
                        )
                    }
                }
            } else {
                StarShopList(onGrantBundle = { bonusStars ->
                    SoundManager.getInstance(context).playFanfare()
                    onUpdateProgress(safeProgress.copy(stars = safeProgress.stars + bonusStars))
                })
            }
        }
    }

    // Success Dialog
    showPurchaseSuccess?.let { pack ->
        Dialog(onDismissRequest = { showPurchaseSuccess = null }) {
            Card(
                shape = RoundedCornerShape(32.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                modifier = Modifier.padding(16.dp)
            ) {
                Column(
                    modifier = Modifier
                        .background(Brush.verticalGradient(listOf(Color(0xFFBE123C), Color(0xFF9F1239))))
                        .padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Text("🎁", fontSize = 60.sp)
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("PACK UNLOCKED!", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFFFDE68A))
                        Text("${pack.name} Pack", fontWeight = FontWeight.Black, fontSize = 24.sp, color = Color.White)
                    }
                    
                    Text(
                        "${pack.stickers.size} new stickers added to your album and coloring book!",
                        textAlign = TextAlign.Center,
                        fontSize = 13.sp,
                        color = Color.White.copy(alpha = 0.9f),
                        fontWeight = FontWeight.Bold
                    )

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White.copy(alpha = 0.16f))
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        pack.stickers.forEach { st ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(st.emoji, fontSize = 26.sp)
                                Text(st.name, fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Button(
                            onClick = { showPurchaseSuccess = null },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White.copy(alpha = 0.2f))
                        ) {
                            Text("Keep Shopping", color = Color.White, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                        Button(
                            onClick = {
                                showPurchaseSuccess = null
                                onNavigateToAlbum()
                            },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White)
                        ) {
                            Text("View Album", color = Color(0xFF9F1239), fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    // Not Enough Stars Dialog
    if (showNotEnoughStars) {
        AlertDialog(
            onDismissRequest = { showNotEnoughStars = false },
            title = { Text("Not Enough Stars!", fontWeight = FontWeight.Black) },
            text = { Text("Keep learning and coloring to earn more stars, or visit the Star Shop!") },
            confirmButton = {
                Button(onClick = { 
                    showNotEnoughStars = false
                    activeTab = "stars"
                }) {
                    Text("Visit Shop")
                }
            },
            dismissButton = {
                TextButton(onClick = { showNotEnoughStars = false }) {
                    Text("OK")
                }
            }
        )
    }
}

@Composable
fun StickerPacksList(
    progress: ProgressEntity,
    packs: List<StickerPackDef> = StickersCatalog.STICKER_PACKS,
    onBuy: (StickerPackDef) -> Unit
) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(1),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        items(packs) { pack ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .shadow(2.dp, RoundedCornerShape(24.dp)),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = androidx.compose.foundation.BorderStroke(2.dp, Color(0xFFFFE4E6))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Box(
                            modifier = Modifier
                                .size(56.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(pack.badgeColor).copy(alpha = 0.1f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(pack.emoji, fontSize = 32.sp)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(pack.name, fontWeight = FontWeight.Black, fontSize = 17.sp, color = Color(0xFF1E293B))
                            Text(pack.description, fontSize = 11.sp, color = Color(0xFF64748B), fontWeight = FontWeight.Bold)
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color(0xFFFDF2F8), RoundedCornerShape(16.dp))
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        pack.stickers.forEach { sticker ->
                            Text(sticker.emoji, fontSize = 28.sp)
                        }
                    }

                    val unlockedSet = remember(progress.unlockedStickers) { progress.unlockedStickers.split(",").toSet() }
                    val isPackOwned = pack.stickers.all { unlockedSet.contains(it.id) }
                    if (isPackOwned) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xFFECFDF5))
                                .border(1.dp, Color(0xFF6EE7B7), RoundedCornerShape(14.dp))
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("✓ PACK UNLOCKED!", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF065F46))
                        }
                    } else {
                        Button(
                            onClick = { onBuy(pack) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(48.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("GET PACK", fontWeight = FontWeight.Black)
                                Text("(${pack.priceStars} ⭐)", fontWeight = FontWeight.Black, color = Color(0xFF78350F))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StarShopList(onGrantBundle: (Int) -> Unit = {}) {
    var pendingBundle by remember { mutableStateOf<Triple<String, Int, String>?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.horizontalGradient(listOf(Color(0xFF059669), Color(0xFF10B981))))
                .padding(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("💳", fontSize = 32.sp)
                Column {
                    Text("Official Star Shop", fontWeight = FontWeight.Black, fontSize = 16.sp, color = Color.White)
                    Text("Kid-safe preview bundles (Grown-up verified)", fontSize = 11.sp, color = Color.White.copy(alpha = 0.9f))
                }
            }
        }

        val starBundles = listOf(
            listOf("100 Stars", "100", "$0.99", "🍬"),
            listOf("500 Stars", "500", "$2.99", "🎁"),
            listOf("1200 Stars", "1200", "$4.99", "💎"),
            listOf("3000 Stars", "3000", "$9.99", "👑")
        )

        starBundles.forEach { entry ->
            val title = entry[0]
            val amount = entry[1].toInt()
            val price = entry[2]
            val emoji = entry[3]
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFD1FAE5))
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(emoji, fontSize = 24.sp)
                        Text(title, fontWeight = FontWeight.Black, fontSize = 16.sp, color = Color(0xFF064E3B))
                    }
                    Button(
                        onClick = { pendingBundle = Triple(title, amount, price) },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                    ) {
                        Text(price, fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }

    pendingBundle?.let { (title, amount, price) ->
        AlertDialog(
            onDismissRequest = { pendingBundle = null },
            title = { Text("Confirm Star Bundle", fontWeight = FontWeight.Black) },
            text = { Text("Preview checkout for $title ($price)? Stars will be added immediately in offline mode.") },
            confirmButton = {
                Button(
                    onClick = {
                        pendingBundle = null
                        onGrantBundle(amount)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                ) {
                    Text("Claim +$amount ⭐", fontWeight = FontWeight.Black)
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingBundle = null }) {
                    Text("Cancel")
                }
            }
        )
    }
}
