package com.kids.coloring.learning.data

data class MemoryCardDef(
    val pairId: String,
    val name: String,
    val icon: String,
    val themeColor: String
)

data class MemoryThemeDef(
    val id: String,
    val title: String,
    val cards: List<MemoryCardDef>
)

object MemoryThemesCatalog {
    val THEMES = listOf(
        MemoryThemeDef(
            id = "animals",
            title = "Cute Animals",
            cards = listOf(
                MemoryCardDef("lion", "Lion", "🦁", "from-amber-400 to-orange-500"),
                MemoryCardDef("panda", "Panda", "🐼", "from-slate-600 to-slate-900"),
                MemoryCardDef("elephant", "Elephant", "🐘", "from-sky-400 to-blue-600"),
                MemoryCardDef("puppy", "Puppy", "🐶", "from-yellow-400 to-amber-600"),
                MemoryCardDef("bunny", "Bunny", "🐰", "from-pink-400 to-rose-500"),
                MemoryCardDef("monkey", "Monkey", "🐵", "from-emerald-400 to-green-600"),
                MemoryCardDef("giraffe", "Giraffe", "🦒", "from-amber-400 to-yellow-600"),
                MemoryCardDef("tiger", "Tiger", "🐯", "from-orange-500 to-red-600")
            )
        ),
        MemoryThemeDef(
            id = "fruits",
            title = "Fruits & Veggies",
            cards = listOf(
                MemoryCardDef("apple", "Apple", "🍎", "from-rose-400 to-red-600"),
                MemoryCardDef("banana", "Banana", "🍌", "from-yellow-300 to-amber-500"),
                MemoryCardDef("carrot", "Carrot", "🥕", "from-orange-400 to-amber-600"),
                MemoryCardDef("grapes", "Grapes", "🍇", "from-purple-400 to-indigo-600"),
                MemoryCardDef("strawberry", "Strawberry", "🍓", "from-pink-500 to-rose-600"),
                MemoryCardDef("broccoli", "Broccoli", "🥦", "from-emerald-400 to-green-600"),
                MemoryCardDef("watermelon", "Watermelon", "🍉", "from-green-500 to-rose-500"),
                MemoryCardDef("pineapple", "Pineapple", "🍍", "from-amber-400 to-orange-500")
            )
        ),
        MemoryThemeDef(
            id = "vehicles",
            title = "Speedy Vehicles",
            cards = listOf(
                MemoryCardDef("racecar", "Racecar", "🏎️", "from-red-500 to-rose-700"),
                MemoryCardDef("rocket", "Rocket", "🚀", "from-sky-400 to-indigo-600"),
                MemoryCardDef("train", "Train", "🚂", "from-blue-500 to-indigo-700"),
                MemoryCardDef("bus", "Bus", "🚌", "from-amber-400 to-yellow-600"),
                MemoryCardDef("airplane", "Airplane", "✈️", "from-cyan-400 to-blue-600"),
                MemoryCardDef("helicopter", "Helicopter", "🚁", "from-emerald-400 to-teal-600"),
                MemoryCardDef("sailboat", "Sailboat", "⛵", "from-blue-400 to-cyan-600"),
                MemoryCardDef("firetruck", "Firetruck", "🚒", "from-rose-500 to-red-700")
            )
        ),
        MemoryThemeDef(
            id = "sea",
            title = "Sea Creatures",
            cards = listOf(
                MemoryCardDef("dolphin", "Dolphin", "🐬", "from-cyan-400 to-blue-600"),
                MemoryCardDef("whale", "Blue Whale", "🐳", "from-blue-400 to-indigo-600"),
                MemoryCardDef("octopus", "Octopus", "🐙", "from-purple-400 to-pink-600"),
                MemoryCardDef("turtle", "Sea Turtle", "🐢", "from-emerald-400 to-teal-600"),
                MemoryCardDef("tropical_fish", "Tropical Fish", "🐠", "from-yellow-400 to-orange-500"),
                MemoryCardDef("starfish", "Starfish", "⭐", "from-rose-400 to-red-500"),
                MemoryCardDef("crab", "Crab", "🦀", "from-orange-400 to-rose-600"),
                MemoryCardDef("shark", "Friendly Shark", "🦈", "from-slate-400 to-blue-700")
            )
        ),
        MemoryThemeDef(
            id = "shapes",
            title = "Shapes & Colors",
            cards = listOf(
                MemoryCardDef("circle", "Circle", "🔴", "from-rose-400 to-red-600"),
                MemoryCardDef("square", "Square", "🟦", "from-blue-400 to-indigo-600"),
                MemoryCardDef("triangle", "Triangle", "🔺", "from-orange-400 to-amber-600"),
                MemoryCardDef("star", "Star", "⭐", "from-yellow-300 to-amber-500"),
                MemoryCardDef("heart", "Heart", "💖", "from-pink-400 to-rose-500"),
                MemoryCardDef("diamond", "Diamond", "💎", "from-cyan-400 to-teal-600"),
                MemoryCardDef("crescent", "Crescent", "🌙", "from-indigo-400 to-purple-600"),
                MemoryCardDef("cube", "Cube", "🧊", "from-sky-300 to-blue-500")
            )
        )
    )
}
