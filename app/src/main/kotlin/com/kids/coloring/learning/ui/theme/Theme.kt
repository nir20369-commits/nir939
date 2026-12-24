package com.kids.coloring.learning.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * KIDS STUDIO – ULTRA HD CARTOON PRO MAX
 * Centralized Design Token System
 */
object KidsStudioColors {
    val Primary = Color(0xFF4C91E8)
    val Secondary = Color(0xFF9274E8)
    val Sky = Color(0xFFDCEEFF)
    val Lavender = Color(0xFFEFE9FF)
    val Mint = Color(0xFFE3F6E8)
    val Peach = Color(0xFFFCE8DE)
    val Yellow = Color(0xFFFFE5A5)
    val Background = Color(0xFFF5F8FF)
    val Surface = Color(0xFFFFFFFF)
    val PrimaryText = Color(0xFF263650)
    val SecondaryText = Color(0xFF77859A)
    val BorderSoft = Color(0xFFDCE6F7)
    val StarGold = Color(0xFFF59E0B)
    val StarGoldDark = Color(0xFFD49718)
}

object KidsStudioSpacing {
    val ScreenPadding = 16.dp
    val SectionSpacing = 24.dp
    val CardPadding = 16.dp
    val GridSpacing = 12.dp
    val MinTouchTarget = 48.dp
}

val KidsStudioShapes = Shapes(
    extraSmall = RoundedCornerShape(12.dp), // Small radius
    small = RoundedCornerShape(16.dp),      // Buttons radius
    medium = RoundedCornerShape(22.dp),     // Cards radius
    large = RoundedCornerShape(28.dp),      // Large Panels radius
    extraLarge = RoundedCornerShape(100.dp) // Pills radius
)

val KidsStudioTypography = Typography(
    displaySmall = TextStyle( // Display ExtraBold
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        color = KidsStudioColors.PrimaryText
    ),
    headlineSmall = TextStyle( // Heading Bold
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        color = KidsStudioColors.PrimaryText
    ),
    titleMedium = TextStyle( // Subheading SemiBold
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        color = KidsStudioColors.PrimaryText
    ),
    bodyMedium = TextStyle( // Body Regular
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 21.sp,
        color = KidsStudioColors.SecondaryText
    ),
    labelLarge = TextStyle( // Button Bold
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 18.sp,
        color = KidsStudioColors.PrimaryText
    ),
    labelSmall = TextStyle( // Small Label Medium
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        color = KidsStudioColors.SecondaryText
    )
)

private val KidsLightColorScheme = lightColorScheme(
    primary = KidsStudioColors.Primary,
    onPrimary = Color.White,
    primaryContainer = KidsStudioColors.Sky,
    onPrimaryContainer = KidsStudioColors.PrimaryText,
    secondary = KidsStudioColors.Secondary,
    onSecondary = Color.White,
    secondaryContainer = KidsStudioColors.Lavender,
    onSecondaryContainer = KidsStudioColors.PrimaryText,
    tertiary = Color(0xFF2E9D62),
    onTertiary = Color.White,
    tertiaryContainer = KidsStudioColors.Mint,
    onTertiaryContainer = KidsStudioColors.PrimaryText,
    background = KidsStudioColors.Background,
    onBackground = KidsStudioColors.PrimaryText,
    surface = KidsStudioColors.Surface,
    onSurface = KidsStudioColors.PrimaryText,
    surfaceVariant = KidsStudioColors.Sky,
    onSurfaceVariant = KidsStudioColors.SecondaryText,
    outline = KidsStudioColors.BorderSoft
)

@Composable
fun KidsTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = KidsLightColorScheme,
        typography = KidsStudioTypography,
        shapes = KidsStudioShapes,
        content = content
    )
}
