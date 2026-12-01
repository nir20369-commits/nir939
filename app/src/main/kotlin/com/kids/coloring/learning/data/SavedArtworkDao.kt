package com.kids.coloring.learning.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface SavedArtworkDao {

    @Query("SELECT * FROM saved_artworks ORDER BY timestamp DESC")
    fun getAllArtworks(): Flow<List<SavedArtwork>>

    @Query("SELECT * FROM saved_artworks ORDER BY timestamp DESC")
    suspend fun getAllArtworksList(): List<SavedArtwork>

    @Query("SELECT * FROM saved_artworks WHERE id = :id LIMIT 1")
    suspend fun getArtworkById(id: Long): SavedArtwork?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertArtwork(artwork: SavedArtwork): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveArtwork(artwork: SavedArtwork): Long

    @Update
    suspend fun updateArtwork(artwork: SavedArtwork)

    @Query("UPDATE saved_artworks SET isFavorite = :isFav WHERE id = :id")
    suspend fun setFavorite(id: Long, isFav: Boolean)

    @Delete
    suspend fun deleteArtwork(artwork: SavedArtwork)

    @Query("DELETE FROM saved_artworks WHERE id = :id")
    suspend fun deleteArtworkById(id: Long)

    @Query("DELETE FROM saved_artworks WHERE id = :id")
    suspend fun deleteById(id: Long)

    @Query("DELETE FROM saved_artworks")
    suspend fun clearAllArtworks()
}
