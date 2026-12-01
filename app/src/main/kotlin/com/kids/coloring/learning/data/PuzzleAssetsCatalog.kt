package com.kids.coloring.learning.data

import androidx.compose.ui.graphics.Color

data class PuzzleDef(
    val id: String,
    val name: String,
    val category: String,
    val difficulty: String,
    val pieceCount: Int,
    val themeColor: Color,
    val description: String
)

object PuzzleAssetsCatalog {
    val CATEGORIES = listOf(
        "Cute Animals",
        "Speedy Vehicles",
        "Dinosaurs",
        "Ocean Wonders",
        "Space & Planets",
        "Fairy Tales",
        "Nature & Seasons"
    )

    val PUZZLES = listOf(
        PuzzleDef(
            id = "puzzle_lion_king",
            name = "Lion King",
            category = "Cute Animals",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFFF59E0B),
            description = "A happy lion cub resting under the sun."
        ),
        PuzzleDef(
            id = "puzzle_happy_panda",
            name = "Happy Panda",
            category = "Cute Animals",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFF10B981),
            description = "A cheerful panda munching bamboo."
        ),
        PuzzleDef(
            id = "puzzle_fire_engine",
            name = "Fire Truck",
            category = "Speedy Vehicles",
            difficulty = "medium",
            pieceCount = 16,
            themeColor = Color(0xFFEF4444),
            description = "A bright red shiny fire engine."
        ),
        PuzzleDef(
            id = "puzzle_speedy_train",
            name = "Express Train",
            category = "Speedy Vehicles",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFF0284C7),
            description = "A friendly steam train on green hills."
        ),
        PuzzleDef(
            id = "puzzle_bronto_valley",
            name = "Brontosaurus",
            category = "Dinosaurs",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFF10B981),
            description = "A tall friendly long-neck dinosaur."
        ),
        PuzzleDef(
            id = "puzzle_dolphin_cove",
            name = "Dolphin Cove",
            category = "Ocean Wonders",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFF0284C7),
            description = "A sparkling dolphin leaping above waves."
        ),
        PuzzleDef(
            id = "puzzle_cosmic_rocket",
            name = "Cosmic Rocket",
            category = "Space & Planets",
            difficulty = "easy",
            pieceCount = 9,
            themeColor = Color(0xFF7C3AED),
            description = "A speedy spacecraft in the stars."
        )
    )
}
