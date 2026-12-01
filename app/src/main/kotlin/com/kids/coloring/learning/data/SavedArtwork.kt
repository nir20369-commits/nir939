package com.kids.coloring.learning.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "saved_artworks")
data class SavedArtwork(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val title: String = "My Artwork",
    val category: String = "general",
    val templateId: String = "custom",
    val drawingDataUrl: String = "",
    val previewThumbnail: String = "",
    val isFavorite: Boolean = false,
    val timestamp: Long = System.currentTimeMillis()
) {
    val createdAt: Long get() = timestamp
}
