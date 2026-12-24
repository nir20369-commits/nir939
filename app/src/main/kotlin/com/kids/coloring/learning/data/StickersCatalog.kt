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
            id = "ocean_adventure",
            name = "Ocean Adventure",
            emoji = "🐬",
            description = "Splash! Playful dolphins, sea turtles, and pearl shells!",
            priceStars = 30,
            badgeColor = 0xFF06B6D4,
            stickers = listOf(
                StickerItemDef("ocean_dolphin", "Happy Dolphin", "🐬", "ocean", "epic", "ocean_adventure", "Ocean Adventure", 10, "Leaps above ocean waves!"),
                StickerItemDef("ocean_turtle", "Sea Turtle", "🐢", "ocean", "rare", "ocean_adventure", "Ocean Adventure", 8, "Swims near coral reefs!"),
                StickerItemDef("ocean_octopus", "8-Leg Octopus", "🐙", "ocean", "common", "ocean_adventure", "Ocean Adventure", 5, "Waves eight friendly arms!"),
                StickerItemDef("ocean_shell", "Pearl Shell", "🐚", "ocean", "common", "ocean_adventure", "Ocean Adventure", 5, "Shiny hidden pearl!")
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
        ),
        StickerPackDef(
            id = "royal_kingdom",
            name = "Royal Kingdom",
            emoji = "👑",
            description = "Fit for Royalty! Golden crowns, shields, and trophies!",
            priceStars = 40,
            badgeColor = 0xFFF59E0B,
            stickers = listOf(
                StickerItemDef("royal_crown", "Diamond Crown", "👑", "royal", "legendary", "royal_kingdom", "Royal Kingdom", 15, "Sparkling champion crown!"),
                StickerItemDef("royal_trophy", "Grand Trophy", "🏆", "royal", "epic", "royal_kingdom", "Royal Kingdom", 12, "Golden learning award cup!"),
                StickerItemDef("royal_shield", "Golden Shield", "🛡️", "royal", "rare", "royal_kingdom", "Royal Kingdom", 8, "Protects with courage!"),
                StickerItemDef("royal_medal", "Gold Star Medal", "🥇", "royal", "common", "royal_kingdom", "Royal Kingdom", 5, "First place medal!")
            )
        ),
        StickerPackDef(
            id = "animal_safari",
            name = "Animal Safari",
            emoji = "🦁",
            description = "Wild safari friends! Friendly lions, elephants, pandas, and foxes!",
            priceStars = 25,
            badgeColor = 0xFFF97316,
            stickers = listOf(
                StickerItemDef("animal_lion", "King Lion", "🦁", "animals", "epic", "animal_safari", "Animal Safari", 10, "Brave king of the savanna!"),
                StickerItemDef("animal_elephant", "Baby Elephant", "🐘", "animals", "common", "animal_safari", "Animal Safari", 5, "Sprays happy water splashes!"),
                StickerItemDef("animal_panda", "Bamboo Panda", "🐼", "animals", "rare", "animal_safari", "Animal Safari", 8, "Loves sweet bamboo!"),
                StickerItemDef("animal_fox", "Clever Fox", "🦊", "animals", "common", "animal_safari", "Animal Safari", 5, "Quick forest pal!")
            )
        )
    )

    fun getAllStickers(): List<StickerItemDef> {
        return STICKER_PACKS.flatMap { it.stickers }
    }

    val THEME_CATEGORIES: List<Pair<String, String>> = listOf(
        "all" to "🌟 All",
        "custom" to "🪄 My Custom",
        "animals" to "🦁 Animals",
        "space" to "🚀 Space",
        "dino" to "🦖 Dinosaurs",
        "magic" to "🧚 Magic Fairy Tales",
        "food" to "🧁 Food",
        "ocean" to "🐬 Ocean",
        "royal" to "👑 Royal"
    )
}
