package com.kids.coloring.learning.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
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
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.random.Random

data class CelebrationParticle(
    var x: Float,
    var y: Float,
    val vx: Float,
    val vy: Float,
    val color: Color,
    val size: Float
)

@Composable
fun CelebrationOverlay(
    isVisible: Boolean,
    title: String = "You Did It! 🎉",
    subtitle: String = "Amazing job completing this lesson!",
    earnedStars: Int = 10,
    onDismiss: () -> Unit
) {
    if (!isVisible) return

    val particles = remember { mutableStateOf(listOf<CelebrationParticle>()) }
    val infiniteTransition = rememberInfiniteTransition(label = "celebration_overlay")
    val animProgress by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "overlay_progress"
    )

    LaunchedEffect(isVisible) {
        if (isVisible) {
            val colors = listOf(Color(0xFFFFD54F), Color(0xFFEF4444), Color(0xFF3B82F6), Color(0xFF10B981), Color(0xFF8B5CF6), Color(0xFFEC4899))
            val list = mutableListOf<CelebrationParticle>()
            for (i in 0..70) {
                val angle = Random.nextFloat() * 2f * Math.PI.toFloat()
                val speed = Random.nextFloat() * 18f + 6f
                list.add(
                    CelebrationParticle(
                        x = 500f,
                        y = 600f,
                        vx = kotlin.math.cos(angle) * speed,
                        vy = kotlin.math.sin(angle) * speed - 6f,
                        color = colors.random(),
                        size = Random.nextFloat() * 14f + 8f
                    )
                )
            }
            particles.value = list
        }
    }

    val scaleAnim by animateFloatAsState(
        targetValue = if (isVisible) 1f else 0.8f,
        animationSpec = spring(dampingRatio = 0.5f, stiffness = 400f),
        label = "dialog_scale"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.6f)),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val progress = animProgress
            particles.value.forEach { p ->
                val cx = p.x + p.vx * (progress * 60f)
                val cy = p.y + p.vy * (progress * 60f) + (progress * progress * 120f)
                drawCircle(
                    color = p.color,
                    radius = p.size,
                    center = Offset(cx, cy),
                    alpha = (1f - progress).coerceIn(0f, 1f)
                )
            }
        }

        Card(
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            elevation = CardDefaults.cardElevation(defaultElevation = 12.dp),
            modifier = Modifier
                .fillMaxWidth(0.85f)
                .scale(scaleAnim)
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text("⭐", fontSize = 48.sp)

                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        title,
                        fontWeight = FontWeight.Black,
                        fontSize = 22.sp,
                        color = Color(0xFF1E293B),
                        textAlign = TextAlign.Center
                    )
                    Text(
                        subtitle,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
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
                        Text("+$earnedStars Stars Earned!", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color(0xFF92400E))
                    }
                }

                Button(
                    onClick = onDismiss,
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("CONTINUE 🚀", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color.White)
                }
            }
        }
    }
}
