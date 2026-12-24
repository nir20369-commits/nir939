package com.kids.coloring.learning.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import kotlinx.coroutines.delay
import kotlin.math.cos
import kotlin.math.sin

private data class FloatingCelebrationBalloon(
    val id: Int,
    val xFraction: Float,
    val startYFraction: Float,
    val speed: Float,
    val phase: Float,
    val color: Color,
    val highlight: Color,
    val emoji: String,
    val popped: Boolean = false
)

private data class BalloonPopBurst(
    val id: Long,
    val xFraction: Float,
    val yFraction: Float,
    val color: Color
)

@Composable
fun BalloonCelebrationOverlay(
    modifier: Modifier = Modifier,
    onBonusStarEarned: (Int) -> Unit = {},
    onPoppedCountChanged: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }

    val initialBalloons = remember {
        val themes = listOf(
            Triple(Color(0xFFFF5964), Color(0xFFFFB3B8), "⭐"),
            Triple(Color(0xFF35A7FF), Color(0xFF9ED8FF), "🎉"),
            Triple(Color(0xFFF59E0B), Color(0xFFFDE68A), "🌟"),
            Triple(Color(0xFF10B981), Color(0xFF6EE7B7), "🎈"),
            Triple(Color(0xFFA855F7), Color(0xFFD8B4FE), "💖"),
            Triple(Color(0xFFEC4899), Color(0xFFF9A8D4), "✨")
        )
        List(7) { idx ->
            val t = themes[idx % themes.size]
            FloatingCelebrationBalloon(
                id = idx,
                xFraction = 0.08f + idx * 0.135f,
                startYFraction = 0.85f + (idx % 3) * 0.12f,
                speed = 0.0042f + (idx % 3) * 0.0012f,
                phase = idx * 0.9f,
                color = t.first,
                highlight = t.second,
                emoji = t.third
            )
        }
    }

    var balloons by remember { mutableStateOf(initialBalloons) }
    var yOffsets by remember { mutableStateOf(initialBalloons.associate { it.id to it.startYFraction }) }
    var bursts by remember { mutableStateOf<List<BalloonPopBurst>>(emptyList()) }
    var poppedCount by remember { mutableIntStateOf(0) }
    var timeTick by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(Unit) {
        while (true) {
            delay(24L)
            timeTick += 0.06f
            yOffsets = yOffsets.mapValues { (id, curY) ->
                val b = balloons.firstOrNull { it.id == id }
                val spd = b?.speed ?: 0.005f
                val next = curY - spd
                if (next < -0.15f) 1.08f else next
            }
        }
    }

    BoxWithConstraints(modifier = modifier.fillMaxSize()) {
        val w = maxWidth
        val h = maxHeight

        // Draw celebration burst particles
        Canvas(modifier = Modifier.fillMaxSize()) {
            bursts.forEach { burst ->
                val cx = burst.xFraction * size.width
                val cy = burst.yFraction * size.height
                for (i in 0 until 10) {
                    val rad = (i / 10f) * (2f * Math.PI.toFloat())
                    val px = cx + cos(rad) * 52f
                    val py = cy + sin(rad) * 52f
                    drawCircle(
                        color = if (i % 2 == 0) burst.color else Color(0xFFFACC15),
                        radius = 7f,
                        center = Offset(px, py)
                    )
                }
            }
        }

        // Render interactive tappable floating balloons
        balloons.forEach { balloon ->
            if (!balloon.popped) {
                val curY = yOffsets[balloon.id] ?: balloon.startYFraction
                val swayX = sin(timeTick + balloon.phase) * 0.03f
                val xPos = (balloon.xFraction + swayX).coerceIn(0.05f, 0.90f)

                Box(
                    modifier = Modifier
                        .offset(x = w * xPos - 26.dp, y = h * curY - 38.dp)
                        .size(width = 56.dp, height = 84.dp)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null
                        ) {
                            val nextPopped = poppedCount + 1
                            poppedCount = nextPopped
                            onPoppedCountChanged(nextPopped)
                            soundManager.playStarPopBurst(0.95f + nextPopped * 0.07f)
                            onBonusStarEarned(1)
                            balloons = balloons.map {
                                if (it.id == balloon.id) it.copy(popped = true) else it
                            }
                            val burst = BalloonPopBurst(
                                id = System.currentTimeMillis() + balloon.id,
                                xFraction = xPos,
                                yFraction = curY,
                                color = balloon.color
                            )
                            bursts = bursts + burst
                        },
                    contentAlignment = Alignment.TopCenter
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val bw = size.width
                        val bh = size.height * 0.68f
                        drawOval(
                            brush = Brush.radialGradient(
                                colors = listOf(balloon.highlight, balloon.color),
                                center = Offset(bw * 0.35f, bh * 0.3f),
                                radius = bw * 0.65f
                            ),
                            size = androidx.compose.ui.geometry.Size(bw, bh)
                        )
                        drawOval(
                            color = Color.White.copy(alpha = 0.7f),
                            size = androidx.compose.ui.geometry.Size(bw, bh),
                            style = Stroke(width = 3f)
                        )
                        // Wavy string
                        val path = Path().apply {
                            moveTo(bw / 2f, bh)
                            quadraticTo(bw * 0.68f, bh + 16f, bw / 2f, bh + 30f)
                            quadraticTo(bw * 0.32f, bh + 44f, bw / 2f, size.height)
                        }
                        drawPath(path, color = Color.White.copy(alpha = 0.85f), style = Stroke(width = 3f))
                    }
                    Text(
                        text = balloon.emoji,
                        fontSize = 18.sp,
                        modifier = Modifier.padding(top = 15.dp)
                    )
                }
            }
        }

        // Floating balloon pop encouragement badge
        if (poppedCount > 0) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 20.dp)
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color(0xFFFEF3C7))
                    .border(2.dp, Color(0xFFF59E0B), RoundedCornerShape(20.dp))
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "🎈 Popped $poppedCount Balloons! (+$poppedCount Bonus ⭐)",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF92400E)
                )
            }
        }
    }
}
