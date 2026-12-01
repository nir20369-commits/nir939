package com.kids.coloring.learning.data

data class StickerItemDef(
    val id: String,
    val name: String,
    val emoji: String,
    val category: String,
    val rarity: String, // "common", "rare", "epic", "legendary"
    val packId: String,
    val packName: String,
    val costStars: Int,
    val description: String
)

data class StickerPackDef(
    val id: String,
    val name: String,
    val emoji: String,
    val description: String,
    val priceStars: Int,
    val badgeColor: Long,
    val stickers: List<StickerItemDef>
)

object StickersCatalog {
    val STICKER_PACKS = listOf(
        StickerPackDef(
            id = "dino_kingdom",
            name = "Dino Kingdom",
            emoji = "🦖",
            description = "Roar! Collect friendly T-Rex and Jurassic pals!",
            priceStars = 25,
            badgeColor = 0xFF10B981,
            stickers = listOf(
                StickerItemDef("dino_trex", "Friendly T-Rex", "🦖", "dino", "epic", "dino_kingdom", "Dino Kingdom", 10, "King of the Valley!"),
                StickerItemDef("dino_stego", "Spiky Stego", "🦕", "dino", "common", "dino_kingdom", "Dino Kingdom", 5, "Loves leafy tops!"),
                StickerItemDef("dino_egg", "Dino Egg", "🥚", "dino", "common", "dino_kingdom", "Dino Kingdom", 5, "Hatching soon!"),
                StickerItemDef("dino_volcano", "Volcano", "🌋", "dino", "rare", "dino_kingdom", "Dino Kingdom", 8, "Bubble rumble!")
            )
        ),
        StickerPackDef(
            id = "cosmic_space",
            name = "Cosmic Galaxy",
            emoji = "🚀",
            description = "Blast off! Rockets and shining planets!",
            priceStars = 30,
            badgeColor = 0xFF7C3AED,
            stickers = listOf(
                StickerItemDef("space_rocket", "Super Rocket", "🚀", "space", "rare", "cosmic_space", "Cosmic Galaxy", 8, "Zooming to stars!"),
                StickerItemDef("space_alien", "Friendly Alien", "👾", "space", "epic", "cosmic_space", "Cosmic Galaxy", 10, "Beep boop waves!"),
                StickerItemDef("space_saturn", "Ringed Saturn", "🪐", "space", "common", "cosmic_space", "Cosmic Galaxy", 5, "Shiny cosmic rings!"),
                StickerItemDef("space_ufo", "UFO", "🛸", "space", "legendary", "cosmic_space", "Cosmic Galaxy", 15, "Glides smoothly!")
            )
        ),
        StickerPackDef(
            id = "magic_fairytale",
            name = "Magic Fairytale",
            emoji = "🦄",
            description = "Unicorns, magic wands, and crystal castles!",
            priceStars = 35,
            badgeColor = 0xFFEC4899,
            stickers = listOf(
                StickerItemDef("fairy_unicorn", "Sparkle Unicorn", "🦄", "magic", "legendary", "magic_fairytale", "Magic Fairytale", 15, "Rainbow mane!"),
                StickerItemDef("fairy_wand", "Magic Wand", "🪄", "magic", "common", "magic_fairytale", "Magic Fairytale", 5, "Three wishes!"),
                StickerItemDef("fairy_castle", "Crystal Castle", "🏰", "magic", "epic", "magic_fairytale", "Magic Fairytale", 10, "Home of kings!"),
                StickerItemDef("fairy_dragon", "Baby Dragon", "🐉", "magic", "rare", "magic_fairytale", "Magic Fairytale", 8, "Friendly dragon!")
            )
        ),
        StickerPackDef(
            id = "sweet_desserts",
            name = "Sweet Treats",
            emoji = "🧁",
            description = "Yum! Cupcakes, donuts, and candy!",
            priceStars = 25,
            badgeColor = 0xFFF43F5E,
            stickers = listOf(
                StickerItemDef("sweet_cupcake", "Berry Cupcake", "🧁", "food", "common", "sweet_desserts", "Sweet Treats", 5, "Pink frosting!"),
                StickerItemDef("sweet_icecream", "Sundae Cone", "🍦", "food", "common", "sweet_desserts", "Sweet Treats", 5, "Double scoop!"),
                StickerItemDef("sweet_donut", "Rainbow Donut", "🍩", "food", "rare", "sweet_desserts", "Sweet Treats", 8, "Crispy glazed!"),
                StickerItemDef("sweet_candy", "Lollipop", "🍭", "food", "common", "sweet_desserts", "Sweet Treats", 5, "Rainbow swirl!")
            )
        )
    )

    fun getAllStickers(): List<StickerItemDef> {
        return STICKER_PACKS.flatMap { it.stickers }
    }
}
