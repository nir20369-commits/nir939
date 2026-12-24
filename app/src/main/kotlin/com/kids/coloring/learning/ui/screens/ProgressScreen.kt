package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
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
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.haptics.HapticManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager

// =============================================================================
// PROGRESS SCREEN: LEARNING PROGRESS & MODULES BREAKDOWN (Matching Screenshots 889 & 899)
// =============================================================================

@Composable
fun ProgressScreen(
    onBack: () -> Unit = {},
    progress: ProgressEntity? = null,
    streakDays: Int = progress?.dailyStreak ?: 1,
    starsCount: Int = progress?.stars ?: 80,
    onNavigate: (String) -> Unit = {},
    onRewardEarned: (Int) -> Unit = {},
    onResetProgress: () -> Unit = {},
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val hapticManager = remember { HapticManager.getInstance(context) }
    var soundEnabled by remember { mutableStateOf(true) }
    var showResetDialog by remember { mutableStateOf(false) }

    val abcDone = (progress?.abcLettersLearned ?: 0).coerceIn(0, 26)
    val numDone = (progress?.numbersLearned ?: 0).coerceIn(0, 100)
    val colDone = (progress?.coloringPagesCompleted ?: 0).coerceIn(0, 265)
    val puzDone = (progress?.puzzlesSolved ?: 0).coerceIn(0, 16)
    val totalMastered = abcDone + numDone + colDone + puzDone
    val totalActivities = 441
    val overallFraction = (totalMastered.toFloat() / totalActivities.toFloat()).coerceIn(0f, 1f)
    val overallPercent = (overallFraction * 100f).toInt()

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
                        text = "Learning Progress",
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
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // =================================================================
            // 1. TOP BANNER CARD (Matching Screenshot 889 Top)
            // =================================================================
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFFFD54F)),
                shadowElevation = 2.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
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
                                .size(36.dp)
                                .background(Color(0xFFFEF3C7), CircleShape)
                                .border(1.5.dp, Color(0xFFFFD54F), CircleShape)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null, tint = Color(0xFF78350F), modifier = Modifier.size(16.dp))
                        }

                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text("📊", fontSize = 14.sp)
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    text = "Learning Progress",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 16.sp,
                                    color = Color(0xFF1E293B)
                                )
                            }
                            Text(
                                text = "Verified Real Completion Tracker",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }
                    }

                    // 0% Trophy Badge
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFEF3C7),
                        border = BorderStroke(1.5.dp, Color(0xFFF59E0B))
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text("🏆", fontSize = 13.sp)
                            Spacer(Modifier.width(4.dp))
                            Text("$overallPercent%", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF92400E))
                        }
                    }
                }
            }

            // =================================================================
            // 2. TOTAL ACTIVITIES MASTERED CARD (Matching Screenshot 889)
            // =================================================================
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFE2E8F0)),
                shadowElevation = 2.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "TOTAL ACTIVITIES MASTERED",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF64748B)
                            )
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = "$totalMastered / $totalActivities",
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF1E293B)
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color(0xFFFEF3C7),
                            border = BorderStroke(1.5.dp, Color(0xFFF59E0B))
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
                            ) {
                                Text("$overallPercent%", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF92400E))
                                Text("Done", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFFB45309))
                            }
                        }
                    }

                    Spacer(Modifier.height(12.dp))

                    // Progress Track Bar
                    LinearProgressIndicator(
                        progress = { overallFraction },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(10.dp)
                            .clip(RoundedCornerShape(5.dp)),
                        color = Color(0xFF10B981),
                        trackColor = Color(0xFFF1F5F9),
                    )

                    Spacer(Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Schedule, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                text = if (totalMastered == 0) "Last: Ready to start" else "Last: $totalMastered activities completed",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }

                        Button(
                            onClick = {
                                soundManager.playChime()
                                onNavigate("coloring")
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Resume", color = Color.White, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }
            }

            // =================================================================
            // 3. PAST 7 DAYS LEARNING ACTIVITY CHART (Matching Screenshot 889)
            // =================================================================
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFE2E8F0)),
                shadowElevation = 2.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("📈", fontSize = 14.sp)
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = "PAST 7 DAYS LEARNING ACTIVITY",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF1E293B)
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFECFDF5),
                            border = BorderStroke(1.dp, Color(0xFFA7F3D0))
                        ) {
                            Text(
                                text = "Time & Goals",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF047857),
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                    }

                    Spacer(Modifier.height(14.dp))

                    // Bar Chart Visual Mockup (Matching Screenshot 889 Thurs 5 High Bar)
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .background(Color(0xFFFAFAFA), RoundedCornerShape(12.dp))
                            .padding(horizontal = 8.dp, vertical = 12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxSize(),
                            horizontalArrangement = Arrangement.SpaceAround,
                            verticalAlignment = Alignment.Bottom
                        ) {
                            val days = listOf("Fri 30", "Sat 31", "Sun 1", "Mon 2", "Tue 3", "Wed 4", "Thu 5")
                            val heights = listOf(0.05f, 0.05f, 0.05f, 0.05f, 0.05f, 0.1f, 0.85f)

                            days.forEachIndexed { idx, day ->
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Bottom,
                                    modifier = Modifier.fillMaxHeight()
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .width(16.dp)
                                            .fillMaxHeight(heights[idx])
                                            .clip(RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp))
                                            .background(Color(0xFF38BDF8))
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        text = day,
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF64748B)
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    // Legend
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(modifier = Modifier.size(8.dp).background(Color(0xFF10B981), CircleShape))
                        Spacer(Modifier.width(4.dp))
                        Text("Goals Completed", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                        Spacer(Modifier.width(16.dp))
                        Box(modifier = Modifier.size(8.dp).background(Color(0xFF38BDF8), CircleShape))
                        Spacer(Modifier.width(4.dp))
                        Text("Minutes Played", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                    }
                }
            }

            // =================================================================
            // 4. ACTIVITY MODULES BREAKDOWN (Matching Screenshots 889 & 899)
            // =================================================================
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "ACTIVITY MODULES BREAKDOWN",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF64748B)
                )
                Text(
                    text = "Updated In Real-Time",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF94A3B8)
                )
            }

            // Activity Module Cards
            val modules = listOf(
                Triple("A-Z Learning", "$abcDone completed • ${26 - abcDone} remaining", "$abcDone / 26") to (abcDone / 26f),
                Triple("Numbers 1-100", "$numDone completed • ${100 - numDone} remaining", "$numDone / 100") to (numDone / 100f),
                Triple("Coloring Book", "$colDone completed • ${265 - colDone} remaining", "$colDone / 265") to (colDone / 265f),
                Triple("Jigsaw Puzzles", "$puzDone completed • ${16 - puzDone} remaining", "$puzDone / 16") to (puzDone / 16f),
                Triple("Shapes & Colors", "0 completed • 10 remaining", "0 / 10") to 0f,
                Triple("Matching Games", "0 completed • 8 remaining", "0 / 8") to 0f,
                Triple("Memory Cards", "0 completed • 6 remaining", "0 / 6") to 0f,
                Triple("Mini Games", "0 completed • 5 remaining", "0 / 5") to 0f,
                Triple("Animal Piano Band", "0 completed • 4 songs", "0 / 4") to 0f,
                Triple("Space & Dino Explorer", "0 completed • 8 discoveries", "0 / 8") to 0f
            )

            modules.forEach { (info, fraction) ->
                ModuleProgressCard(
                    title = info.first,
                    subtitle = info.second,
                    progressRatio = info.third,
                    progressFloat = fraction.coerceIn(0f, 1f)
                )
            }

            Spacer(Modifier.height(8.dp))

            // =================================================================
            // 5. BOTTOM ACTIONS (Reset Progress & Done Button)
            // =================================================================
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedButton(
                    onClick = {
                        soundManager.playPop()
                        showResetDialog = true
                    },
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.5.dp, Color(0xFFCBD5E1)),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Reset Learning Progress", color = Color(0xFF475569), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }

                Button(
                    onClick = {
                        soundManager.playChime()
                        onBack()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFD54F)),
                    shape = RoundedCornerShape(14.dp),
                    contentPadding = PaddingValues(horizontal = 24.dp, vertical = 8.dp)
                ) {
                    Text("Done", color = Color(0xFF78350F), fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }

            Spacer(Modifier.height(16.dp))
        }

        // CONFIRM RESET DIALOG
        if (showResetDialog) {
            AlertDialog(
                onDismissRequest = { showResetDialog = false },
                title = { Text("Reset Progress?", fontWeight = FontWeight.Black) },
                text = { Text("Are you sure you want to reset all learning progress statistics back to 0?") },
                confirmButton = {
                    Button(
                        onClick = {
                            soundManager.playBoing()
                            onResetProgress()
                            showResetDialog = false
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                    ) {
                        Text("Reset", fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showResetDialog = false }) {
                        Text("Cancel")
                    }
                }
            )
        }
    }
}

// =============================================================================
// MODULE PROGRESS CARD COMPONENT
// =============================================================================

@Composable
fun ModuleProgressCard(
    title: String,
    subtitle: String,
    progressRatio: String,
    progressFloat: Float = 0f
) {
    val pct = (progressFloat.coerceIn(0f, 1f) * 100f).toInt()
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
        shadowElevation = 1.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    val emoji = when {
                        title.contains("A-Z") -> "🍎"
                        title.contains("Numbers") -> "🔢"
                        title.contains("Coloring") -> "🎨"
                        title.contains("Jigsaw") -> "🧩"
                        title.contains("Shapes") -> "🔺"
                        title.contains("Matching") -> "🐮"
                        title.contains("Memory") -> "🎴"
                        title.contains("Mini") -> "🎮"
                        title.contains("Piano") -> "🎹"
                        title.contains("Space") -> "🦕"
                        else -> "⭐"
                    }

                    Text(emoji, fontSize = 20.sp)

                    Column {
                        Text(
                            text = title,
                            fontWeight = FontWeight.Black,
                            fontSize = 13.sp,
                            color = Color(0xFF1E293B)
                        )
                        Spacer(Modifier.height(1.dp))
                        Text(
                            text = subtitle,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF64748B)
                        )
                    }
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = progressRatio,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF1E293B)
                    )
                    Spacer(Modifier.height(1.dp))
                    Text(
                        text = "$pct%",
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        color = Color(0xFF10B981)
                    )
                }
            }

            Spacer(Modifier.height(8.dp))

            LinearProgressIndicator(
                progress = { progressFloat.coerceIn(0f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(3.dp)),
                color = Color(0xFF10B981),
                trackColor = Color(0xFFF1F5F9)
            )
        }
    }
}
