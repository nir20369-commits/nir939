package com.kids.coloring.learning.data

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject

data class CustomStickerSpec(
    val id: String,
    val name: String,
    val baseEmoji: String,
    val accessoryEmoji: String,
    val accessoryPlacement: String = "top", // "top", "center", "none"
    val charmEmoji: String = "✨",
    val shapeId: String = "circle", // "circle", "rounded", "badge"
    val bgHex: String = "#FEF3C7",
    val createdAt: Long = System.currentTimeMillis()
)

object CustomStickerStorage {
    private const val PREFS_NAME = "kids_custom_stickers_v1"
    private const val KEY_LIST = "custom_stickers_json"

    fun getAll(context: Context): List<CustomStickerSpec> {
        val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_LIST, null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        CustomStickerSpec(
                            id = obj.optString("id", "custom_$i"),
                            name = obj.optString("name", "My Sticker"),
                            baseEmoji = obj.optString("baseEmoji", "🐱"),
                            accessoryEmoji = obj.optString("accessoryEmoji", "👑"),
                            accessoryPlacement = obj.optString("accessoryPlacement", "top"),
                            charmEmoji = obj.optString("charmEmoji", "✨"),
                            shapeId = obj.optString("shapeId", "circle"),
                            bgHex = obj.optString("bgHex", "#FEF3C7"),
                            createdAt = obj.optLong("createdAt", System.currentTimeMillis())
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun save(context: Context, spec: CustomStickerSpec): List<CustomStickerSpec> {
        val current = getAll(context).filterNot { it.id == spec.id }
        val updated = listOf(spec) + current
        persist(context, updated)
        return updated
    }

    fun delete(context: Context, id: String): List<CustomStickerSpec> {
        val updated = getAll(context).filterNot { it.id == id }
        persist(context, updated)
        return updated
    }

    private fun persist(context: Context, list: List<CustomStickerSpec>) {
        val arr = JSONArray()
        list.forEach { s ->
            arr.put(
                JSONObject().apply {
                    put("id", s.id)
                    put("name", s.name)
                    put("baseEmoji", s.baseEmoji)
                    put("accessoryEmoji", s.accessoryEmoji)
                    put("accessoryPlacement", s.accessoryPlacement)
                    put("charmEmoji", s.charmEmoji)
                    put("shapeId", s.shapeId)
                    put("bgHex", s.bgHex)
                    put("createdAt", s.createdAt)
                }
            )
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_LIST, arr.toString())
            .apply()
    }

    fun parseBgColor(hex: String): Color {
        return try {
            Color(android.graphics.Color.parseColor(hex))
        } catch (_: Exception) {
            Color(0xFFFEF3C7)
        }
    }
}

@Composable
fun CustomStickerBadgeView(
    spec: CustomStickerSpec,
    size: Dp = 64.dp,
    modifier: Modifier = Modifier
) {
    val bgColor = CustomStickerStorage.parseBgColor(spec.bgHex)
    val shape = when (spec.shapeId) {
        "rounded" -> RoundedCornerShape(size * 0.28f)
        "badge" -> RoundedCornerShape(topStart = size * 0.42f, topEnd = size * 0.42f, bottomStart = size * 0.2f, bottomEnd = size * 0.2f)
        else -> CircleShape
    }

    Box(
        modifier = modifier
            .size(size)
            .shadow(4.dp, shape)
            .clip(shape)
            .background(
                Brush.radialGradient(
                    colors = listOf(Color.White, bgColor)
                )
            )
            .border(2.5.dp, Color.White, shape),
        contentAlignment = Alignment.Center
    ) {
        // Base character emoji
        Text(
            text = spec.baseEmoji,
            fontSize = (size.value * 0.50f).sp
        )

        // Cartoon accessory overlay
        if (spec.accessoryPlacement != "none" && spec.accessoryEmoji.isNotBlank()) {
            val yOffset = if (spec.accessoryPlacement == "top") -(size * 0.25f) else (size * 0.04f)
            Text(
                text = spec.accessoryEmoji,
                fontSize = (size.value * 0.28f).sp,
                modifier = Modifier.offset(y = yOffset)
            )
        }

        // Corner charm
        if (spec.charmEmoji.isNotBlank()) {
            Text(
                text = spec.charmEmoji,
                fontSize = (size.value * 0.22f).sp,
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .offset(x = -(size * 0.06f), y = -(size * 0.05f))
            )
        }
    }
}
