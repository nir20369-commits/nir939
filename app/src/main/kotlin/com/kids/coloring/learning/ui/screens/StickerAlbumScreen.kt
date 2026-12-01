package com.kids.coloring.learning.ui.screens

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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.data.StickerItemDef
import com.kids.coloring.learning.data.StickersCatalog
import com.kids.coloring.learning.sound.SoundManager

@Composable
fun StickerAlbumScreen(
    onBack: () -> Unit,
    progress: ProgressEntity?,
    onNavigateToStore: () -> Unit,
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val safeProgress = progress ?: ProgressEntity()
    
    // Parse unlocked sticker IDs from ProgressEntity
    val unlockedIds = remember(safeProgress.unlockedStickers) { 
        safeProgress.unlockedStickers.split(",").toSet()
    }
    
    var selectedCategory by remember { mutableStateOf("all") }
    var filterMode by remember { mutableStateOf("all") } // "all", "unlocked", "locked"
    var activeStickerDetail by remember { mutableStateOf<StickerItemDef?>(null) }

    val allStickers = StickersCatalog.getAllStickers()
    val unlockedCount = remember(allStickers, unlockedIds) { allStickers.count { unlockedIds.contains(it.id) } }
    val filteredStickers = allStickers.filter { st ->
        val isUnl = unlockedIds.contains(st.id)
        val passFilter = when (filterMode) {
            "unlocked" -> isUnl
            "locked" -> !isUnl
            else -> true
        }
        val passCat = selectedCategory == "all" || st.packId == selectedCategory
        passFilter && passCat
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFAF5FF))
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
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color(0xFF6B21A8))
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Sticker Album", fontWeight = FontWeight.Black, fontSize = 20.sp, color = Color(0xFF581C87))
                Text("${unlockedIds.size} Stickers Collected", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF7E22CE))
            }

            Button(
                onClick = { 
                    SoundManager.getInstance(context).playPop()
                    onNavigateToStore() 
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEC4899)),
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                modifier = Modifier.height(40.dp)
            ) {
                Icon(Icons.Default.ShoppingBag, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("STORE", fontWeight = FontWeight.Black, fontSize = 11.sp)
            }
        }
        } else {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "📖 ${unlockedIds.size} Stickers Collected",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF6B21A8)
                )
                Button(
                    onClick = {
                        SoundManager.getInstance(context).playPop()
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

        // Progress Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.horizontalGradient(listOf(Color(0xFF8B5CF6), Color(0xFFD946EF))))
                .padding(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.White.copy(alpha = 0.2f)),
                    contentAlignment = Alignment.Center
                ) {
                    Text("✨", fontSize = 24.sp)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("Album Progress", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color.White)
                    Text("Unlock packs in the store to get more!", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White.copy(alpha = 0.9f))
                }
                Text(
                    "${unlockedIds.size} / ${allStickers.size}",
                    fontWeight = FontWeight.Black,
                    fontSize = 16.sp,
                    color = Color.White,
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.2f))
                        .padding(horizontal = 12.dp, vertical = 4.dp)
                )
            }
        }

        // Category Tabs
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 12.dp, bottom = 8.dp),
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                CategoryChip("all", "All Packs", "📚", selectedCategory == "all") { selectedCategory = it }
            }
            items(StickersCatalog.STICKER_PACKS) { pack ->
                CategoryChip(pack.id, pack.name, pack.emoji, selectedCategory == pack.id) { selectedCategory = it }
            }
        }

        // Filter Unlocked vs Locked Row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 4.dp),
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
                listOf(
                    "all" to "All",
                    "unlocked" to "Unlocked ($unlockedCount)",
                    "locked" to "Locked (${allStickers.size - unlockedCount})"
                ).forEach { (key, label) ->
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
                            SoundManager.getInstance(context).playPop()
                        }
                    ) {
                        Text(
                            text = label,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Black,
                            color = if (isSelected) Color.White else Color(0xFF475569),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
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
            items(filteredStickers) { sticker ->
                val isUnlocked = unlockedIds.contains(sticker.id)
                StickerCard(sticker, isUnlocked) {
                    SoundManager.getInstance(context).playPop()
                    activeStickerDetail = sticker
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
                        modifier = Modifier
                            .size(100.dp)
                            .clip(RoundedCornerShape(24.dp))
                            .background(Color(0xFFF3E8FF))
                            .border(2.dp, Color(0xFFD8B4FE), RoundedCornerShape(24.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(sticker.emoji, fontSize = 60.sp)
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(sticker.name, fontWeight = FontWeight.Black, fontSize = 20.sp, color = Color(0xFF1E293B))
                        Text("Pack: ${sticker.packName}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF7E22CE))
                    }

                    Text(
                        sticker.description,
                        textAlign = TextAlign.Center,
                        fontSize = 13.sp,
                        color = Color(0xFF64748B)
                    )

                    if (unlockedIds.contains(sticker.id)) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFFECFDF5))
                                .padding(12.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("✓ Unlocked & Ready!", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF065F46))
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
            Text(
                label,
                fontSize = 12.sp,
                fontWeight = FontWeight.Black,
                color = if (isSelected) Color.White else Color(0xFF581C87)
            )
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
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(6.dp)
                        .size(14.dp),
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
