package com.kids.coloring.learning.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.ui.components.AppHeader
import com.kids.coloring.learning.ui.components.BottomNavBar
import com.kids.coloring.learning.ui.components.ParentalGateDialog
import com.kids.coloring.learning.ui.screens.*
import com.kids.coloring.learning.viewmodel.*

@Composable
fun AppNavigation(
    navController: NavHostController,
    mainViewModel: MainViewModel = viewModel(),
    startDestination: String = ScreenType.SPLASH.route
) {
    val progress by mainViewModel.userProgress.collectAsState()
    val isMuted by mainViewModel.isMuted.collectAsState()
    val loginDates by mainViewModel.loginCalendarDates.collectAsState()
    val claimedDates by mainViewModel.claimedCalendarDates.collectAsState()
    val claimedMilestones by mainViewModel.claimedStreakMilestones.collectAsState()
    val strings = remember(progress.languageCode) {
        LocalizationManager.getStrings(progress.languageCode)
    }

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: ScreenType.SPLASH.route

    var showGlobalParentGate by remember { mutableStateOf(false) }
    var pendingParentRoute by remember { mutableStateOf(ScreenType.PARENT_DASHBOARD.route) }
    var activeColoringPageId by remember { mutableStateOf<String?>(null) }

    val showTopHeader = currentRoute != ScreenType.SPLASH.route

    val showBottomNav = currentRoute == ScreenType.HOME.route

    val localizedTitle: String? = when (currentRoute) {
        ScreenType.HOME.route -> null
        ScreenType.COLORING.route -> strings.coloring
        ScreenType.ABC.route -> strings.abcLearning
        ScreenType.NUMBERS.route -> strings.numbers
        ScreenType.SHAPES.route -> strings.shapes
        ScreenType.JIGSAW.route -> strings.puzzles
        ScreenType.MATCHING.route -> strings.matching
        ScreenType.MEMORY.route -> strings.memory
        ScreenType.MINIGAMES.route -> strings.miniGames
        ScreenType.MY_ARTWORK.route -> strings.myArtwork
        ScreenType.MUSIC_PIANO.route -> strings.musicPiano
        ScreenType.SPACE_DINO.route -> strings.spaceDino
        ScreenType.SOUNDBOARD.route -> strings.soundboard
        ScreenType.QUIZ_MODE.route -> strings.quizMode
        ScreenType.WORD_BUILDER.route -> strings.wordBuilder
        ScreenType.PATTERN_TRAIN.route -> strings.patternTrain
        ScreenType.CLOCK_GAME.route -> strings.clockGame
        ScreenType.SCIENCE_LAB.route -> strings.scienceLab
        ScreenType.REWARDS.route -> strings.rewards
        ScreenType.DAILY_REWARDS.route -> strings.dailyRewards
        ScreenType.STICKER_ALBUM.route -> strings.stickerAlbum
        ScreenType.STICKER_STORE.route -> strings.stickerStore
        ScreenType.STICKER_DESIGNER.route -> strings.stickerDesigner
        ScreenType.BALLOON_COUNTING.route -> strings.balloonCounting
        ScreenType.TROPHY_ROOM.route -> strings.trophyRoom
        ScreenType.PROGRESS.route, "learning_progress" -> strings.learningProgress
        ScreenType.PARENT_DASHBOARD.route, ScreenType.SETTINGS.route -> strings.parentsZone
        else -> null
    }

    fun openProtectedParentRoute(targetRoute: String) {
        if (currentRoute == ScreenType.PARENT_DASHBOARD.route || currentRoute == ScreenType.SETTINGS.route) {
            if (currentRoute != targetRoute) {
                navController.navigate(targetRoute) {
                    launchSingleTop = true
                }
            }
        } else {
            pendingParentRoute = targetRoute
            showGlobalParentGate = true
        }
    }

    Scaffold(
        topBar = {
            if (showTopHeader) {
                AppHeader(
                    currentScreen = currentRoute,
                    onNavigate = { route ->
                        if (route == "home") {
                            navController.navigate(ScreenType.HOME.route) {
                                popUpTo(ScreenType.HOME.route) { inclusive = false }
                                launchSingleTop = true
                            }
                        } else {
                            navController.navigate(route) {
                                launchSingleTop = true
                            }
                        }
                    },
                    stars = progress.stars,
                    dailyStreak = progress.dailyStreak,
                    isMuted = isMuted,
                    onToggleMute = { mainViewModel.toggleMute() },
                    onOpenParentGate = { openProtectedParentRoute(ScreenType.PARENT_DASHBOARD.route) },
                    screenTitle = localizedTitle,
                    showStreak = progress.showDailyStreak,
                    strings = strings
                )
            }
        },
        bottomBar = {
            if (showBottomNav) {
                BottomNavBar(
                    currentRoute = when (currentRoute) {
                        ScreenType.PARENT_DASHBOARD.route, ScreenType.PROGRESS.route, "learning_progress" -> ScreenType.PARENT_DASHBOARD.route
                        ScreenType.REWARDS.route, ScreenType.DAILY_REWARDS.route -> ScreenType.REWARDS.route
                        ScreenType.SETTINGS.route -> ScreenType.SETTINGS.route
                        else -> ScreenType.HOME.route
                    },
                    onNavigate = { route ->
                        when (route) {
                            ScreenType.SETTINGS.route -> openProtectedParentRoute(ScreenType.SETTINGS.route)
                            ScreenType.PARENT_DASHBOARD.route -> openProtectedParentRoute(ScreenType.PARENT_DASHBOARD.route)
                            else -> if (currentRoute != route) {
                                navController.navigate(route) {
                                    popUpTo(ScreenType.HOME.route) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            }
                        }
                    },
                    strings = strings
                )
            }
        }
    ) { paddingValues ->
        NavHost(
            navController = navController,
            startDestination = startDestination,
            modifier = Modifier.padding(paddingValues)
        ) {
            // 1. Splash Screen
            composable(route = ScreenType.SPLASH.route) {
                SplashScreen(onSplashFinished = {
                    navController.navigate(ScreenType.HOME.route) {
                        popUpTo(ScreenType.SPLASH.route) { inclusive = true }
                    }
                })
            }

            // 2. Home Screen
            composable(route = ScreenType.HOME.route) {
                HomeScreen(
                    progress = progress,
                    onNavigate = { destination ->
                        when (destination) {
                            ScreenType.SETTINGS.route, "settings" -> openProtectedParentRoute(ScreenType.SETTINGS.route)
                            ScreenType.PARENT_DASHBOARD.route, "parent_dashboard" -> openProtectedParentRoute(ScreenType.PARENT_DASHBOARD.route)
                            ScreenType.COLORING.route -> {
                                activeColoringPageId = null
                                navController.navigate(ScreenType.COLORING.route)
                            }
                            else -> navController.navigate(destination) { launchSingleTop = true }
                        }
                    },
                    onSelectActivity = { destination ->
                        when (destination) {
                            ScreenType.SETTINGS.route, "settings" -> openProtectedParentRoute(ScreenType.SETTINGS.route)
                            ScreenType.PARENT_DASHBOARD.route, "parent_dashboard" -> openProtectedParentRoute(ScreenType.PARENT_DASHBOARD.route)
                            ScreenType.COLORING.route -> {
                                activeColoringPageId = null
                                navController.navigate(ScreenType.COLORING.route)
                            }
                            else -> navController.navigate(destination) { launchSingleTop = true }
                        }
                    },
                    showTopBar = false,
                    showBottomBar = false,
                    strings = strings,
                    onAddStars = { mainViewModel.addStars(it) },
                    onClaimCheckIn = { mainViewModel.claimDailyCheckIn(it) },
                    onClaimMission = { step, stars -> mainViewModel.claimMission(step, stars) },
                    onOpenParentGate = { target -> openProtectedParentRoute(target) }
                )
            }

            // 3. Coloring Book
            composable(route = ScreenType.COLORING.route) {
                ColoringBookScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    initialPageId = activeColoringPageId,
                    showTopBar = false,
                    unlockedStickers = progress.unlockedStickers,
                    onOpenStickerDesigner = {
                        navController.navigate(ScreenType.STICKER_DESIGNER.route) { launchSingleTop = true }
                    },
                    onSaveArtwork = { title, category, templateId, dataUrl ->
                        mainViewModel.saveArtwork(title, category, templateId, dataUrl)
                    }
                )
            }

            // 4. ABC Learning
            composable(route = ScreenType.ABC.route) {
                AbcLearningScreen(
                    onBack = { navController.popBackStack() },
                    onReward = {
                        mainViewModel.addStars(it)
                        mainViewModel.recordAbcLearned()
                    },
                    onOpenColoring = { pageId ->
                        activeColoringPageId = pageId.ifBlank { null }
                        navController.navigate(ScreenType.COLORING.route)
                    },
                    showTopBar = false
                )
            }

            // 5. Numbers 1-100
            composable(route = ScreenType.NUMBERS.route) {
                NumbersScreen(
                    onBack = { navController.popBackStack() },
                    onReward = {
                        mainViewModel.addStars(it)
                        mainViewModel.recordNumbersLearned()
                    },
                    showTopBar = false
                )
            }

            // 6. Shapes & Colors
            composable(route = ScreenType.SHAPES.route) {
                ShapesAndColorsScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 7. Matching Game
            composable(route = ScreenType.MATCHING.route) {
                MatchingGameScreen(
                    onBack = { navController.popBackStack() },
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 8. Memory Game
            composable(route = ScreenType.MEMORY.route) {
                MemoryGameScreen(
                    onBack = { navController.popBackStack() },
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 9. Jigsaw Puzzle
            composable(route = ScreenType.JIGSAW.route) {
                JigsawPuzzleScreen(
                    onBack = { navController.popBackStack() },
                    onReward = {
                        mainViewModel.addStars(it)
                        mainViewModel.recordPuzzleSolved()
                    },
                    showTopBar = false
                )
            }

            // 10. Mini Games
            composable(route = ScreenType.MINIGAMES.route) {
                MiniGamesScreen(
                    onBack = { navController.popBackStack() },
                    progress = progress,
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false,
                    onOpenBalloonCounting = {
                        navController.navigate(ScreenType.BALLOON_COUNTING.route) { launchSingleTop = true }
                    }
                )
            }

            // 11. Animal Piano & Music Band
            composable(route = ScreenType.MUSIC_PIANO.route) {
                MusicPianoScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 12. My Artwork Gallery
            composable(route = ScreenType.MY_ARTWORK.route) {
                MyArtworkScreen(
                    onBack = { navController.popBackStack() },
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onEditArtwork = { art ->
                        activeColoringPageId = art.templateId.ifBlank { null }
                        navController.navigate(ScreenType.COLORING.route)
                    },
                    onNavigateToColoring = {
                        activeColoringPageId = null
                        navController.navigate(ScreenType.COLORING.route)
                    },
                    onRewardEarned = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 13. Rewards Screen
            composable(route = ScreenType.REWARDS.route) {
                RewardsScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    progress = progress,
                    onClaimCheckIn = { mainViewModel.claimDailyCheckIn(it) },
                    loginDates = loginDates,
                    claimedDates = claimedDates,
                    claimedMilestones = claimedMilestones,
                    onClaimMilestone = { days, stars ->
                        mainViewModel.claimStreakMilestoneBonus(days, stars)
                    },
                    showTopBar = false
                )
            }

            // 14. Space & Dino Explorer
            composable(route = ScreenType.SPACE_DINO.route) {
                SpaceDinoScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    showTopBar = false
                )
            }

            // 14b. Toddler Soundboard Studio
            composable(route = ScreenType.SOUNDBOARD.route) {
                SoundboardScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14c. Voice Quiz Mode
            composable(route = ScreenType.QUIZ_MODE.route) {
                QuizModeScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14d. Word Builder Spelling Lab
            composable(route = ScreenType.WORD_BUILDER.route) {
                WordBuilderScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14e. Pattern & Logic Train
            composable(route = ScreenType.PATTERN_TRAIN.route) {
                PatternTrainScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14f. Clock & Time Hero
            composable(route = ScreenType.CLOCK_GAME.route) {
                ClockGameScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14g. Nature & Science Lab
            composable(route = ScreenType.SCIENCE_LAB.route) {
                ScienceLabScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14h. Custom Sticker Studio
            composable(route = ScreenType.STICKER_DESIGNER.route) {
                StickerDesignerScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    onOpenAlbum = {
                        navController.navigate(ScreenType.STICKER_ALBUM.route) { launchSingleTop = true }
                    }
                )
            }

            // 14i. Balloon Pop & Bubble Counting
            composable(route = ScreenType.BALLOON_COUNTING.route) {
                BalloonBubbleCountingScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) }
                )
            }

            // 14j. Sticker Badge Trophy Room
            composable(route = ScreenType.TROPHY_ROOM.route) {
                RewardsScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    progress = progress,
                    onClaimCheckIn = { mainViewModel.claimDailyCheckIn(it) },
                    loginDates = loginDates,
                    claimedDates = claimedDates,
                    claimedMilestones = claimedMilestones,
                    onClaimMilestone = { days, stars ->
                        mainViewModel.claimStreakMilestoneBonus(days, stars)
                    },
                    showTopBar = false,
                    initialModule = "abc"
                )
            }

            // 15. Daily Rewards
            composable(route = ScreenType.DAILY_REWARDS.route) {
                DailyRewardsScreen(
                    onBack = { navController.popBackStack() },
                    onReward = { mainViewModel.addStars(it) },
                    progress = progress,
                    onClaimDay = { day, stars -> mainViewModel.claimDailyRewardDay(day, stars) },
                    loginDates = loginDates,
                    claimedDates = claimedDates,
                    claimedMilestones = claimedMilestones,
                    onClaimCheckIn = { mainViewModel.claimDailyCheckIn(it) },
                    onClaimMilestone = { days, stars ->
                        mainViewModel.claimStreakMilestoneBonus(days, stars)
                    },
                    showTopBar = false
                )
            }

            // 16. Sticker Album
            composable(route = ScreenType.STICKER_ALBUM.route) {
                StickerAlbumScreen(
                    onBack = { navController.popBackStack() },
                    progress = progress,
                    onNavigateToStore = { navController.navigate(ScreenType.STICKER_STORE.route) },
                    onNavigateToDesigner = { navController.navigate(ScreenType.STICKER_DESIGNER.route) { launchSingleTop = true } },
                    showTopBar = false
                )
            }

            // 17. Sticker Store
            composable(route = ScreenType.STICKER_STORE.route) {
                StickerStoreScreen(
                    onBack = { navController.popBackStack() },
                    progress = progress,
                    onUpdateProgress = { mainViewModel.updateProgress(it) },
                    onNavigateToAlbum = { navController.navigate(ScreenType.STICKER_ALBUM.route) },
                    onNavigateToDesigner = { navController.navigate(ScreenType.STICKER_DESIGNER.route) { launchSingleTop = true } },
                    showTopBar = false
                )
            }

            // 18. Progress Screen
            composable(route = ScreenType.PROGRESS.route) {
                ProgressScreen(
                    progress = progress,
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onBack = { navController.popBackStack() },
                    onNavigate = { navController.navigate(it) },
                    onRewardEarned = { mainViewModel.addStars(it) },
                    onResetProgress = { mainViewModel.resetAllProgress() },
                    showTopBar = false
                )
            }

            composable(route = "learning_progress") {
                ProgressScreen(
                    progress = progress,
                    streakDays = progress.dailyStreak,
                    starsCount = progress.stars,
                    onBack = { navController.popBackStack() },
                    onNavigate = { navController.navigate(it) },
                    onRewardEarned = { mainViewModel.addStars(it) },
                    onResetProgress = { mainViewModel.resetAllProgress() },
                    showTopBar = false
                )
            }

            // 19. Parent Dashboard & Settings (4-Card Zone + Controls + Safety)
            composable(route = ScreenType.PARENT_DASHBOARD.route) {
                DashboardScreen(
                    onBack = { navController.popBackStack() },
                    progress = progress,
                    onNavigateToColoring = {
                        activeColoringPageId = null
                        navController.navigate(ScreenType.COLORING.route)
                    },
                    initialTab = "gallery",
                    showTopBar = false,
                    strings = strings,
                    onSelectLanguage = { mainViewModel.setLanguage(it) },
                    onUpdateProgress = { mainViewModel.updateProgress(it) },
                    onResetProgress = { mainViewModel.resetAllProgress() }
                )
            }

            composable(route = ScreenType.SETTINGS.route) {
                DashboardScreen(
                    onBack = { navController.popBackStack() },
                    progress = progress,
                    onNavigateToColoring = {
                        activeColoringPageId = null
                        navController.navigate(ScreenType.COLORING.route)
                    },
                    initialTab = "settings",
                    showTopBar = false,
                    strings = strings,
                    onSelectLanguage = { mainViewModel.setLanguage(it) },
                    onUpdateProgress = { mainViewModel.updateProgress(it) },
                    onResetProgress = { mainViewModel.resetAllProgress() }
                )
            }
        }
    }

    if (showGlobalParentGate) {
        ParentalGateDialog(
            onDismiss = { showGlobalParentGate = false },
            onSuccess = {
                showGlobalParentGate = false
                navController.navigate(pendingParentRoute) {
                    launchSingleTop = true
                }
            },
            pinEnabled = progress.parentPinEnabled,
            configuredPin = progress.parentPin,
            strings = strings
        )
    }
}
