package com.kids.coloring.learning.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager

data class NavItem(
    val route: String,
    val title: String,
    val icon: ImageVector,
    val activeColor: Color
)

@Composable
fun BottomNavBar(
    currentRoute: String,
    onNavigate: (String) -> Unit,
    strings: AppStrings = LocalizationManager.getStrings("en")
) {
    val items = listOf(
        NavItem("home", strings.home, Icons.Default.Home, Color(0xFF10B981)),
        NavItem("parent_dashboard", strings.progressNav, Icons.Default.BarChart, Color(0xFF3B82F6)),
        NavItem("rewards", strings.rewardsNav, Icons.Default.Star, Color(0xFFF59E0B)),
        NavItem("settings", strings.settingNav, Icons.Default.Settings, Color(0xFF8B5CF6))
    )

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
        shape = RoundedCornerShape(30.dp),
        color = Color.White.copy(alpha = 0.96f),
        shadowElevation = 8.dp,
        border = BorderStroke(2.dp, Color(0xFFFEF3C7))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(66.dp)
                .padding(horizontal = 8.dp),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically
        ) {
            items.forEach { item ->
                val isSelected = currentRoute == item.route
                val tint = if (isSelected) item.activeColor else Color(0xFF94A3B8)
                val bg = if (isSelected) item.activeColor.copy(alpha = 0.12f) else Color.Transparent

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(20.dp))
                        .background(bg)
                        .clickable { onNavigate(item.route) }
                        .padding(vertical = 7.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = item.icon,
                        contentDescription = item.title,
                        tint = tint,
                        modifier = Modifier.size(22.dp)
                    )
                    Text(
                        text = item.title,
                        color = if (isSelected) item.activeColor else Color(0xFF475569),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}
