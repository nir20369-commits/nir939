package com.kids.coloring.learning.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.data.CelebrationPreferences
import com.kids.coloring.learning.data.CelebrationStyle
import com.kids.coloring.learning.sound.SoundManager
import kotlin.random.Random

data class CelebrationParticle(
    var x: Float,
    var y: Float,
    val vx: Float,
    val vy: Float,
    val color: Color,
    val size: Float
)

data class PoppableFloatingStar(
    val id: Int,
    val xFraction: Float,
    val yFraction: Float,
    val emoji: String,
    val popped: Boolean = false
)

@Composable
fun CelebrationOverlay(
    isVisible: Boolean,
    title: String = "You Did It! 🎉",
    subtitle: String = "Amazing job! Tap the floating stars to pop bonus sparks!",
    earnedStars: Int = 10,
    onBonusStarPopped: () -> Unit = {},
    onDismiss: () -> Unit
) {
    if (!isVisible) return

    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val celebrationStyle = remember(isVisible) { CelebrationPreferences.getStyle(context) }

    val particles = remember { mutableStateOf(listOf<CelebrationParticle>()) }
    var floatingStars by remember { mutableStateOf(listOf<PoppableFloatingStar>()) }
    var poppedCount by remember { mutableIntStateOf(0) }

    val infiniteTransition = rememberInfiniteTransition(label = "celebration_overlay")
    val animProgress by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(1400, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "overlay_progress"
    )
    val starFloatY by infiniteTransition.animateFloat(
        initialValue = -8f,
        targetValue = 8f,
        animationSpec = infiniteRepeatable(
            animation = tween(900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "floating_star_bob"
    )

    LaunchedEffect(isVisible, celebrationStyle) {
        if (isVisible) {
            poppedCount = 0
            val colors = when (celebrationStyle) {
                CelebrationStyle.STARS -> listOf(Color(0xFFFFD54F), Color(0xFFF59E0B), Color(0xFFFEF08A), Color(0xFFFFFFFF))
                CelebrationStyle.MAGIC -> listOf(Color(0xFFA855F7), Color(0xFFEC4899), Color(0xFF38BDF8), Color(0xFFFDE68A))
                CelebrationStyle.BALLOONS -> listOf(Color(0xFFFF5964), Color(0xFF3B82F6), Color(0xFF10B981), Color(0xFFF59E0B))
                else -> listOf(
                    Color(0xFFFFD54F),
                    Color(0xFFEF4444),
                    Color(0xFF3B82F6),
                    Color(0xFF10B981),
                    Color(0xFF8B5CF6),
                    Color(0xFFEC4899)
                )
            }
            val list = mutableListOf<CelebrationParticle>()
            val count = if (celebrationStyle == CelebrationStyle.OFF) 0 else 90
            for (i in 0 until count) {
                val angle = Random.nextFloat() * 2f * Math.PI.toFloat()
                val speed = Random.nextFloat() * 20f + 6f
                list.add(
                    CelebrationParticle(
                        x = 520f,
                        y = if (celebrationStyle == CelebrationStyle.BALLOONS) 1100f else 650f,
                        vx = kotlin.math.cos(angle) * speed,
                        vy = if (celebrationStyle == CelebrationStyle.BALLOONS) -(Random.nextFloat() * 14f + 8f) else kotlin.math.sin(angle) * speed - 6f,
                        color = colors.random(),
                        size = if (celebrationStyle == CelebrationStyle.BALLOONS) Random.nextFloat() * 18f + 14f else Random.nextFloat() * 14f + 7f
                    )
                )
            }
            particles.value = list

            val emojis = listOf("⭐", "🌟", "✨", "💫")
            floatingStars = if (celebrationStyle == CelebrationStyle.OFF) emptyList() else List(10) { idx ->
                PoppableFloatingStar(
                    id = idx,
                    xFraction = 0.08f + ((idx * 0.21f) % 0.80f),
                    yFraction = if (idx < 5) 0.12f + (idx % 2) * 0.09f else 0.76f + (idx % 2) * 0.08f,
                    emoji = emojis[idx % emojis.size],
                    popped = false
                )
            }
        }
    }

    val scaleAnim by animateFloatAsState(
        targetValue = if (isVisible) 1f else 0.8f,
        animationSpec = spring(dampingRatio = 0.5f, stiffness = 400f),
        label = "dialog_scale"
    )

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF1E1B4B).copy(alpha = 0.72f))
    ) {
        val widthDp = maxWidth
        val heightDp = maxHeight

        // Full-Screen Particle Layer matching Parent Celebration Style
        if (celebrationStyle != CelebrationStyle.OFF) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val progress = animProgress
                particles.value.forEachIndexed { index, p ->
                    val cx = p.x + p.vx * (progress * 60f)
                    val cy = if (celebrationStyle == CelebrationStyle.BALLOONS) {
                        p.y + p.vy * (progress * 65f)
                    } else {
                        p.y + p.vy * (progress * 60f) + (progress * progress * 125f)
                    }
                    val alpha = (1f - progress).coerceIn(0f, 1f)
                    when (celebrationStyle) {
                        CelebrationStyle.STARS -> {
                            drawCircle(color = p.color, radius = p.size * 0.7f, center = Offset(cx, cy), alpha = alpha)
                            drawLine(
                                color = Color.White,
                                start = Offset(cx - p.size, cy),
                                end = Offset(cx + p.size, cy),
                                strokeWidth = 2.5f,
                                alpha = alpha
                            )
                            drawLine(
                                color = Color.White,
                                start = Offset(cx, cy - p.size),
                                end = Offset(cx, cy + p.size),
                                strokeWidth = 2.5f,
                                alpha = alpha
                            )
                        }
                        CelebrationStyle.BALLOONS -> {
                            drawOval(
                                color = p.color,
                                topLeft = Offset(cx - p.size * 0.7f, cy - p.size),
                                size = androidx.compose.ui.geometry.Size(p.size * 1.4f, p.size * 1.85f),
                                alpha = alpha
                            )
                        }
                        CelebrationStyle.MAGIC -> {
                            drawCircle(color = p.color, radius = p.size * 0.9f, center = Offset(cx, cy), alpha = alpha * 0.65f)
                            drawCircle(color = Color.White, radius = p.size * 0.35f, center = Offset(cx, cy), alpha = alpha)
                        }
                        else -> {
                            if (index % 2 == 0) {
                                drawRect(
                                    color = p.color,
                                    topLeft = Offset(cx, cy),
                                    size = androidx.compose.ui.geometry.Size(p.size * 1.3f, p.size * 0.8f),
                                    alpha = alpha
                                )
                            } else {
                                drawCircle(color = p.color, radius = p.size, center = Offset(cx, cy), alpha = alpha)
                            }
                        }
                    }
                }
            }
        }

        // Interactive Floating Popping Stars around the card
        floatingStars.forEach { star ->
            if (!star.popped) {
                Box(
                    modifier = Modifier
                        .offset(
                            x = widthDp * star.xFraction,
                            y = heightDp * star.yFraction + starFloatY.dp
                        )
                        .size(54.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFEF08A).copy(alpha = 0.25f))
                        .clickable {
                            soundManager.playStarPopBurst(1.0f + poppedCount * 0.06f)
                            poppedCount += 1
                            floatingStars = floatingStars.map {
                                if (it.id == star.id) it.copy(popped = true) else it
                            }
                            onBonusStarPopped()
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Text(star.emoji, fontSize = 34.sp)
                }
            }
        }

        // Center Celebration Trophy Card
        Card(
            shape = RoundedCornerShape(30.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF9F0)),
            border = BorderStroke(3.dp, Color(0xFFFCD34D)),
            elevation = CardDefaults.cardElevation(defaultElevation = 14.dp),
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(0.86f)
                .scale(scaleAnim)
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Text("🏆", fontSize = 52.sp)

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        title,
                        fontWeight = FontWeight.Black,
                        fontSize = 21.sp,
                        color = Color(0xFF1E293B),
                        textAlign = TextAlign.Center
                    )
                    Text(
                        subtitle,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center
                    )
                }

                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFFFECB3),
                    border = BorderStroke(1.5.dp, Color(0xFFFFB300))
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text("⭐", fontSize = 16.sp)
                        Text(
                            "+${earnedStars + poppedCount} Stars Earned!",
                            fontWeight = FontWeight.Black,
                            fontSize = 14.sp,
                            color = Color(0xFF92400E)
                        )
                    }
                }

                if (poppedCount > 0) {
                    Text(
                        text = "✨ +$poppedCount Popping Star Bonus!",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF059669)
                    )
                }

                Button(
                    onClick = {
                        soundManager.playPop()
                        onDismiss()
                    },
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("AWESOME! KEEP PLAYING 🚀", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color.White)
                }
            }
        }
    }
}
