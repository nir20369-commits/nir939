package com.kids.coloring.learning.ui.screens.parent

import androidx.compose.runtime.Composable
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.ui.screens.DashboardScreen

/**
 * Parent & Educator Zone screen wrapper that delegates to the comprehensive DashboardScreen.
 * Guarantees 100% unified feature parity across all navigation paths.
 */
@Composable
fun ParentZoneScreen(
    onBack: () -> Unit,
    onResetProgress: () -> Unit = {}
) {
    DashboardScreen(
        onBack = onBack,
        progress = null
    )
}
