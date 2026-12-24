package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.CelebrationOverlay
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.random.Random

private enum class BalloonCountMode(val label: String) {
    ORDER("Order"),
    POP_COUNT("Pop & Count"),
    BOUNCE_PARTY("Bounce Party")
}

private data class FloatingCountItem(
    val number: Int,
    val isBubble: Boolean,
    val isGolden: Boolean,
    val xFraction: Float,
    val yFraction: Float,
    val vx: Float,
    val vy: Float,
    val squashX: Float = 1f,
    val squashY: Float = 1f,
    val phase: Float = 0f,
    val color: Color,
    val highlight: Color,
    val popped: Boolean = false
)

private data class CountPopBurst(
    val id: Long,
    val xFraction: Float,
    val yFraction: Float,
    val color: Color,
    val isGolden: Boolean
)

@Composable
fun BalloonBubbleCountingScreen(
    onBack: () -> Unit,
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    var gameMode by remember { mutableStateOf(BalloonCountMode.ORDER) }
    var targetMax by remember { mutableIntStateOf(8) }
    var items by remember { mutableStateOf<List<FloatingCountItem>>(emptyList()) }
    var poppedSequence by remember { mutableStateOf<List<Int>>(emptyList()) }
    var starsRound by remember { mutableIntStateOf(0) }
    var guidanceText by remember { mutableStateOf("Pop #1 to start counting!") }
    var showWinCelebration by remember { mutableStateOf(false) }
    var bursts by remember { mutableStateOf<List<CountPopBurst>>(emptyList()) }
    var lastBounceMs by remember { mutableLongStateOf(0L) }

    fun buildRound(count: Int, mode: BalloonCountMode) {
        val palette = listOf(
            Color(0xFFFF5964) to Color(0xFFFFB3B8),
            Color(0xFF3B82F6) to Color(0xFF93C5FD),
            Color(0xFF10B981) to Color(0xFF6EE7B7),
            Color(0xFFA855F7) to Color(0xFFD8B4FE),
            Color(0xFFEC4899) to Color(0xFFF9A8D4),
            Color(0xFF06B6D4) to Color(0xFFA5F3FC)
        )
        val goldenPair = Color(0xFFF59E0B) to Color(0xFFFEF08A)
        val speedScale = if (mode == BalloonCountMode.BOUNCE_PARTY) 1.4f else 1.0f

        val generated = (1..count).map { num ->
            val isGolden = num == count
            val pair = if (isGolden) goldenPair else palette[(num - 1) % palette.size]
            val colSlot = (num - 1) % 4
            val rowSlot = (num - 1) / 4
            val dirX = if (Random.nextBoolean()) 1f else -1f
            val dirY = if (Random.nextBoolean()) 1f else -1f

            FloatingCountItem(
                number = num,
                isBubble = num % 2 == 0,
                isGolden = isGolden,
                xFraction = (0.14f + colSlot * 0.23f + (Random.nextFloat() - 0.5f) * 0.05f).coerceIn(0.11f, 0.87f),
                yFraction = (0.24f + rowSlot * 0.27f + Random.nextFloat() * 0.10f).coerceIn(0.16f, 0.82f),
                vx = dirX * (0.0032f + Random.nextFloat() * 0.0020f) * speedScale,
                vy = dirY * (0.0028f + Random.nextFloat() * 0.0018f) * speedScale,
                phase = num * 0.85f,
                color = pair.first,
                highlight = pair.second,
                popped = false
            )
        }
        items = generated
        poppedSequence = emptyList()
        starsRound = 0
        bursts = emptyList()
        showWinCelebration = false
        guidanceText = when (mode) {
            BalloonCountMode.ORDER -> "Find & pop #1 first!"
            BalloonCountMode.POP_COUNT -> "Pop and count all $count!"
            BalloonCountMode.BOUNCE_PARTY -> "Bounce Party! Catch the Golden Star too!"
        }
        voiceOver.speak(
            when (mode) {
                BalloonCountMode.ORDER -> "Pop the bouncy balloons in order from 1 to $count!"
                BalloonCountMode.POP_COUNT -> "Count and pop all $count balloons and bubbles!"
                BalloonCountMode.BOUNCE_PARTY -> "Bounce Party! Pop all $count!"
            }
        )
    }

    LaunchedEffect(Unit) {
        buildRound(targetMax, gameMode)
    }

    // Bouncy cartoon physics loop: buoyancy + wall bounce + elastic collisions + squash & stretch
    LaunchedEffect(showWinCelebration) {
        while (!showWinCelebration) {
            delay(24L)
            if (items.isEmpty()) continue
            val mutable = items.toMutableList()
            var collided = false

            for (i in mutable.indices) {
                val cur = mutable[i]
                if (cur.popped) continue

                val nextPhase = cur.phase + 0.06f
                var vx = (cur.vx + sin(nextPhase) * 0.00018f).coerceIn(-0.008f, 0.008f)
                var vy = (cur.vy - 0.00012f).coerceIn(-0.008f, 0.008f)
                var nx = cur.xFraction + vx
                var ny = cur.yFraction + vy
                var sx = cur.squashX + (1f - cur.squashX) * 0.18f
                var sy = cur.squashY + (1f - cur.squashY) * 0.18f

                if (nx < 0.10f) {
                    nx = 0.10f
                    vx = kotlin.math.abs(vx) * 0.96f + 0.001f
                    sx = 0.82f; sy = 1.18f
                    collided = true
                } else if (nx > 0.90f) {
                    nx = 0.90f
                    vx = -(kotlin.math.abs(vx) * 0.96f + 0.001f)
                    sx = 0.82f; sy = 1.18f
                    collided = true
                }

                if (ny < 0.14f) {
                    ny = 0.14f
                    vy = kotlin.math.abs(vy) * 0.95f + 0.0015f
                    sx = 1.18f; sy = 0.82f
                    collided = true
                } else if (ny > 0.84f) {
                    ny = 0.84f
                    vy = -(kotlin.math.abs(vy) * 0.95f + 0.0018f)
                    sx = 1.18f; sy = 0.82f
                    collided = true
                }

                mutable[i] = cur.copy(
                    xFraction = nx,
                    yFraction = ny,
                    vx = vx,
                    vy = vy,
                    squashX = sx,
                    squashY = sy,
                    phase = nextPhase
                )
            }

            // Item-to-item elastic collisions
            val minDist = 0.145f
            for (i in mutable.indices) {
                val a = mutable[i]
                if (a.popped) continue
                for (j in i + 1 until mutable.size) {
                    val b = mutable[j]
                    if (b.popped) continue
                    val dx = b.xFraction - a.xFraction
                    val dy = b.yFraction - a.yFraction
                    val distSq = dx * dx + dy * dy
                    if (distSq > 0.00001f && distSq < minDist * minDist) {
                        val dist = sqrt(distSq)
                        val nx = dx / dist
                        val ny = dy / dist
                        val overlap = (minDist - dist) * 0.5f

                        val ax = (a.xFraction - nx * overlap).coerceIn(0.10f, 0.90f)
                        val ay = (a.yFraction - ny * overlap).coerceIn(0.14f, 0.84f)
                        val bx = (b.xFraction + nx * overlap).coerceIn(0.10f, 0.90f)
                        val by = (b.yFraction + ny * overlap).coerceIn(0.14f, 0.84f)

                        val dvx = a.vx - b.vx
                        val dvy = a.vy - b.vy
                        val rel = dvx * nx + dvy * ny
                        if (rel > 0f) {
                            val imp = rel * 1.02f
                            mutable[i] = a.copy(
                                xFraction = ax,
                                yFraction = ay,
                                vx = (a.vx - imp * nx).coerceIn(-0.008f, 0.008f),
                                vy = (a.vy - imp * ny).coerceIn(-0.008f, 0.008f),
                                squashX = 1.15f,
                                squashY = 0.85f
                            )
                            mutable[j] = b.copy(
                                xFraction = bx,
                                yFraction = by,
                                vx = (b.vx + imp * nx).coerceIn(-0.008f, 0.008f),
                                vy = (b.vy + imp * ny).coerceIn(-0.008f, 0.008f),
                                squashX = 1.15f,
                                squashY = 0.85f
                            )
                            collided = true
                        }
                    }
                }
            }

            if (collided) {
                val nowMs = System.currentTimeMillis()
                if (nowMs - lastBounceMs > 450L) {
                    lastBounceMs = nowMs
                    soundManager.playBalloonBounce()
                }
            }
            items = mutable
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFFBAE6FD), Color(0xFFE0F2FE), Color(0xFFFEF9C3))
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Top Controls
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
                    Text("🎈 Balloon & Bubble Count", fontWeight = FontWeight.Black, fontSize = 17.sp, color = Color(0xFF0F172A))
                    Text("$guidanceText · +$starsRound ⭐", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0369A1))
                }

                IconButton(
                    onClick = {
                        soundManager.playPop()
                        buildRound(targetMax, gameMode)
                    },
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(Color.White)
                ) {
                    Icon(Icons.Default.Refresh, contentDescription = "Restart", tint = Color(0xFF0284C7))
                }
            }

            // Mode & Target Count Selectors
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BalloonCountMode.entries.forEach { modeEntry ->
                    val selected = gameMode == modeEntry
                    FilterChip(
                        selected = selected,
                        onClick = {
                            soundManager.playTap()
                            gameMode = modeEntry
                            buildRound(targetMax, modeEntry)
                        },
                        label = {
                            Text(
                                text = if (modeEntry == BalloonCountMode.ORDER) "1–$targetMax" else modeEntry.label,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Black
                            )
                        }
                    )
                }
                Spacer(Modifier.weight(1f))
                listOf(5, 8, 10).forEach { count ->
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (targetMax == count) Color(0xFF0284C7) else Color.White,
                        modifier = Modifier.clickable {
                            soundManager.playPop()
                            targetMax = count
                            buildRound(count, gameMode)
                        }
                    ) {
                        Text(
                            "$count",
                            color = if (targetMax == count) Color.White else Color(0xFF334155),
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            // Visual Counting Progress Track
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White.copy(alpha = 0.92f),
                border = BorderStroke(1.5.dp, Color(0xFFBAE6FD)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                    verticalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "Counted: ${poppedSequence.size} / $targetMax",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color(0xFF0F172A)
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                if (gameMode == BalloonCountMode.ORDER) "Next: #${poppedSequence.size + 1}" else "Tap bouncy balloons!",
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFF0284C7)
                            )
                            Spacer(Modifier.width(6.dp))
                            Icon(
                                Icons.Default.VolumeUp,
                                contentDescription = "Speak",
                                tint = Color(0xFF0284C7),
                                modifier = Modifier
                                    .size(18.dp)
                                    .clickable { voiceOver.speak(guidanceText) }
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        for (num in 1..targetMax) {
                            val isPopped = poppedSequence.contains(num)
                            val isNext = gameMode == BalloonCountMode.ORDER && num == poppedSequence.size + 1
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = when {
                                    isPopped -> Color(0xFF10B981)
                                    isNext -> Color(0xFFFDE047)
                                    else -> Color(0xFFF1F5F9)
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .height(24.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(
                                        text = if (isPopped) "⭐" else "$num",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Black,
                                        color = if (isPopped) Color.White else Color(0xFF334155)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Floating Playfield
            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clip(RoundedCornerShape(24.dp))
                    .background(
                        Brush.verticalGradient(
                            listOf(Color(0xFF38BDF8).copy(alpha = 0.28f), Color.White.copy(alpha = 0.58f))
                        )
                    )
                    .border(2.dp, Color.White, RoundedCornerShape(24.dp))
            ) {
                val playW = maxWidth
                val playH = maxHeight

                // Particle burst Canvas
                Canvas(modifier = Modifier.fillMaxSize()) {
                    bursts.forEach { burst ->
                        val cx = burst.xFraction * size.width
                        val cy = burst.yFraction * size.height
                        for (i in 0 until 10) {
                            val rad = (i / 10f) * (2f * Math.PI.toFloat())
                            drawCircle(
                                color = if (burst.isGolden || i % 2 == 1) Color(0xFFFACC15) else burst.color,
                                radius = if (burst.isGolden) 9f else 7f,
                                center = Offset(cx + cos(rad) * 44f, cy + sin(rad) * 44f)
                            )
                        }
                    }
                }

                items.forEach { item ->
                    if (!item.popped) {
                        val sizeDp = if (item.isGolden) 74.dp else 68.dp
                        val heightDp = if (item.isBubble) sizeDp else (sizeDp + 24.dp)

                        Box(
                            modifier = Modifier
                                .offset(
                                    x = playW * item.xFraction - (sizeDp / 2),
                                    y = playH * item.yFraction - (heightDp / 2)
                                )
                                .size(width = sizeDp, height = heightDp)
                                .graphicsLayer(scaleX = item.squashX, scaleY = item.squashY)
                                .clickable(
                                    interactionSource = remember { MutableInteractionSource() },
                                    indication = null
                                ) {
                                    val expectedNext = poppedSequence.size + 1
                                    if (gameMode == BalloonCountMode.ORDER && item.number != expectedNext) {
                                        soundManager.playCartoonBoing()
                                        guidanceText = "Oops! Tap #$expectedNext next!"
                                        voiceOver.speak("Find number $expectedNext")
                                    } else {
                                        val nextCount = poppedSequence.size + 1
                                        val spokenVal = if (gameMode == BalloonCountMode.ORDER) item.number else nextCount
                                        val rewardDelta = if (item.isGolden) 3 else 1

                                        soundManager.playBubblePop(spokenVal, item.isGolden)
                                        onReward(rewardDelta)
                                        starsRound += rewardDelta
                                        voiceOver.speak(if (item.isGolden) "$spokenVal! Golden Star!" else spokenVal.toString())

                                        items = items.map {
                                            if (it.number == item.number) it.copy(popped = true) else it
                                        }
                                        poppedSequence = poppedSequence + spokenVal
                                        bursts = bursts + CountPopBurst(
                                            id = System.currentTimeMillis() + item.number,
                                            xFraction = item.xFraction,
                                            yFraction = item.yFraction,
                                            color = item.color,
                                            isGolden = item.isGolden
                                        )

                                        if (poppedSequence.size >= targetMax) {
                                            soundManager.playMissionCompleteCheer()
                                            onReward(15)
                                            starsRound += 15
                                            guidanceText = "🎉 Amazing! Counted all $targetMax!"
                                            showWinCelebration = true
                                        } else {
                                            guidanceText = if (gameMode == BalloonCountMode.ORDER) {
                                                "Great! Now find #${nextCount + 1}"
                                            } else {
                                                "Popped $nextCount of $targetMax!"
                                            }
                                        }
                                    }
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            if (item.isBubble) {
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    drawCircle(
                                        brush = Brush.radialGradient(
                                            colors = listOf(
                                                Color.White.copy(alpha = 0.92f),
                                                item.highlight.copy(alpha = 0.7f),
                                                item.color.copy(alpha = 0.48f)
                                            ),
                                            center = Offset(size.width * 0.32f, size.height * 0.30f),
                                            radius = size.width * 0.6f
                                        )
                                    )
                                    drawCircle(
                                        color = if (item.isGolden) Color(0xFFFDE047) else Color.White.copy(alpha = 0.9f),
                                        style = Stroke(width = if (item.isGolden) 5f else 4f)
                                    )
                                }
                            } else {
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    val bw = size.width
                                    val bh = size.height * 0.72f
                                    drawOval(
                                        brush = Brush.radialGradient(
                                            colors = listOf(item.highlight, item.color),
                                            center = Offset(bw * 0.35f, bh * 0.3f),
                                            radius = bw * 0.65f
                                        ),
                                        size = androidx.compose.ui.geometry.Size(bw, bh)
                                    )
                                    drawOval(
                                        color = if (item.isGolden) Color(0xFFFEF08A) else Color.White.copy(alpha = 0.8f),
                                        size = androidx.compose.ui.geometry.Size(bw, bh),
                                        style = Stroke(width = if (item.isGolden) 5f else 3f)
                                    )
                                    val p = Path().apply {
                                        moveTo(bw / 2f, bh)
                                        quadraticTo(bw * 0.68f, bh + 12f, bw / 2f, bh + 22f)
                                        quadraticTo(bw * 0.34f, bh + 32f, bw / 2f, size.height)
                                    }
                                    drawPath(p, color = Color.White, style = Stroke(width = 3f))
                                }
                            }

                            Text(
                                text = when {
                                    gameMode == BalloonCountMode.ORDER -> "${item.number}"
                                    item.isGolden -> "🌟"
                                    item.isBubble -> "🫧"
                                    else -> "🎈"
                                },
                                fontSize = if (gameMode == BalloonCountMode.ORDER) 22.sp else 20.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF0F172A),
                                modifier = if (item.isBubble) Modifier else Modifier.padding(bottom = 18.dp)
                            )
                        }
                    }
                }
            }
        }

        CelebrationOverlay(
            isVisible = showWinCelebration,
            title = "Counting Champion! 🎈",
            subtitle = "You popped and counted all $targetMax bouncy balloons & bubbles!",
            earnedStars = 15,
            onBonusStarPopped = { onReward(1) },
            onDismiss = { buildRound(targetMax, gameMode) }
        )
    }
}
