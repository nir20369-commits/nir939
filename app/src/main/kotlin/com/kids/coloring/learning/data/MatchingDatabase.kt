package com.kids.coloring.learning.data

import androidx.compose.ui.graphics.Color

data class MatchItem(
    val id: String,
    val leftText: String,
    val leftIcon: String,
    val rightText: String,
    val rightIcon: String,
    val speakLeft: String,
    val speakRight: String,
    val isShadowCategory: Boolean = false
)

data class MatchingCategory(
    val id: String,
    val title: String,
    val subtitle: String,
    val themeColor: Color,
    val pairs: List<MatchItem>
)

object MatchingDatabase {
    val CATEGORIES = listOf(
        MatchingCategory(
            id = "baby",
            title = "Animal to Baby",
            subtitle = "Match mommies to cute babies!",
            themeColor = Color(0xFF54C8F5),
            pairs = listOf(
                MatchItem("cow", "Cow Mommy", "🐮", "Baby Calf", "🐮", "Cow", "Calf"),
                MatchItem("dog", "Dog", "🐶", "Little Puppy", "🐕", "Dog", "Puppy"),
                MatchItem("cat", "Cat", "🐱", "Sweet Kitten", "🐈", "Cat", "Kitten"),
                MatchItem("kangaroo", "Kangaroo", "🦘", "Tiny Joey", "🦘", "Kangaroo", "Joey"),
                MatchItem("sheep", "Sheep", "🐑", "Fluffy Lamb", "🐑", "Sheep", "Lamb"),
                MatchItem("duck", "Mother Duck", "🦆", "Baby Duckling", "🐥", "Duck", "Duckling")
            )
        ),
        MatchingCategory(
            id = "home",
            title = "Animal to Home",
            subtitle = "Where does each animal live?",
            themeColor = Color(0xFFFFA000),
            pairs = listOf(
                MatchItem("cow_barn", "Farm Cow", "🐮", "Red Barn", "🏡", "Cow", "Barn"),
                MatchItem("bee", "Honeybee", "🐝", "Beehive", "🍯", "Bee", "Beehive"),
                MatchItem("bird", "Robin Bird", "🐦", "Cozy Tree Nest", "🪺", "Bird", "Nest"),
                MatchItem("dog_house", "Puppy Dog", "🐶", "Doghouse", "🏠", "Dog", "Doghouse"),
                MatchItem("bear", "Brown Bear", "🐻", "Mountain Cave", "⛰️", "Bear", "Cave"),
                MatchItem("fish", "Goldfish", "🐟", "Fish Bowl", "🫧", "Fish", "Bowl")
            )
        ),
        MatchingCategory(
            id = "upper_lower",
            title = "Letters Matching",
            subtitle = "Match Big A to Small a!",
            themeColor = Color(0xFFFF817A),
            pairs = listOf(
                MatchItem("A", "Capital A", "A", "Small a", "a", "Big A", "Little a"),
                MatchItem("B", "Capital B", "B", "Small b", "b", "Big B", "Little b"),
                MatchItem("G", "Capital G", "G", "Small g", "g", "Big G", "Little g"),
                MatchItem("R", "Capital R", "R", "Small r", "r", "Big R", "Little r"),
                MatchItem("M", "Capital M", "M", "Small m", "m", "Big M", "Little m"),
                MatchItem("Q", "Capital Q", "Q", "Small q", "q", "Big Q", "Little q")
            )
        ),
        MatchingCategory(
            id = "number_qty",
            title = "Numbers Matching",
            subtitle = "Count and match the number!",
            themeColor = Color(0xFFFFD65A),
            pairs = listOf(
                MatchItem("1", "Number 1", "1", "One Star", "⭐", "One", "One Star"),
                MatchItem("2", "Number 2", "2", "Two Hearts", "❤️❤️", "Two", "Two Hearts"),
                MatchItem("3", "Number 3", "3", "Three Apples", "🍎🍎🍎", "Three", "Three Apples"),
                MatchItem("4", "Number 4", "4", "Four Balloons", "🎈🎈🎈🎈", "Four", "Four Balloons"),
                MatchItem("5", "Number 5", "5", "Five Flowers", "🌸🌸🌸🌸🌸", "Five", "Five Flowers"),
                MatchItem("6", "Number 6", "6", "Six Fish", "🐟🐟🐟🐟🐟🐟", "Six", "Six Fish")
            )
        ),
        MatchingCategory(
            id = "fruit_name",
            title = "Fruits & Veggies",
            subtitle = "Is it a fruit or a veggie?",
            themeColor = Color(0xFF73DDB3),
            pairs = listOf(
                MatchItem("tomato", "Tomato", "🍅", "Fresh Veggie", "🥦", "Tomato", "Tomato is a vegetable"),
                MatchItem("apple", "Apple", "🍎", "Sweet Fruit", "🍎", "Apple", "Sweet Fruit"),
                MatchItem("carrot", "Carrot", "🥕", "Crunchy Veggie", "🥕", "Carrot", "Carrot is a Vegetable"),
                MatchItem("banana", "Banana", "🍌", "Sweet Fruit", "🍌", "Banana", "Banana is a Fruit"),
                MatchItem("broccoli", "Broccoli", "🥦", "Green Veggie", "🥦", "Broccoli", "Broccoli is a Vegetable"),
                MatchItem("watermelon", "Watermelon", "🍉", "Juicy Fruit", "🍉", "Watermelon", "Watermelon is a Fruit")
            )
        )
    )
}
