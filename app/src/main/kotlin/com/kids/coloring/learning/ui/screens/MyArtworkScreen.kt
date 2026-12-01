package com.kids.coloring.learning.ui.screens

import android.content.Context
import android.graphics.BitmapFactory
import android.util.Base64
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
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
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.data.AppDatabase
import com.kids.coloring.learning.data.SavedArtwork
import com.kids.coloring.learning.haptics.HapticManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.*

// =============================================================================
// MAIN COMPOSABLE: MY ARTWORK GALLERY (Matching Screenshot 888)
// =============================================================================

@Composable
fun MyArtworkScreen(
    onBack: () -> Unit = {},
    streakDays: Int = 1,
    starsCount: Int = 80,
    onEditArtwork: (SavedArtwork) -> Unit = {},
    onNavigateToColoring: () -> Unit = {},
    onRewardEarned: (Int) -> Unit = {},
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val hapticManager = remember { HapticManager.getInstance(context) }
    val coroutineScope = rememberCoroutineScope()
    val database = remember { AppDatabase.getInstance(context) }

    var artworks by remember { mutableStateOf<List<SavedArtwork>>(emptyList()) }
    var selectedArtworkForPreview by remember { mutableStateOf<SavedArtwork?>(null) }
    var artworkToDelete by remember { mutableStateOf<SavedArtwork?>(null) }
    var soundEnabled by remember { mutableStateOf(true) }
    var filterType by remember { mutableStateOf("all") } // "all" or "stickers"

    // Load artworks from database
    LaunchedEffect(Unit) {
        database.savedArtworkDao().getAllArtworks().collect { list ->
            artworks = list
        }
    }

    fun deleteArtwork(art: SavedArtwork) {
        coroutineScope.launch {
            withContext(Dispatchers.IO) {
                database.savedArtworkDao().deleteArtwork(art)
            }
            soundManager.playPop()
            artworkToDelete = null
            if (selectedArtworkForPreview?.id == art.id) {
                selectedArtworkForPreview = null
            }
        }
    }

    val filteredList = remember(artworks, filterType) {
        if (filterType == "stickers") {
            artworks.filter { it.category.contains("sticker", ignoreCase = true) }
        } else {
            artworks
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
                        text = "My Artwork",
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
        Column(
            modifier = Modifier
                .padding(innerPadding)
                .fillMaxSize()
                .background(Color(0xFFFFF9F0))
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // 1. SUB-HEADER BANNER (Matching Screenshot 888)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    IconButton(
                        onClick = {
                            soundManager.playPop()
                            onBack()
                        },
                        modifier = Modifier
                            .size(38.dp)
                            .background(Color.White, CircleShape)
                            .border(1.5.dp, Color(0xFFCBD5E1), CircleShape)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color(0xFF1E293B)
                        )
                    }

                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "My Artwork Gallery",
                                fontWeight = FontWeight.Black,
                                fontSize = 18.sp,
                                color = Color(0xFF1E293B)
                            )
                            Spacer(Modifier.width(6.dp))
                            Box(
                                modifier = Modifier
                                    .size(20.dp)
                                    .background(Color(0xFFF43F5E), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "${artworks.size}",
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp
                                )
                            }
                        }
                        Text(
                            text = "All your colored masterpieces in one place!",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF64748B)
                        )
                    }
                }

                // Paint New Button
                IconButton(
                    onClick = {
                        soundManager.playPop()
                        onNavigateToColoring()
                    },
                    modifier = Modifier
                        .size(38.dp)
                        .background(Color(0xFFFF817A), CircleShape)
                        .border(1.5.dp, Color(0xFFE11D48), CircleShape)
                ) {
                    Icon(
                        imageVector = Icons.Default.Palette,
                        contentDescription = "Paint New",
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }

            Spacer(Modifier.height(10.dp))

            // 2. MAIN CONTENT: EMPTY STATE OR POPULATED GRID
            if (artworks.isEmpty()) {
                // EMPTY GALLERY STATE CARD (Exact Screenshot 888 Match)
                Surface(
                    shape = RoundedCornerShape(26.dp),
                    color = Color.White,
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .drawDashedGoldenBorder()
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        // Cute Palette Icon Container
                        Surface(
                            shape = RoundedCornerShape(24.dp),
                            color = Color(0xFFFEF3C7),
                            modifier = Modifier.size(80.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                Canvas(modifier = Modifier.size(54.dp)) {
                                    // Palette body
                                    drawCircle(color = Color(0xFFFDE68A), radius = size.width * 0.45f)
                                    // Paint dots
                                    drawCircle(color = Color(0xFFEF4444), radius = 4.dp.toPx(), center = Offset(size.width * 0.32f, size.height * 0.35f))
                                    drawCircle(color = Color(0xFF3B82F6), radius = 4.dp.toPx(), center = Offset(size.width * 0.52f, size.height * 0.28f))
                                    drawCircle(color = Color(0xFF10B981), radius = 4.dp.toPx(), center = Offset(size.width * 0.70f, size.height * 0.38f))
                                    drawCircle(color = Color(0xFFF59E0B), radius = 4.dp.toPx(), center = Offset(size.width * 0.40f, size.height * 0.60f))
                                    drawCircle(color = Color(0xFFA855F7), radius = 4.dp.toPx(), center = Offset(size.width * 0.62f, size.height * 0.58f))
                                }
                            }
                        }

                        Spacer(Modifier.height(16.dp))

                        // Title
                        Text(
                            text = "Your Art Gallery is Empty!",
                            fontSize = 19.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF1E293B),
                            textAlign = TextAlign.Center
                        )

                        Spacer(Modifier.height(8.dp))

                        // Description
                        Text(
                            text = "Choose a picture in the Coloring Book, paint it with bright colors, tap Save, and it will appear right here in your gallery!",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF64748B),
                            textAlign = TextAlign.Center,
                            lineHeight = 17.sp,
                            modifier = Modifier.padding(horizontal = 14.dp)
                        )

                        Spacer(Modifier.height(24.dp))

                        // Start Coloring Now Button
                        Button(
                            onClick = {
                                soundManager.playFanfare()
                                onNavigateToColoring()
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFF10B981)
                            ),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier
                                .fillMaxWidth(0.72f)
                                .height(48.dp)
                                .shadow(4.dp, RoundedCornerShape(16.dp))
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Color(0xFFFDE047), modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = "Start Coloring Now!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    color = Color.White
                                )
                            }
                        }
                    }
                }
            } else {
                // POPULATED GALLERY GRID
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                ) {
                    // Filter Chips
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 8.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Surface(
                            onClick = { filterType = "all" },
                            shape = RoundedCornerShape(12.dp),
                            color = if (filterType == "all") Color(0xFFFFD54F) else Color.White,
                            border = BorderStroke(1.dp, if (filterType == "all") Color(0xFFF59E0B) else Color(0xFFCBD5E1))
                        ) {
                            Text(
                                text = "All Paintings (${artworks.size})",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = if (filterType == "all") Color(0xFF78350F) else Color(0xFF475569),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }

                        Surface(
                            onClick = { filterType = "stickers" },
                            shape = RoundedCornerShape(12.dp),
                            color = if (filterType == "stickers") Color(0xFFA855F7) else Color.White,
                            border = BorderStroke(1.dp, if (filterType == "stickers") Color(0xFF9333EA) else Color(0xFFCBD5E1))
                        ) {
                            Text(
                                text = "With Stickers ✨",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = if (filterType == "stickers") Color.White else Color(0xFF475569),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }

                    // Grid of Artwork Cards
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxSize()
                    ) {
                        items(filteredList) { art ->
                            ArtworkCard(
                                artwork = art,
                                onClick = {
                                    soundManager.playPop()
                                    selectedArtworkForPreview = art
                                },
                                onEdit = {
                                    soundManager.playPop()
                                    onEditArtwork(art)
                                },
                                onDelete = {
                                    artworkToDelete = art
                                }
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(8.dp))

            // 3. BOTTOM TIP
            Text(
                text = "Tap on any saved drawing to inspect, edit, or color! 🎨",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF64748B),
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
        }

        // PREVIEW / INSPECTION DIALOG
        selectedArtworkForPreview?.let { art ->
            Dialog(onDismissRequest = { selectedArtworkForPreview = null }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = Color.White,
                    border = BorderStroke(3.dp, Color(0xFFFFD54F)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(8.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = art.title,
                            fontWeight = FontWeight.Black,
                            fontSize = 18.sp,
                            color = Color(0xFF1E293B)
                        )
                        Spacer(Modifier.height(10.dp))

                        // Artwork Image View
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(200.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFFFFF9F0)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("🎨 Masterpiece Preview", fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                        }

                        Spacer(Modifier.height(14.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = {
                                    selectedArtworkForPreview = null
                                    onEditArtwork(art)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Edit / Color", color = Color.White, fontWeight = FontWeight.Black)
                            }

                            Button(
                                onClick = {
                                    artworkToDelete = art
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444)),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.Default.Delete, contentDescription = null, tint = Color.White)
                            }
                        }
                    }
                }
            }
        }

        // CONFIRM DELETE DIALOG
        artworkToDelete?.let { art ->
            AlertDialog(
                onDismissRequest = { artworkToDelete = null },
                title = { Text("Delete Artwork?", fontWeight = FontWeight.Black) },
                text = { Text("Are you sure you want to remove \"${art.title}\" from your gallery?") },
                confirmButton = {
                    Button(
                        onClick = { deleteArtwork(art) },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                    ) {
                        Text("Delete", fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { artworkToDelete = null }) {
                        Text("Cancel")
                    }
                }
            )
        }
    }
}

// =============================================================================
// HELPER: DASHED GOLDEN BORDER (Matching Screenshot 888)
// =============================================================================

fun Modifier.drawDashedGoldenBorder(): Modifier = this.drawBehind {
    val stroke = Stroke(
        width = 2.5.dp.toPx(),
        pathEffect = androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(20f, 16f), 0f)
    )
    drawRoundRect(
        color = Color(0xFFF59E0B),
        topLeft = Offset(2.dp.toPx(), 2.dp.toPx()),
        size = Size(size.width - 4.dp.toPx(), size.height - 4.dp.toPx()),
        cornerRadius = CornerRadius(24.dp.toPx()),
        style = stroke
    )
}

// =============================================================================
// ARTWORK CARD ITEM
// =============================================================================

@Composable
fun ArtworkCard(
    artwork: SavedArtwork,
    onClick: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.5.dp, Color(0xFFFDE68A)),
        shadowElevation = 2.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(8.dp)) {
            // Thumbnail Box
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(1f)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFFFFF9F0)),
                contentAlignment = Alignment.Center
            ) {
                Text("🎨", fontSize = 36.sp)
            }

            Spacer(Modifier.height(6.dp))

            Text(
                text = artwork.title,
                fontWeight = FontWeight.Black,
                fontSize = 12.sp,
                color = Color(0xFF1E293B),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Spacer(Modifier.height(4.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Button(
                    onClick = onEdit,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFD54F)),
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                    modifier = Modifier.height(28.dp)
                ) {
                    Text("Edit", fontSize = 10.sp, fontWeight = FontWeight.Black, color = Color(0xFF78350F))
                }

                IconButton(
                    onClick = onDelete,
                    modifier = Modifier.size(24.dp)
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, tint = Color(0xFF94A3B8), modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}
