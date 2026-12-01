package com.kids.coloring.learning.data

data class ColoringPageDef(
    val id: String,
    val title: String,
    val category: String,
    val emoji: String,
    val difficulty: String,
    val description: String,
    val lineArtUrl: String
)

object ColoringPagesCatalog {
    val CATEGORIES = listOf(
        CategoryInfo("animals", "Cute Animals", "🦁", "from-amber-400 to-orange-500"),
        CategoryInfo("vehicles", "Speedy Vehicles", "🚀", "from-sky-400 to-blue-600"),
        CategoryInfo("ocean", "Ocean Wonders", "🐬", "from-cyan-400 to-teal-600"),
        CategoryInfo("fantasy", "Fairy Tales", "🦄", "from-purple-400 to-pink-500"),
        CategoryInfo("food", "Sweet Treats", "🍓", "from-rose-400 to-red-500"),
        CategoryInfo("space", "Space Cosmos", "🪐", "from-indigo-400 to-purple-700"),
        CategoryInfo("garden", "Garden & Flora", "🌻", "from-emerald-400 to-green-600"),
        CategoryInfo("birds", "Birds & Farm", "🐥", "from-yellow-400 to-amber-600")
    )

    data class CategoryInfo(val id: String, val name: String, val icon: String, val colorGradient: String)

    private val baseCharacters = listOf(
        // Animals
        Triple("friendly_elephant", "Baby Elephant", "animals"),
        Triple("brave_lion", "King Lion", "animals"),
        Triple("cute_panda", "Happy Panda", "animals"),
        Triple("bubbling_hippo", "Bubbling Hippo", "animals"),
        Triple("happy_zebra", "Happy Zebra", "animals"),
        Triple("playful_monkey", "Playful Monkey", "animals"),
        Triple("striped_tiger", "Striped Tiger", "animals"),
        Triple("tall_giraffe", "Tall Giraffe", "animals"),
        // Vehicles
        Triple("speedy_red_car", "Speedy Red Car", "vehicles"),
        Triple("school_bus", "School Bus", "vehicles"),
        Triple("fire_truck", "Fire Truck", "vehicles"),
        Triple("police_cruiser", "Police Cruiser", "vehicles"),
        Triple("express_train", "Express Train", "vehicles"),
        Triple("sky_airplane", "Sky Airplane", "vehicles"),
        Triple("cosmic_rocket", "Cosmic Rocket", "vehicles"),
        // Ocean
        Triple("jumping_dolphin", "Leaping Dolphin", "ocean"),
        Triple("giant_whale", "Giant Whale", "ocean"),
        Triple("clown_fish", "Clown Fish", "ocean"),
        Triple("sea_turtle", "Sea Turtle", "ocean"),
        Triple("smart_octopus", "Smart Octopus", "ocean"),
        Triple("glitter_starfish", "Glitter Starfish", "ocean"),
        Triple("little_seahorse", "Little Seahorse", "ocean"),
        // Fantasy
        Triple("royal_castle", "Fairy Tale Castle", "fantasy"),
        Triple("magical_unicorn", "Magical Unicorn", "fantasy"),
        Triple("friendly_dragon", "Friendly Dragon", "fantasy"),
        Triple("golden_phoenix", "Golden Phoenix", "fantasy"),
        Triple("sparkle_fairy", "Sparkle Fairy", "fantasy"),
        Triple("cute_mermaid", "Cute Mermaid", "fantasy"),
        // Food
        Triple("birthday_cake", "Birthday Cake", "food"),
        Triple("sweet_cupcake", "Sweet Cupcake", "food"),
        Triple("rainbow_donut", "Rainbow Donut", "food"),
        Triple("ice_cream_cone", "Ice Cream Cone", "food"),
        Triple("pizza_slice", "Pizza Slice", "food"),
        Triple("burger_and_fries", "Burger & Fries", "food"),
        // Space
        Triple("space_rocket", "Space Rocket", "space"),
        Triple("cosmic_astronaut", "Cosmic Astronaut", "space"),
        Triple("friendly_alien", "Friendly Alien", "space"),
        Triple("saturn_rings", "Saturn Rings", "space"),
        Triple("solar_system", "Solar System", "space"),
        // Garden
        Triple("sunflower_smile", "Sunny Sunflower", "garden"),
        Triple("rose_and_butterfly", "Rose & Butterfly", "garden"),
        Triple("garden_caterpillar", "Garden Caterpillar", "garden"),
        Triple("mushroom_cottage", "Mushroom Cottage", "garden"),
        // Birds
        Triple("colorful_parrot", "Colorful Parrot", "birds"),
        Triple("wise_night_owl", "Wise Night Owl", "birds"),
        Triple("pink_flamingo", "Pink Flamingo", "birds"),
        Triple("royal_peacock", "Royal Peacock", "birds"),
        Triple("farm_rooster", "Farm Rooster", "birds")
    )

    private val variations = listOf(
        "in the Garden", "at Sunshine Meadow", "on a Rainbow Adventure", "under the Starry Sky",
        "at the Carnival", "with Balloons", "with Sweet Treats", "at Playtime",
        "at the Beach", "on Holiday", "having Fun", "in Wonderland",
        "Explorer Edition", "in the Jungle", "Summer Special", "Magic Edition",
        "at Sunset", "Party Edition", "Grand Master", "Dreamland",
        "Championship", "Superstar", "Tiny Tots Edition", "Joyful Day",
        "Storybook Time", "Golden Trophy", "Sparkle Stars"
    )

    fun getAllPages(): List<ColoringPageDef> {
        val pages = mutableListOf<ColoringPageDef>()
        var globalIdCounter = 1

        val categoryCounts = mapOf(
            "animals" to 42, "vehicles" to 36, "ocean" to 36, "fantasy" to 36,
            "food" to 32, "space" to 32, "nature" to 32, "birds" to 19
        )

        CATEGORIES.forEach { cat ->
            val targetCount = categoryCounts[cat.id] ?: 20
            var addedForCat = 0
            val pool = baseCharacters.filter { it.third == cat.id }.ifEmpty { baseCharacters }

            while (addedForCat < targetCount) {
                val base = pool[addedForCat % pool.size]
                val variant = variations[(addedForCat / pool.size) % variations.size]
                val title = if (addedForCat == 0) base.second else "${base.second} $variant"
                val diff = when (addedForCat % 3) {
                    0 -> "easy"
                    1 -> "medium"
                    else -> "hard"
                }
                
                pages.add(
                    ColoringPageDef(
                        id = "page_${cat.id}_${globalIdCounter++}",
                        title = title,
                        category = cat.id,
                        emoji = getEmojiForBase(base.first),
                        difficulty = diff,
                        description = "Wonderful coloring page for kids!",
                        lineArtUrl = "coloring/${cat.id}/${base.first}_lineart.svg"
                    )
                )
                addedForCat++
            }
        }
        return pages
    }

    private fun getEmojiForBase(id: String): String = when {
        id.contains("elephant") -> "🐘"
        id.contains("lion") -> "🦁"
        id.contains("panda") -> "🐼"
        id.contains("hippo") -> "🦛"
        id.contains("zebra") -> "🦓"
        id.contains("monkey") -> "🐒"
        id.contains("tiger") -> "🐅"
        id.contains("giraffe") -> "🦒"
        id.contains("car") -> "🚗"
        id.contains("bus") -> "🚌"
        id.contains("truck") -> "🚒"
        id.contains("police") -> "🚓"
        id.contains("train") -> "🚂"
        id.contains("airplane") -> "✈️"
        id.contains("rocket") -> "🚀"
        id.contains("dolphin") -> "🐬"
        id.contains("whale") -> "🐋"
        id.contains("fish") -> "🐠"
        id.contains("turtle") -> "🐢"
        id.contains("octopus") -> "🐙"
        id.contains("starfish") -> "⭐"
        id.contains("seahorse") -> "🧜"
        id.contains("castle") -> "🏰"
        id.contains("unicorn") -> "🦄"
        id.contains("dragon") -> "🐉"
        id.contains("phoenix") -> "🔥"
        id.contains("fairy") -> "✨"
        id.contains("mermaid") -> "🧜‍♀️"
        id.contains("cake") -> "🎂"
        id.contains("cupcake") -> "🧁"
        id.contains("donut") -> "🍩"
        id.contains("cone") -> "🍦"
        id.contains("pizza") -> "🍕"
        id.contains("burger") -> "🍔"
        id.contains("astronaut") -> "👨‍🚀"
        id.contains("alien") -> "👽"
        id.contains("saturn") -> "🪐"
        id.contains("system") -> "☀️"
        id.contains("sunflower") -> "🌻"
        id.contains("rose") -> "🌹"
        id.contains("caterpillar") -> "🐛"
        id.contains("mushroom") -> "🍄"
        id.contains("parrot") -> "🦜"
        id.contains("owl") -> "🦉"
        id.contains("flamingo") -> "🦩"
        id.contains("peacock") -> "🦚"
        id.contains("rooster") -> "🐓"
        else -> "🎨"
    }
}
