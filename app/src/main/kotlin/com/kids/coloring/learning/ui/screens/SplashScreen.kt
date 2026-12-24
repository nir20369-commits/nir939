package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.WifiOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.R
import com.kids.coloring.learning.sound.SoundManager

/**
 * Screen 1: Splash / Welcome Screen
 * Exactly matches Google AI Studio Web Preview "SplashScreen.tsx"
 * Features:
 * - Sky blue to sunshine yellow to soft mint gradient background
 * - Animated floating cloud elements
 * - Top pill badge: "✨ Ages 2–8 • Early Learning Adventure"
 * - Center Hero Mascot Card with 3D star and palette floating badges
 * - "Kids Coloring & Learning Games" typography
 * - "Play • Learn • Grow" tagline
 * - Tactile 3D cartoon "START PLAYING!" button with sound effect
 * - Trust markers: Kid-Safe & Ad-Free, Works Offline, Ages 2–8
 */
@Composable
fun SplashScreen(
    onSplashFinished: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    var hasStarted by remember { mutableStateOf(false) }

    // Floating bounce animation for hero card
    val infiniteTransition = rememberInfiniteTransition(label = "hero_bounce")
    val heroScale by infiniteTransition.animateFloat(
        initialValue = 0.985f,
        targetValue = 1.015f,
        animationSpec = infiniteRepeatable(
            animation = tween(1800, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "heroScale"
    )

    // Star bounce animation
    val starOffset by infiniteTransition.animateFloat(
        initialValue = -4f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "starBounce"
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        Color(0xFF7DD3FC), // Sky 300
                        Color(0xFFFEF3C7), // Amber 100 / warm sunlight
                        Color(0xFFA7F3D0)  // Emerald 200 / mint
                    )
                )
            ),
        contentAlignment = Alignment.Center
    ) {
        // Decorative background clouds (matching web preview CSS blur clouds)
        CloudElement(
            modifier = Modifier
                .align(Alignment.TopStart)
                .offset(x = 24.dp, y = 28.dp),
            width = 88.dp,
            height = 42.dp,
            baseAlpha = 0.70f
        )
        CloudElement(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .offset(x = (-28).dp, y = 52.dp),
            width = 104.dp,
            height = 46.dp,
            baseAlpha = 0.65f
        )
        CloudElement(
            modifier = Modifier
                .align(Alignment.CenterStart)
                .offset(x = 12.dp, y = (-120).dp),
            width = 72.dp,
            height = 36.dp,
            baseAlpha = 0.50f
        )

        // Main Vertical Content Layout
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // --- TOP BADGE ---
            Surface(
                shape = RoundedCornerShape(50.dp),
                color = Color.White.copy(alpha = 0.94f),
                border = BorderStroke(1.5.dp, Color(0xFFFDE68A)), // Amber-200
                shadowElevation = 2.dp,
                modifier = Modifier.padding(top = 6.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text("✨", fontSize = 14.sp)
                    Text(
                        text = "Ages 2–8 • Early Learning Adventure",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF92400E) // Amber-800
                    )
                }
            }

            // --- CENTER HERO & TITLE SECTION ---
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
            ) {
                // Mascot Banner Card with 3D badges
                Box(
                    modifier = Modifier
                        .width(300.dp)
                        .height(184.dp)
                        .scale(heroScale),
                    contentAlignment = Alignment.Center
                ) {
                    // White framed card with shadows
                    Surface(
                        modifier = Modifier
                            .fillMaxSize()
                            .border(4.dp, Color.White, RoundedCornerShape(26.dp)),
                        shape = RoundedCornerShape(26.dp),
                        shadowElevation = 14.dp,
                        color = Color(0xFF38BDF8)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.kids_hero_mascot_banner),
                            contentDescription = "Kids Coloring & Learning Games Characters",
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.Crop
                        )
                    }

                    // Floating 3D Star badge (Top-Right)
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .offset(x = 10.dp, y = (-10 + starOffset).dp)
                            .size(42.dp)
                            .background(Color(0xFFFBBF24), CircleShape)
                            .border(2.5.dp, Color.White, CircleShape)
                            .shadow(6.dp, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("⭐", fontSize = 20.sp)
                    }

                    // Floating 3D Palette badge (Bottom-Left)
                    Box(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .offset(x = (-8).dp, y = 8.dp)
                            .size(38.dp)
                            .background(Color(0xFFFB7185), CircleShape)
                            .border(2.5.dp, Color.White, CircleShape)
                            .shadow(5.dp, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🎨", fontSize = 18.sp)
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                // App Title Lockup
                Text(
                    text = "Kids Coloring",
                    fontSize = 38.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF1E1B4B), // Rich indigo-950
                    textAlign = TextAlign.Center,
                    lineHeight = 40.sp,
                    letterSpacing = (-0.5).sp
                )
                Text(
                    text = "& Learning Games",
                    fontSize = 30.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFFF43F5E), // Vibrant rose-500
                    textAlign = TextAlign.Center,
                    lineHeight = 34.sp,
                    letterSpacing = (-0.5).sp
                )

                // Subtitle: Play • Learn • Grow
                Row(
                    modifier = Modifier.padding(top = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Play",
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF92400E),
                        fontSize = 15.sp
                    )
                    Text("•", fontWeight = FontWeight.Black, color = Color(0xFFB45309), fontSize = 14.sp)
                    Text(
                        text = "Learn",
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF92400E),
                        fontSize = 15.sp
                    )
                    Text("•", fontWeight = FontWeight.Black, color = Color(0xFFB45309), fontSize = 14.sp)
                    Text(
                        text = "Grow",
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF92400E),
                        fontSize = 15.sp
                    )
                }
            }

            // --- BOTTOM ACTIONS & SAFETY TRUST BADGES ---
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp)
            ) {
                // Tactile 3D START PLAYING Button
                TactileStartPlayingButton(
                    onClick = {
                        if (!hasStarted) {
                            hasStarted = true
                            soundManager.playFanfare()
                            onSplashFinished()
                        }
                    }
                )

                // Trust Markers Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    TrustBadgePill(
                        icon = Icons.Default.Shield,
                        label = "Kid-Safe & Ad-Free",
                        tintColor = Color(0xFF059669)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    TrustBadgePill(
                        icon = Icons.Default.WifiOff,
                        label = "Works Offline",
                        tintColor = Color(0xFF0284C7)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    TrustBadgePill(
                        icon = Icons.Default.Favorite,
                        label = "Ages 2–8",
                        tintColor = Color(0xFFF43F5E)
                    )
                }
            }
        }
    }
}

/**
 * Custom 3D Tactile Button replicating:
 * "cartoon-btn-3d w-full py-4 px-6 rounded-3xl bg-gradient-to-r from-emerald-400 via-green-500 to-emerald-500
 * shadow-[0_8px_0_#15803d,0_15px_20px_rgba(0,0,0,0.2)] active:translate-y-2 active:shadow-[0_2px_0_#15803d]"
 */
@Composable
private fun TactileStartPlayingButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()

    // Tactile 3D press physics
    val pressOffsetY = if (isPressed) 6.dp else 0.dp
    val shadowBevelHeight = if (isPressed) 2.dp else 8.dp

    Box(
        modifier = modifier
            .fillMaxWidth(0.92f)
            .height(72.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        // 3D bottom extrusion / shadow base (#15803d)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp)
                .background(Color(0xFF15803D), RoundedCornerShape(26.dp))
        )

        // Main button face with vertical translation on touch
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp)
                .offset(y = -shadowBevelHeight + pressOffsetY)
                .shadow(
                    elevation = if (isPressed) 2.dp else 8.dp,
                    shape = RoundedCornerShape(26.dp)
                )
                .background(
                    Brush.horizontalGradient(
                        colors = listOf(
                            Color(0xFF34D399), // Emerald 400
                            Color(0xFF10B981), // Green 500
                            Color(0xFF059669)  // Emerald 600
                        )
                    ),
                    RoundedCornerShape(26.dp)
                )
                .border(2.dp, Color(0xFF86EFAC), RoundedCornerShape(26.dp))
                .clickable(
                    interactionSource = interactionSource,
                    indication = null,
                    onClick = onClick
                ),
            contentAlignment = Alignment.Center
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
                modifier = Modifier.padding(horizontal = 16.dp)
            ) {
                // Circular play badge
                Surface(
                    shape = CircleShape,
                    color = Color.White,
                    shadowElevation = 3.dp,
                    modifier = Modifier.size(42.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Default.PlayArrow,
                            contentDescription = "Play Icon",
                            tint = Color(0xFF059669),
                            modifier = Modifier
                                .size(28.dp)
                                .offset(x = 1.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.width(14.dp))

                // Action Label
                Text(
                    text = "START PLAYING!",
                    fontSize = 21.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White,
                    letterSpacing = 1.sp
                )
            }
        }
    }
}

/**
 * Trust chip pill with icon and label
 */
@Composable
private fun TrustBadgePill(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    tintColor: Color
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = Color.White.copy(alpha = 0.88f),
        border = BorderStroke(1.dp, Color.White),
        shadowElevation = 1.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = tintColor,
                modifier = Modifier.size(13.dp)
            )
            Text(
                text = label,
                fontSize = 10.5.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF475569)
            )
        }
    }
}

/**
 * Soft pill cloud with gentle pulsing alpha
 */
@Composable
private fun CloudElement(
    modifier: Modifier,
    width: Dp,
    height: Dp,
    baseAlpha: Float
) {
    val infiniteTransition = rememberInfiniteTransition(label = "cloud_pulse")
    val alphaAnim by infiniteTransition.animateFloat(
        initialValue = baseAlpha * 0.85f,
        targetValue = baseAlpha * 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(2400, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "cloudAlpha"
    )

    Box(
        modifier = modifier
            .size(width, height)
            .background(Color.White.copy(alpha = alphaAnim.coerceIn(0.2f, 0.95f)), RoundedCornerShape(50.dp))
    )
}
