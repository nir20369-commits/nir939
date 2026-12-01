package com.kids.coloring.learning.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

@Composable
fun EarnedStarsPopup(
    earnedAmount: Int,
    isVisible: Boolean,
    onAnimationEnd: () -> Unit
) {
    if (!isVisible || earnedAmount <= 0) return

    var startAnimation by remember { mutableStateOf(false) }

    LaunchedEffect(isVisible) {
        startAnimation = true
        delay(1600)
        startAnimation = false
        onAnimationEnd()
    }

    val scaleAnim by animateFloatAsState(
        targetValue = if (startAnimation) 1.3f else 0.5f,
        animationSpec = spring(dampingRatio = 0.5f, stiffness = 300f),
        label = "star_scale"
    )

    val offsetY by animateFloatAsState(
        targetValue = if (startAnimation) -180f else 0f,
        animationSpec = tween(durationMillis = 1400, easing = FastOutSlowInEasing),
        label = "star_float_y"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(bottom = 100.dp),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color(0xFFFFEE58),
            border = BorderStroke(2.dp, Color(0xFFFFB300)),
            shadowElevation = 8.dp,
            modifier = Modifier
                .offset(y = offsetY.dp)
                .scale(scaleAnim)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("⭐", fontSize = 28.sp)
                Text(
                    "+$earnedAmount Stars!",
                    fontWeight = FontWeight.Black,
                    fontSize = 18.sp,
                    color = Color(0xFF5D4037)
                )
            }
        }
    }
}
