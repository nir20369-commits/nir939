package com.kids.coloring.learning.ui.screens

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * WelcomeScreen delegates directly to the pixel-perfect SplashScreen
 * to maintain 100% visual parity with the Google AI Studio Web Preview.
 */
@Composable
fun WelcomeScreen(
    onStart: () -> Unit,
    onParentLogin: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    SplashScreen(
        onSplashFinished = onStart,
        modifier = modifier
    )
}
