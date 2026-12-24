package com.kids.coloring.learning.ui.navigation

/**
 * ScreenType definition mirroring the master Web Prototype `ScreenType` in `src/types.ts`.
 */
enum class ScreenType(val route: String) {
    SPLASH("splash"),
    HOME("home"),
    COLORING("coloring"),
    ABC("abc"),
    NUMBERS("numbers"),
    SHAPES("shapes"),
    JIGSAW("jigsaw"),
    MATCHING("matching"),
    MEMORY("memory"),
    MINIGAMES("minigames"),
    MY_ARTWORK("my_artwork"),
    REWARDS("rewards"),
    DAILY_REWARDS("daily_rewards"),
    STICKER_ALBUM("sticker_album"),
    STICKER_STORE("sticker_store"),
    PARENT_DASHBOARD("parent_dashboard"),
    MUSIC_PIANO("music_piano"),
    SPACE_DINO("space_dino"),
    SOUNDBOARD("soundboard"),
    QUIZ_MODE("quiz_mode"),
    WORD_BUILDER("word_builder"),
    PATTERN_TRAIN("pattern_train"),
    CLOCK_GAME("clock_game"),
    SCIENCE_LAB("science_lab"),
    STICKER_DESIGNER("sticker_designer"),
    BALLOON_COUNTING("balloon_counting"),
    TROPHY_ROOM("trophy_room"),
    PROGRESS("progress"),
    SETTINGS("settings");

    companion object {
        fun fromRoute(route: String?): ScreenType =
            entries.firstOrNull { it.route == route } ?: HOME
    }
}
