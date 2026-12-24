package com.kids.coloring.learning.ui.screens

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import coil.request.ImageRequest
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.VoicePracticeRecorderCard
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.random.Random

// -----------------------------------------------------------------------------
// 1. DATA MODEL & COMPLETE 26-LETTER A-Z DATA
// -----------------------------------------------------------------------------

data class AbcItem(
    val id: String,
    val letter: String,
    val lowercase: String,
    val word: String,
    val phonics: String,
    val sentence: String,
    val themeColor: Color,
    val bgGradient: List<Color>,
    val emoji: String,
    val assetPath: String? = null,
    val canvasType: String = "general"
)

private val LETTER_PHONETIC_ALIASES: Map<String, List<String>> = mapOf(
    "A" to listOf("a", "ay", "ah", "eh", "apple"),
    "B" to listOf("b", "be", "bee", "buh", "ball"),
    "C" to listOf("c", "see", "sea", "kuh", "cat"),
    "D" to listOf("d", "dee", "duh", "dog"),
    "E" to listOf("e", "ee", "eh", "elephant"),
    "F" to listOf("f", "ef", "fuh", "fish"),
    "G" to listOf("g", "gee", "guh", "grapes"),
    "H" to listOf("h", "aitch", "huh", "hat"),
    "I" to listOf("i", "eye", "ih", "igloo"),
    "J" to listOf("j", "jay", "juh", "juice"),
    "K" to listOf("k", "kay", "kuh", "kite"),
    "L" to listOf("l", "el", "luh", "lion"),
    "M" to listOf("m", "em", "muh", "monkey"),
    "N" to listOf("n", "en", "nuh", "nest"),
    "O" to listOf("o", "oh", "ah", "orange"),
    "P" to listOf("p", "pee", "puh", "panda"),
    "Q" to listOf("q", "cue", "queue", "kwuh", "queen"),
    "R" to listOf("r", "are", "ruh", "rabbit"),
    "S" to listOf("s", "ess", "suh", "sun"),
    "T" to listOf("t", "tee", "tuh", "tiger"),
    "U" to listOf("u", "you", "uh", "umbrella"),
    "V" to listOf("v", "vee", "vuh", "violin"),
    "W" to listOf("w", "double you", "wuh", "whale"),
    "X" to listOf("x", "ex", "xylophone"),
    "Y" to listOf("y", "why", "yuh", "yoyo"),
    "Z" to listOf("z", "zee", "zed", "zuh", "zebra")
)

val FULL_ABC_DATA: List<AbcItem> = listOf(
    AbcItem(
        id = "A", letter = "A", lowercase = "a", word = "Apple",
        phonics = "/ah/ as in Apple", sentence = "A is for Apple. Sweet, crunchy red apple!",
        themeColor = Color(0xFFEF4444), bgGradient = listOf(Color(0xFFFB7185), Color(0xFFEF4444)),
        emoji = "🍎", assetPath = "alphabet/alphabet_A_apple_color.png", canvasType = "apple"
    ),
    AbcItem(
        id = "B", letter = "B", lowercase = "b", word = "Ball",
        phonics = "/buh/ as in Ball", sentence = "B is for Ball. Bouncy, colorful play ball!",
        themeColor = Color(0xFF3B82F6), bgGradient = listOf(Color(0xFF60A5FA), Color(0xFF2563EB)),
        emoji = "⚽", assetPath = "alphabet/alphabet_B_ball_color.png", canvasType = "ball"
    ),
    AbcItem(
        id = "C", letter = "C", lowercase = "c", word = "Cat",
        phonics = "/kuh/ as in Cat", sentence = "C is for Cat. Fluffy, cute little kitten!",
        themeColor = Color(0xFFF59E0B), bgGradient = listOf(Color(0xFFFBBF24), Color(0xFFD97706)),
        emoji = "🐱", assetPath = "alphabet/alphabet_C_cat_color.png", canvasType = "cat"
    ),
    AbcItem(
        id = "D", letter = "D", lowercase = "d", word = "Dog",
        phonics = "/duh/ as in Dog", sentence = "D is for Dog. Friendly puppy with a wagging tail!",
        themeColor = Color(0xFF10B981), bgGradient = listOf(Color(0xFF34D399), Color(0xFF059669)),
        emoji = "🐶", assetPath = "alphabet/alphabet_D_dog_color.png", canvasType = "dog"
    ),
    AbcItem(
        id = "E", letter = "E", lowercase = "e", word = "Elephant",
        phonics = "/eh/ as in Elephant", sentence = "E is for Elephant. Big gentle elephant with a trunk!",
        themeColor = Color(0xFF8B5CF6), bgGradient = listOf(Color(0xFFA78BFA), Color(0xFF7C3AED)),
        emoji = "🐘", assetPath = "alphabet/alphabet_E_elephant_color.png", canvasType = "elephant"
    ),
    AbcItem(
        id = "F", letter = "F", lowercase = "f", word = "Fish",
        phonics = "/fuh/ as in Fish", sentence = "F is for Fish. Swimming happily in the blue pond!",
        themeColor = Color(0xFF06B6D4), bgGradient = listOf(Color(0xFF22D3EE), Color(0xFF0891B2)),
        emoji = "🐠", assetPath = "alphabet/alphabet_F_fish_color.png", canvasType = "fish"
    ),
    AbcItem(
        id = "G", letter = "G", lowercase = "g", word = "Grapes",
        phonics = "/guh/ as in Grapes", sentence = "G is for Grapes. Sweet purple grapes on the vine!",
        themeColor = Color(0xFF9333EA), bgGradient = listOf(Color(0xFFA855F7), Color(0xFF7E22CE)),
        emoji = "🍇", assetPath = "alphabet/alphabet_G_grapes_color.png", canvasType = "grapes"
    ),
    AbcItem(
        id = "H", letter = "H", lowercase = "h", word = "House",
        phonics = "/huh/ as in House", sentence = "H is for House. Cozy little home with a red roof!",
        themeColor = Color(0xFFF97316), bgGradient = listOf(Color(0xFFFB923C), Color(0xFFEA580C)),
        emoji = "🏡", canvasType = "house"
    ),
    AbcItem(
        id = "I", letter = "I", lowercase = "i", word = "Ice Cream",
        phonics = "/eye/ as in Ice Cream", sentence = "I is for Ice Cream. Cool sweet swirl in a cone!",
        themeColor = Color(0xFFEC4899), bgGradient = listOf(Color(0xFFF472B6), Color(0xFFDB2777)),
        emoji = "🍦", canvasType = "icecream"
    ),
    AbcItem(
        id = "J", letter = "J", lowercase = "j", word = "Juice",
        phonics = "/juh/ as in Juice", sentence = "J is for Juice. Refreshing fruity juice in a glass!",
        themeColor = Color(0xFFEA580C), bgGradient = listOf(Color(0xFFFB923C), Color(0xFFC2410C)),
        emoji = "🧃", canvasType = "juice"
    ),
    AbcItem(
        id = "K", letter = "K", lowercase = "k", word = "Kite",
        phonics = "/kuh/ as in Kite", sentence = "K is for Kite. High flying diamond kite in the sky!",
        themeColor = Color(0xFF6366F1), bgGradient = listOf(Color(0xFF818CF8), Color(0xFF4F46E5)),
        emoji = "🪁", canvasType = "kite"
    ),
    AbcItem(
        id = "L", letter = "L", lowercase = "l", word = "Lion",
        phonics = "/luh/ as in Lion", sentence = "L is for Lion. Brave smiling king of the jungle!",
        themeColor = Color(0xFFD97706), bgGradient = listOf(Color(0xFFFBBF24), Color(0xFFB45309)),
        emoji = "🦁", canvasType = "lion"
    ),
    AbcItem(
        id = "M", letter = "M", lowercase = "m", word = "Mango",
        phonics = "/muh/ as in Mango", sentence = "M is for Mango. Juicy sweet golden fruit!",
        themeColor = Color(0xFFF59E0B), bgGradient = listOf(Color(0xFFFBBF24), Color(0xFFD97706)),
        emoji = "🥭", canvasType = "general"
    ),
    AbcItem(
        id = "N", letter = "N", lowercase = "n", word = "Nest",
        phonics = "/nuh/ as in Nest", sentence = "N is for Nest. Warm cozy twig nest with baby eggs!",
        themeColor = Color(0xFF0D9488), bgGradient = listOf(Color(0xFF14B8A6), Color(0xFF0F766E)),
        emoji = "🪹", canvasType = "general"
    ),
    AbcItem(
        id = "O", letter = "O", lowercase = "o", word = "Owl",
        phonics = "/aw/ as in Owl", sentence = "O is for Owl. Wise big-eyed owl on a tree branch!",
        themeColor = Color(0xFF4F46E5), bgGradient = listOf(Color(0xFF6366F1), Color(0xFF4338CA)),
        emoji = "🦉", canvasType = "general"
    ),
    AbcItem(
        id = "P", letter = "P", lowercase = "p", word = "Parrot",
        phonics = "/puh/ as in Parrot", sentence = "P is for Parrot. Bright colorful feathers in the trees!",
        themeColor = Color(0xFF10B981), bgGradient = listOf(Color(0xFF34D399), Color(0xFF059669)),
        emoji = "🦜", canvasType = "general"
    ),
    AbcItem(
        id = "Q", letter = "Q", lowercase = "q", word = "Queen",
        phonics = "/kwuh/ as in Queen", sentence = "Q is for Queen. Kind royal queen with a sparkling crown!",
        themeColor = Color(0xFFEAB308), bgGradient = listOf(Color(0xFFFDE047), Color(0xFFCA8A04)),
        emoji = "👑", canvasType = "general"
    ),
    AbcItem(
        id = "R", letter = "R", lowercase = "r", word = "Rabbit",
        phonics = "/ar/ as in Rabbit", sentence = "R is for Rabbit. Soft little bunny hopping in the grass!",
        themeColor = Color(0xFFEC4899), bgGradient = listOf(Color(0xFFF472B6), Color(0xFFDB2777)),
        emoji = "🐰", canvasType = "general"
    ),
    AbcItem(
        id = "S", letter = "S", lowercase = "s", word = "Sun",
        phonics = "/ess/ as in Sun", sentence = "S is for Sun. Warm and bright in the morning sky!",
        themeColor = Color(0xFFF59E0B), bgGradient = listOf(Color(0xFFFCD34D), Color(0xFFF59E0B)),
        emoji = "☀️", canvasType = "general"
    ),
    AbcItem(
        id = "T", letter = "T", lowercase = "t", word = "Tiger",
        phonics = "/tee/ as in Tiger", sentence = "T is for Tiger. Fast runner with beautiful stripes!",
        themeColor = Color(0xFFF97316), bgGradient = listOf(Color(0xFFFB923C), Color(0xFFEA580C)),
        emoji = "🐯", canvasType = "general"
    ),
    AbcItem(
        id = "U", letter = "U", lowercase = "u", word = "Umbrella",
        phonics = "/uh/ as in Umbrella", sentence = "U is for Umbrella. Keeping us dry in rainy weather!",
        themeColor = Color(0xFF06B6D4), bgGradient = listOf(Color(0xFF22D3EE), Color(0xFF0891B2)),
        emoji = "☂️", canvasType = "general"
    ),
    AbcItem(
        id = "V", letter = "V", lowercase = "v", word = "Van",
        phonics = "/vee/ as in Van", sentence = "V is for Van. Rolling along the road on family adventure!",
        themeColor = Color(0xFF2563EB), bgGradient = listOf(Color(0xFF60A5FA), Color(0xFF1D4ED8)),
        emoji = "🚐", canvasType = "general"
    ),
    AbcItem(
        id = "W", letter = "W", lowercase = "w", word = "Watermelon",
        phonics = "/wah/ as in Watermelon", sentence = "W is for Watermelon. Sweet, juicy slice of summer!",
        themeColor = Color(0xFF10B981), bgGradient = listOf(Color(0xFF34D399), Color(0xFFEF4444)),
        emoji = "🍉", canvasType = "general"
    ),
    AbcItem(
        id = "X", letter = "X", lowercase = "x", word = "Xylophone",
        phonics = "/eks/ as in Xylophone", sentence = "X is for Xylophone. Musical bars ringing cheery chimes!",
        themeColor = Color(0xFFEF4444), bgGradient = listOf(Color(0xFFF87171), Color(0xFFDC2626)),
        emoji = "🎵", canvasType = "general"
    ),
    AbcItem(
        id = "Y", letter = "Y", lowercase = "y", word = "Yo-yo",
        phonics = "/why/ as in Yo-yo", sentence = "Y is for Yo-yo. Spinning down and winding right back up!",
        themeColor = Color(0xFF8B5CF6), bgGradient = listOf(Color(0xFFA78BFA), Color(0xFF7C3AED)),
        emoji = "🪀", canvasType = "general"
    ),
    AbcItem(
        id = "Z", letter = "Z", lowercase = "z", word = "Zebra",
        phonics = "/zee/ as in Zebra", sentence = "Z is for Zebra. Galloping across grasslands in black & white!",
        themeColor = Color(0xFF334155), bgGradient = listOf(Color(0xFF64748B), Color(0xFF1E293B)),
        emoji = "🦓", canvasType = "general"
    )
)

// -----------------------------------------------------------------------------
// 2. MAIN ABC LEARNING SCREEN COMPOSABLE
// -----------------------------------------------------------------------------

@Composable
fun AbcLearningScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {},
    onOpenColoring: (String) -> Unit = {},
    initialLetter: String = "A",
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val sounds = remember { SoundManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    // Screen State
    var currentIndex by remember {
        mutableIntStateOf(
            FULL_ABC_DATA.indexOfFirst { it.letter.equals(initialLetter, ignoreCase = true) }
                .let { if (it >= 0) it else 0 }
        )
    }
    var activeTab by remember { mutableStateOf("learn") } // "learn", "trace", "spell", "quiz"
    val currentItem = FULL_ABC_DATA[currentIndex]

    // Stars & Streak
    var totalStars by remember { mutableIntStateOf(80) }
    var streakDays by remember { mutableIntStateOf(1) }
    var showParentGate by remember { mutableStateOf(false) }

    // Learned Progress
    var learnedLetters by remember { mutableStateOf(setOf("A")) }
    val isCurrentLearned = learnedLetters.contains(currentItem.letter)

    // Audio & Real Speech Recognition State
    var isSpeaking by remember { mutableStateOf(false) }
    var isListening by remember { mutableStateOf(false) }
    var voiceFeedbackMsg by remember { mutableStateOf<String?>(null) }
    var isVoiceMatch by remember { mutableStateOf(false) }

    val speechLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        isListening = false
        if (result.resultCode == Activity.RESULT_OK) {
            val matches = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS).orEmpty()
            val normalized = matches.map { it.lowercase().trim() }
            val aliases = LETTER_PHONETIC_ALIASES[currentItem.letter.uppercase()] ?: listOf(
                currentItem.letter.lowercase(),
                currentItem.word.lowercase()
            )
            val matched = normalized.any { spoken ->
                val words = spoken.split(Regex("\\s+"))
                spoken == currentItem.letter.lowercase() ||
                    spoken.contains(currentItem.word.lowercase()) ||
                    words.any { w -> aliases.contains(w) }
            }
            if (matched) {
                isVoiceMatch = true
                sounds.playGiggleChime()
                onReward(10)
                totalStars += 10
                val heardText = matches.firstOrNull()?.uppercase() ?: currentItem.word.uppercase()
                voiceFeedbackMsg = "GREAT JOB! Heard \"$heardText\"! +10 ⭐"
                voiceOver.speak("Hooray! Amazing voice! ${currentItem.letter} is for ${currentItem.word}!")
            } else {
                isVoiceMatch = false
                sounds.playCartoonBoing()
                val heard = matches.firstOrNull().orEmpty()
                voiceFeedbackMsg = if (heard.isNotBlank()) {
                    "Heard \"$heard\" — try saying \"${currentItem.letter}\" or \"${currentItem.word}\"!"
                } else {
                    "Didn't catch that — tap the mic and say \"${currentItem.letter}\" or \"${currentItem.word}\"!"
                }
                voiceOver.speak("Almost! Try saying ${currentItem.letter} as in ${currentItem.word}!")
            }
        } else {
            isVoiceMatch = false
            voiceFeedbackMsg = "Listening stopped. Tap the mic to try saying \"${currentItem.word}\"!"
        }
    }

    // Tracing Mode State
    var traceCase by remember { mutableStateOf("upper") } // "upper" or "lower"
    val traceStrokes = remember { mutableStateListOf<List<Offset>>() }
    var currentStroke by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var tracePointsCount by remember { mutableIntStateOf(0) }
    var isTraceCompleted by remember { mutableStateOf(false) }

    // Spelling Mode State
    val targetWordClean = currentItem.word.uppercase().filter { it.isLetter() }
    var spelledLetters by remember { mutableStateOf<List<Char>>(emptyList()) }
    var isSpellingWon by remember { mutableStateOf(false) }
    var scrambledLetters by remember {
        mutableStateOf(targetWordClean.toList().shuffled(Random(currentIndex * 31)))
    }

    // Quiz Mode State
    var quizTarget by remember { mutableStateOf(FULL_ABC_DATA[3]) } // Initialized to D for Dog
    var quizOptions by remember { mutableStateOf<List<AbcItem>>(emptyList()) }
    var quizScore by remember { mutableIntStateOf(0) }
    var quizFeedbackMessage by remember { mutableStateOf<String?>(null) }
    var quizFeedbackIsCorrect by remember { mutableStateOf(false) }
    var shakingOptionId by remember { mutableStateOf<String?>(null) }

    // Quiz Generator Helper
    fun loadNextQuizQuestion() {
        val target = FULL_ABC_DATA.random()
        val distractors = FULL_ABC_DATA.filter { it.id != target.id }.shuffled().take(3)
        val allFour = (distractors + target).shuffled()
        quizTarget = target
        quizOptions = allFour
        quizFeedbackMessage = null
        shakingOptionId = null
    }

    // Initialize or Reset states when letter changes
    LaunchedEffect(currentIndex) {
        spelledLetters = emptyList()
        isSpellingWon = false
        scrambledLetters = currentItem.word.uppercase().filter { it.isLetter() }.toList().shuffled()

        traceStrokes.clear()
        currentStroke = emptyList()
        tracePointsCount = 0
        isTraceCompleted = false
        voiceFeedbackMsg = null

        if (activeTab == "learn") {
            delay(250)
            isSpeaking = true
            voiceOver.speak("${currentItem.letter}! ${currentItem.letter} says ${currentItem.phonics}. ${currentItem.letter} is for ${currentItem.word}! ${currentItem.sentence}")
            delay(2400)
            isSpeaking = false
        }
    }

    // Initialize Quiz when tab switched
    LaunchedEffect(activeTab) {
        if (activeTab == "quiz" && quizOptions.isEmpty()) {
            loadNextQuizQuestion()
        }
        if (activeTab == "learn") {
            isSpeaking = true
            voiceOver.speak("${currentItem.letter} is for ${currentItem.word}!")
            delay(1500)
            isSpeaking = false
        }
    }

    // Main Scaffold Column
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFECFDF5)) // Mint Green backdrop matching web
    ) {
        // ---------------------------------------------------------------------
        // TOP APP BAR (Optional for standalone preview)
        // ---------------------------------------------------------------------
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFFFD65A)) // Sunshine Yellow Banner
                .padding(horizontal = 14.dp, vertical = 8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Back Button
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFFF817A)) // Coral Pink
                        .clickable {
                            sounds.playPop()
                            onBack()
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }

                // Title
                Text(
                    text = "ABC Learning",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF1E293B)
                )

                // Stats & Controls
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Streak Pill
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFFF97316), Color(0xFFEA580C))
                                )
                            )
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "🔥 ${streakDays}d",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color.White
                        )
                    }

                    // Star Balance Pill
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White)
                            .border(1.dp, Color(0xFFFDE047), RoundedCornerShape(16.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "⭐ $totalStars",
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = Color(0xFF854D0E)
                        )
                    }

                    // Audio Button
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(Color.White)
                            .border(1.dp, Color(0xFFE2E8F0), CircleShape)
                            .clickable {
                                sounds.playPop()
                                isSpeaking = !isSpeaking
                                if (isSpeaking) {
                                    voiceOver.speak("${currentItem.letter}! ${currentItem.word}!")
                                } else {
                                    voiceOver.stop()
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (isSpeaking) Icons.Default.VolumeUp else Icons.Default.VolumeDown,
                            contentDescription = "Sound",
                            tint = Color(0xFF059669),
                            modifier = Modifier.size(18.dp)
                        )
                    }

                    // Parents Gate Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xFF73DDB3))
                            .clickable {
                                sounds.playPop()
                                showParentGate = true
                            }
                            .padding(horizontal = 10.dp, vertical = 5.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                Icons.Default.Shield,
                                contentDescription = null,
                                tint = Color(0xFF065F46),
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = "Parents",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF065F46)
                            )
                        }
                    }
                }
            }
        }
        }

        // ---------------------------------------------------------------------
        // SUB-HEADER: LETTER PROGRESS & 4 MODE TABS
        // ---------------------------------------------------------------------
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Letter Indicator Pill
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White)
                    .border(1.5.dp, Color(0xFF34D399), RoundedCornerShape(16.dp))
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Text(
                    text = "Letter ${currentIndex + 1} of 26",
                    fontWeight = FontWeight.Black,
                    fontSize = 11.sp,
                    color = Color(0xFF065F46)
                )
            }

            // Learned Badge
            if (isCurrentLearned) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xFFFBBF24))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "✓ Learned",
                        fontWeight = FontWeight.Black,
                        fontSize = 10.sp,
                        color = Color(0xFF78350F)
                    )
                }
            }

            // 4 Mode Tabs (Learn, Trace, Spell, Quiz)
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color.White)
                    .border(1.dp, Color(0xFFD1FAE5), RoundedCornerShape(18.dp))
                    .padding(3.dp),
                horizontalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                listOf(
                    Triple("learn", "📖", "Learn"),
                    Triple("trace", "✍️", "Trace"),
                    Triple("spell", "✨", "Spell"),
                    Triple("quiz", "🎯", "Quiz")
                ).forEach { (tabId, icon, label) ->
                    val isSelected = activeTab == tabId
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (isSelected) Color(0xFF10B981) else Color.Transparent)
                            .clickable {
                                sounds.playPop()
                                activeTab = tabId
                            }
                            .padding(horizontal = 8.dp, vertical = 5.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(3.dp)
                        ) {
                            Text(text = icon, fontSize = 11.sp)
                            Text(
                                text = label,
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = if (isSelected) Color.White else Color(0xFF64748B)
                            )
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // CENTER MAIN WHITE CARD (Holds Tab Content)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 14.dp, vertical = 4.dp)
                .clip(RoundedCornerShape(32.dp))
                .background(Color.White)
                .border(4.dp, Color(0xFF6EE7B7), RoundedCornerShape(32.dp))
                .shadow(2.dp, RoundedCornerShape(32.dp))
                .padding(14.dp),
            contentAlignment = Alignment.Center
        ) {
            when (activeTab) {
                "learn" -> {
                    LearnModeContent(
                        item = currentItem,
                        isLearned = isCurrentLearned,
                        isSpeaking = isSpeaking,
                        isListening = isListening,
                        voiceFeedbackMsg = voiceFeedbackMsg,
                        isVoiceMatch = isVoiceMatch,
                        onToggleLearned = {
                            sounds.playFanfare()
                            learnedLetters = if (isCurrentLearned) {
                                learnedLetters - currentItem.letter
                            } else {
                                onReward(5)
                                totalStars += 5
                                learnedLetters + currentItem.letter
                            }
                        },
                        onPlayAudio = {
                            scope.launch {
                                isSpeaking = true
                                sounds.playPop()
                                voiceOver.speak("${currentItem.letter}! ${currentItem.letter} says ${currentItem.phonics}. ${currentItem.letter} is for ${currentItem.word}! ${currentItem.sentence}")
                                delay(2800)
                                isSpeaking = false
                            }
                        },
                        onStartListening = {
                            sounds.playPop()
                            voiceFeedbackMsg = null
                            isVoiceMatch = false
                            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                                putExtra(RecognizerIntent.EXTRA_PROMPT, "Say \"${currentItem.letter}\" or \"${currentItem.word}\"!")
                                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                            }
                            try {
                                isListening = true
                                speechLauncher.launch(intent)
                            } catch (_: ActivityNotFoundException) {
                                isListening = false
                                isVoiceMatch = false
                                sounds.playCartoonBoing()
                                voiceFeedbackMsg = "Speech recognition isn't available on this device — use Voice Studio below to record & listen!"
                            }
                        },
                        onColorPicture = {
                            sounds.playFanfare()
                            voiceOver.speak("Let's color ${currentItem.word}!")
                            onOpenColoring(currentItem.id)
                        },
                        onBonusStars = { stars ->
                            onReward(stars)
                            totalStars += stars
                        }
                    )
                }

                "trace" -> {
                    TraceModeContent(
                        item = currentItem,
                        traceCase = traceCase,
                        onCaseChange = {
                            sounds.playPop()
                            traceCase = it
                            traceStrokes.clear()
                            currentStroke = emptyList()
                            tracePointsCount = 0
                            isTraceCompleted = false
                        },
                        strokes = traceStrokes,
                        currentStroke = currentStroke,
                        isCompleted = isTraceCompleted,
                        onStrokeAdd = { point ->
                            currentStroke = currentStroke + point
                            tracePointsCount++
                            if (tracePointsCount > 25 && !isTraceCompleted) {
                                isTraceCompleted = true
                                sounds.playChime()
                                onReward(2)
                                totalStars += 2
                            }
                        },
                        onStrokeEnd = {
                            if (currentStroke.isNotEmpty()) {
                                traceStrokes.add(currentStroke)
                                currentStroke = emptyList()
                            }
                        },
                        onReset = {
                            sounds.playPop()
                            traceStrokes.clear()
                            currentStroke = emptyList()
                            tracePointsCount = 0
                            isTraceCompleted = false
                        }
                    )
                }

                "spell" -> {
                    SpellModeContent(
                        item = currentItem,
                        targetWord = targetWordClean,
                        spelledLetters = spelledLetters,
                        scrambledLetters = scrambledLetters,
                        isWon = isSpellingWon,
                        onAddLetter = { letter ->
                            sounds.playPop()
                            val next = spelledLetters + letter
                            spelledLetters = next
                            if (next.joinToString("") == targetWordClean) {
                                sounds.playFanfare()
                                isSpellingWon = true
                                onReward(3)
                                totalStars += 3
                                voiceOver.speak("Hooray! You spelled ${currentItem.word}!")
                            } else if (next.size >= targetWordClean.length) {
                                sounds.playBoing()
                                scope.launch {
                                    delay(700)
                                    spelledLetters = emptyList()
                                }
                            }
                        },
                        onRemoveLetter = { index ->
                            sounds.playPop()
                            spelledLetters = spelledLetters.toMutableList().apply { removeAt(index) }
                        },
                        onReset = {
                            sounds.playPop()
                            spelledLetters = emptyList()
                            isSpellingWon = false
                        }
                    )
                }

                "quiz" -> {
                    QuizModeContent(
                        target = quizTarget,
                        options = quizOptions,
                        score = quizScore,
                        feedback = quizFeedbackMessage,
                        isCorrect = quizFeedbackIsCorrect,
                        shakingId = shakingOptionId,
                        onRepeatQuestion = {
                            sounds.playPop()
                            voiceOver.speak("Can you find the letter ${quizTarget.letter} for ${quizTarget.word}?")
                        },
                        onPlayPhonicsClue = {
                            sounds.playSparkle()
                            voiceOver.speak("Listen! ${quizTarget.phonics}")
                        },
                        onSelectAnswer = { chosen ->
                            if (chosen.id == quizTarget.id) {
                                sounds.playFanfare()
                                quizScore++
                                onReward(5)
                                totalStars += 5
                                quizFeedbackIsCorrect = true
                                quizFeedbackMessage = "Hooray! Correct! ${chosen.letter} is for ${chosen.word}! ⭐ +5 Stars"
                                voiceOver.speak("Hooray! That's correct! ${chosen.letter} is for ${chosen.word}!")

                                scope.launch {
                                    delay(1600)
                                    loadNextQuizQuestion()
                                }
                            } else {
                                sounds.playBoing()
                                shakingOptionId = chosen.id
                                quizFeedbackIsCorrect = false
                                quizFeedbackMessage = "Oops! That's ${chosen.letter}! Can you find ${quizTarget.letter}?"
                                voiceOver.speak("Oops! That's ${chosen.letter}! Try finding ${quizTarget.letter}!")

                                scope.launch {
                                    delay(800)
                                    shakingOptionId = null
                                }
                            }
                        },
                        onSkip = {
                            sounds.playPop()
                            loadNextQuizQuestion()
                        }
                    )
                }
            }
        }

        // ---------------------------------------------------------------------
        // BOTTOM NAVIGATION & 26-LETTER CAROUSEL
        // ---------------------------------------------------------------------
        // Controls Row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Prev Button
            Button(
                onClick = {
                    if (currentIndex > 0) {
                        sounds.playPop()
                        currentIndex--
                    }
                },
                enabled = currentIndex > 0,
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color.White,
                    contentColor = Color(0xFF334155),
                    disabledContainerColor = Color(0xFFF1F5F9),
                    disabledContentColor = Color(0xFF94A3B8)
                ),
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.5.dp, Color(0xFFCBD5E1)),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(Icons.Default.ChevronLeft, contentDescription = null, modifier = Modifier.size(16.dp))
                    Text(text = "Prev", fontWeight = FontWeight.Black, fontSize = 12.sp)
                }
            }

            // Replay Audio Button
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFFFEF08A)) // Amber Yellow
                    .border(1.5.dp, Color(0xFFFACC15), RoundedCornerShape(18.dp))
                    .clickable {
                        sounds.playPop()
                        isSpeaking = true
                        voiceOver.speak("${currentItem.letter}! ${currentItem.word}! ${currentItem.sentence}")
                        scope.launch {
                            delay(2500)
                            isSpeaking = false
                        }
                    }
                    .padding(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        Icons.Default.VolumeUp,
                        contentDescription = null,
                        tint = Color(0xFF78350F),
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Replay Audio",
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF78350F)
                    )
                    if (isSpeaking) {
                        AnimatedWaveIndicator()
                    }
                }
            }

            // Next Button
            Button(
                onClick = {
                    if (currentIndex < FULL_ABC_DATA.size - 1) {
                        sounds.playPop()
                        currentIndex++
                    }
                },
                enabled = currentIndex < FULL_ABC_DATA.size - 1,
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFF10B981),
                    contentColor = Color.White,
                    disabledContainerColor = Color(0xFFE2E8F0),
                    disabledContentColor = Color(0xFF94A3B8)
                ),
                shape = RoundedCornerShape(16.dp),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(text = "Next", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    Icon(Icons.Default.ChevronRight, contentDescription = null, modifier = Modifier.size(16.dp))
                }
            }
        }

        // 26-Letter Horizontal Carousel
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 4.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(Color.White.copy(alpha = 0.9f))
                .border(1.dp, Color(0xFFD1FAE5), RoundedCornerShape(18.dp))
                .padding(6.dp)
        ) {
            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                itemsIndexed(FULL_ABC_DATA) { index, item ->
                    val isSelected = index == currentIndex
                    val isItemLearned = learnedLetters.contains(item.letter)

                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(
                                when {
                                    isSelected -> Color(0xFF10B981)
                                    isItemLearned -> Color(0xFFFEF3C7)
                                    else -> Color(0xFFF1F5F9)
                                }
                            )
                            .border(
                                width = if (isSelected) 2.dp else 1.dp,
                                color = if (isSelected) Color(0xFF059669) else Color(0xFFE2E8F0),
                                shape = RoundedCornerShape(12.dp)
                            )
                            .clickable {
                                sounds.playPop()
                                currentIndex = index
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = item.letter,
                            fontWeight = FontWeight.Black,
                            fontSize = 14.sp,
                            color = when {
                                isSelected -> Color.White
                                isItemLearned -> Color(0xFF92400E)
                                else -> Color(0xFF475569)
                            }
                        )

                        if (isItemLearned && !isSelected) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .offset(x = 2.dp, y = (-2).dp)
                                    .size(12.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFF59E0B)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "✓",
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.White
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // Parental Gate Math Modal
    if (showParentGate) {
        ParentalGateDialog(
            onDismiss = { showParentGate = false },
            onVerified = {
                sounds.playFanfare()
                showParentGate = false
            }
        )
    }
}

// -----------------------------------------------------------------------------
// 3. MODE 1: LEARN MODE CONTENT (Matching Screenshots 111, 11, 12)
// -----------------------------------------------------------------------------

@Composable
private fun LearnModeContent(
    item: AbcItem,
    isLearned: Boolean,
    isSpeaking: Boolean,
    isListening: Boolean,
    voiceFeedbackMsg: String?,
    isVoiceMatch: Boolean,
    onToggleLearned: () -> Unit,
    onPlayAudio: () -> Unit,
    onStartListening: () -> Unit,
    onColorPicture: () -> Unit,
    onBonusStars: (Int) -> Unit = {}
) {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        // Top Action Row (Learned badge on left, Audio speaker on right)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Learned / Mark Learned Button
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(if (isLearned) Color(0xFF10B981) else Color(0xFFF1F5F9))
                    .clickable { onToggleLearned() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        Icons.Default.CheckCircle,
                        contentDescription = null,
                        tint = if (isLearned) Color.White else Color(0xFF94A3B8),
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = if (isLearned) "Learned! ⭐" else "Mark Learned",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = if (isLearned) Color.White else Color(0xFF475569)
                    )
                }
            }

            // Audio Speaker CTA Button
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFFEF3C7))
                    .border(1.5.dp, Color(0xFFFCD34D), CircleShape)
                    .clickable { onPlayAudio() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Default.VolumeUp,
                    contentDescription = "Hear Pronunciation",
                    tint = Color(0xFFB45309),
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        // Big 3D Letter Badge (Uppercase & Lowercase)
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.horizontalGradient(item.bgGradient))
                .border(3.dp, Color.White, RoundedCornerShape(24.dp))
                .shadow(4.dp, RoundedCornerShape(24.dp))
                .clickable { onPlayAudio() }
                .padding(horizontal = 24.dp, vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = item.letter,
                    fontWeight = FontWeight.Black,
                    fontSize = 46.sp,
                    color = Color.White
                )
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.White.copy(alpha = 0.25f))
                        .padding(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text(
                        text = item.lowercase,
                        fontWeight = FontWeight.Black,
                        fontSize = 30.sp,
                        color = Color.White
                    )
                }
            }
        }

        // Lesson Title: "A for Apple"
        Text(
            text = "${item.letter} for ${item.word}",
            fontWeight = FontWeight.Black,
            fontSize = 20.sp,
            color = Color(0xFF065F46)
        )

        // Phonics Helper Pill
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFFEF3C7))
                .border(1.dp, Color(0xFFFDE68A), RoundedCornerShape(16.dp))
                .clickable { onPlayAudio() }
                .padding(horizontal = 12.dp, vertical = 4.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = "Phonics:",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF78350F)
                )
                Text(
                    text = item.phonics,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF065F46)
                )
                Icon(
                    Icons.Default.VolumeUp,
                    contentDescription = null,
                    tint = Color(0xFF92400E),
                    modifier = Modifier.size(13.dp)
                )
            }
        }

        // High-Resolution Illustration Display Box (Asset Image + Vector Fallback)
        Box(
            modifier = Modifier
                .size(160.dp)
                .clip(RoundedCornerShape(24.dp))
                .background(Color(0xFFFFFBEB))
                .border(2.dp, Color(0xFFFDE68A), RoundedCornerShape(24.dp))
                .shadow(1.dp, RoundedCornerShape(24.dp))
                .clickable { onPlayAudio() },
            contentAlignment = Alignment.Center
        ) {
            var loadFailed by remember(item.id) { mutableStateOf(false) }

            if (item.assetPath != null && !loadFailed) {
                AsyncImage(
                    model = ImageRequest.Builder(context)
                        .data("file:///android_asset/${item.assetPath}")
                        .crossfade(true)
                        .build(),
                    contentDescription = "${item.letter} for ${item.word}",
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                    onError = { loadFailed = true }
                )
            } else {
                // Vector Canvas Illustration Engine
                AbcVectorIllustration(
                    canvasType = item.canvasType,
                    emoji = item.emoji,
                    themeColor = item.themeColor
                )
            }
        }

        // Object Name: "Apple"
        Text(
            text = item.word,
            fontWeight = FontWeight.Black,
            fontSize = 26.sp,
            color = Color(0xFF1E293B)
        )

        // Example Sentence Card
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFFEF3C7).copy(alpha = 0.85f))
                .border(1.dp, Color(0xFFFDE68A), RoundedCornerShape(16.dp))
                .clickable { onPlayAudio() }
                .padding(horizontal = 12.dp, vertical = 8.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    Icons.Default.VolumeUp,
                    contentDescription = null,
                    tint = Color(0xFFB45309),
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = "\"${item.sentence}\"",
                    fontWeight = FontWeight.Bold,
                    fontSize = 12.sp,
                    color = Color(0xFF78350F),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        VoicePracticeRecorderCard(
            promptLabel = "${item.letter} for ${item.word}",
            guideSpeechText = "${item.letter}! ${item.letter} says ${item.phonics}. ${item.letter} is for ${item.word}!",
            onBonusStars = onBonusStars,
            accentColor = Color(0xFF059669)
        )

        // Interactive Speech Recognition Practice Button
        Button(
            onClick = onStartListening,
            enabled = !isListening,
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.Transparent
            ),
            contentPadding = PaddingValues(0.dp),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .shadow(2.dp, RoundedCornerShape(16.dp))
                .background(
                    Brush.horizontalGradient(
                        if (isListening) listOf(Color(0xFFF43F5E), Color(0xFFE11D48))
                        else listOf(Color(0xFF0284C7), Color(0xFF4F46E5))
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
        ) {
            Row(
                modifier = Modifier.padding(vertical = 10.dp, horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Icon(
                    if (isListening) Icons.Default.MicOff else Icons.Default.Mic,
                    contentDescription = null,
                    tint = Color(0xFFFDE047),
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = if (isListening) "Listening... Say '${item.letter}' or '${item.word}' 🎤"
                    else "Speak / Say '${item.letter}' for '${item.word}' 🎤 (+10 ⭐)",
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = Color.White
                )
            }
        }

        // Voice Feedback Alert Message
        voiceFeedbackMsg?.let { msg ->
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(if (isVoiceMatch) Color(0xFFD1FAE5) else Color(0xFFFEF3C7))
                    .border(
                        1.5.dp,
                        if (isVoiceMatch) Color(0xFF34D399) else Color(0xFFFCD34D),
                        RoundedCornerShape(14.dp)
                    )
                    .padding(8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = msg,
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = if (isVoiceMatch) Color(0xFF065F46) else Color(0xFF92400E),
                    textAlign = TextAlign.Center
                )
            }
        }

        // Direct Action: Color Picture Button
        Button(
            onClick = onColorPicture,
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.Transparent
            ),
            contentPadding = PaddingValues(0.dp),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .shadow(3.dp, RoundedCornerShape(16.dp))
                .background(
                    Brush.horizontalGradient(
                        listOf(Color(0xFFEC4899), Color(0xFFE11D48))
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
        ) {
            Row(
                modifier = Modifier.padding(vertical = 12.dp, horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Icon(
                    Icons.Default.Palette,
                    contentDescription = null,
                    tint = Color(0xFFFDE047),
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Color ${item.word} Picture",
                    fontWeight = FontWeight.Black,
                    fontSize = 14.sp,
                    color = Color.White
                )
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 4. MODE 2: TRACE MODE CONTENT (Matching Screenshot 13)
// -----------------------------------------------------------------------------

@Composable
private fun TraceModeContent(
    item: AbcItem,
    traceCase: String,
    onCaseChange: (String) -> Unit,
    strokes: List<List<Offset>>,
    currentStroke: List<Offset>,
    isCompleted: Boolean,
    onStrokeAdd: (Offset) -> Unit,
    onStrokeEnd: () -> Unit,
    onReset: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Top Case Switcher & Clear Button
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                // Uppercase Button
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (traceCase == "upper") Color(0xFF10B981) else Color(0xFFF1F5F9))
                        .clickable { onCaseChange("upper") }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = "Uppercase (${item.letter})",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = if (traceCase == "upper") Color.White else Color(0xFF475569)
                    )
                }

                // Lowercase Button
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (traceCase == "lower") Color(0xFF10B981) else Color(0xFFF1F5F9))
                        .clickable { onCaseChange("lower") }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = "Lowercase (${item.lowercase})",
                        fontWeight = FontWeight.Black,
                        fontSize = 11.sp,
                        color = if (traceCase == "lower") Color.White else Color(0xFF475569)
                    )
                }
            }

            // Clear Button
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(Color(0xFFF1F5F9))
                    .clickable { onReset() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Default.Refresh,
                    contentDescription = "Clear",
                    tint = Color(0xFF64748B),
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        // Interactive Tracing Box with Dashed Rounded Border & Ghost Letter
        Box(
            modifier = Modifier
                .size(240.dp)
                .clip(RoundedCornerShape(28.dp))
                .background(Color(0xFFF8FAFC))
                .pointerInput(traceCase) {
                    detectDragGestures(
                        onDragStart = { offset -> onStrokeAdd(offset) },
                        onDrag = { change, _ ->
                            change.consume()
                            onStrokeAdd(change.position)
                        },
                        onDragEnd = { onStrokeEnd() }
                    )
                },
            contentAlignment = Alignment.Center
        ) {
            // Dashed Border & Ghost Letter Drawing
            Canvas(modifier = Modifier.fillMaxSize()) {
                val dashEffect = PathEffect.dashPathEffect(floatArrayOf(16f, 16f), 0f)
                drawRoundRect(
                    color = Color(0xFF10B981),
                    topLeft = Offset(4f, 4f),
                    size = Size(size.width - 8f, size.height - 8f),
                    cornerRadius = CornerRadius(24.dp.toPx(), 24.dp.toPx()),
                    style = Stroke(width = 4f, pathEffect = dashEffect)
                )

                // Drawn strokes
                val strokeColor = item.themeColor
                val strokeWidthPx = 16.dp.toPx()

                strokes.forEach { strokeList ->
                    if (strokeList.size > 1) {
                        val path = Path().apply {
                            moveTo(strokeList.first().x, strokeList.first().y)
                            for (i in 1 until strokeList.size) {
                                lineTo(strokeList[i].x, strokeList[i].y)
                            }
                        }
                        drawPath(
                            path = path,
                            color = strokeColor,
                            style = Stroke(width = strokeWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round)
                        )
                    }
                }

                if (currentStroke.size > 1) {
                    val path = Path().apply {
                        moveTo(currentStroke.first().x, currentStroke.first().y)
                        for (i in 1 until currentStroke.size) {
                            lineTo(currentStroke[i].x, currentStroke[i].y)
                        }
                    }
                    drawPath(
                        path = path,
                        color = strokeColor,
                        style = Stroke(width = strokeWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round)
                    )
                }
            }

            // Big Center Ghost Guide Letter
            Text(
                text = if (traceCase == "upper") item.letter else item.lowercase,
                fontSize = 110.sp,
                fontWeight = FontWeight.Black,
                color = Color(0xFFE2E8F0)
            )
        }

        // Trace Status
        if (isCompleted) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xFFFEF3C7))
                    .border(1.5.dp, Color(0xFFFBBF24), RoundedCornerShape(16.dp))
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        Icons.Default.Star,
                        contentDescription = null,
                        tint = Color(0xFFD97706),
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Great Letter Tracing! +2 Stars ⭐",
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF78350F)
                    )
                }
            }
        } else {
            Text(
                text = "Keep going to finish tracing!",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF94A3B8)
            )
        }
    }
}

// -----------------------------------------------------------------------------
// 5. MODE 3: SPELL MODE CONTENT (Matching Screenshot 14)
// -----------------------------------------------------------------------------

@Composable
private fun SpellModeContent(
    item: AbcItem,
    targetWord: String,
    spelledLetters: List<Char>,
    scrambledLetters: List<Char>,
    isWon: Boolean,
    onAddLetter: (Char) -> Unit,
    onRemoveLetter: (Int) -> Unit,
    onReset: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Header Title
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Spell the Word: ",
                    fontWeight = FontWeight.Black,
                    fontSize = 14.sp,
                    color = Color(0xFF1E293B)
                )
                Text(
                    text = item.word,
                    fontWeight = FontWeight.Black,
                    fontSize = 15.sp,
                    color = Color(0xFF10B981)
                )
            }

            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color(0xFFF1F5F9))
                    .clickable { onReset() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Default.Refresh,
                    contentDescription = "Reset",
                    tint = Color(0xFF64748B),
                    modifier = Modifier.size(16.dp)
                )
            }
        }

        // Mini Object Thumbnail
        Box(
            modifier = Modifier
                .size(70.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFFEF3C7))
                .border(1.5.dp, Color(0xFFFDE68A), RoundedCornerShape(16.dp)),
            contentAlignment = Alignment.Center
        ) {
            Text(text = item.emoji, fontSize = 34.sp)
        }

        // Target Slots: [ _ ] [ _ ] [ _ ] [ _ ] [ _ ]
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            targetWord.forEachIndexed { index, _ ->
                val hasLetter = index < spelledLetters.size
                val char = if (hasLetter) spelledLetters[index] else null

                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (hasLetter) Color(0xFF10B981) else Color(0xFFF8FAFC))
                        .border(
                            width = 2.dp,
                            color = if (hasLetter) Color(0xFF059669) else Color(0xFFCBD5E1),
                            shape = RoundedCornerShape(12.dp)
                        )
                        .clickable(enabled = hasLetter) { onRemoveLetter(index) },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = char?.toString() ?: "_",
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp,
                        color = if (hasLetter) Color.White else Color(0xFF94A3B8)
                    )
                }
            }
        }

        // Celebration or Scrambled Letter Tiles
        if (isWon) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xFFFEF3C7))
                    .border(2.dp, Color(0xFFFBBF24), RoundedCornerShape(16.dp))
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        Icons.Default.CheckCircle,
                        contentDescription = null,
                        tint = Color(0xFF10B981),
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = "Super Star! You Spelled ${item.word}! ⭐",
                        fontWeight = FontWeight.Black,
                        fontSize = 13.sp,
                        color = Color(0xFF78350F)
                    )
                }
            }
        } else {
            // Scrambled clickable letter buttons
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                scrambledLetters.forEachIndexed { _, char ->
                    Button(
                        onClick = { onAddLetter(char) },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFF6366F1),
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(0.dp),
                        modifier = Modifier
                            .size(42.dp)
                            .shadow(2.dp, RoundedCornerShape(12.dp))
                    ) {
                        Text(
                            text = char.toString(),
                            fontWeight = FontWeight.Black,
                            fontSize = 18.sp
                        )
                    }
                }
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 6. MODE 4: QUIZ MODE CONTENT (Matching Screenshot 16)
// -----------------------------------------------------------------------------

@Composable
private fun QuizModeContent(
    target: AbcItem,
    options: List<AbcItem>,
    score: Int,
    feedback: String?,
    isCorrect: Boolean,
    shakingId: String?,
    onRepeatQuestion: () -> Unit,
    onPlayPhonicsClue: () -> Unit,
    onSelectAnswer: (AbcItem) -> Unit,
    onSkip: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Quiz Top Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFFEF3C7))
                    .border(1.dp, Color(0xFFFDE68A), RoundedCornerShape(12.dp))
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Text(
                    text = "🎯 Quiz: $score ⭐",
                    fontWeight = FontWeight.Black,
                    fontSize = 11.sp,
                    color = Color(0xFF78350F)
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFDBEAFE))
                        .border(1.dp, Color(0xFF93C5FD), RoundedCornerShape(12.dp))
                        .clickable { onPlayPhonicsClue() }
                        .padding(horizontal = 9.dp, vertical = 5.dp)
                ) {
                    Text(
                        text = "🔊 Phonics Clue",
                        fontWeight = FontWeight.Black,
                        fontSize = 10.sp,
                        color = Color(0xFF1D4ED8)
                    )
                }

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFFEF3C7))
                        .clickable { onRepeatQuestion() }
                        .padding(horizontal = 9.dp, vertical = 5.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            Icons.Default.VolumeUp,
                            contentDescription = null,
                            tint = Color(0xFF92400E),
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = "Repeat",
                            fontWeight = FontWeight.Black,
                            fontSize = 10.sp,
                            color = Color(0xFF78350F)
                        )
                    }
                }
            }
        }

        // Mascot Question Card
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xFFFFF7ED))
                .border(2.dp, Color(0xFFFED7AA), RoundedCornerShape(20.dp))
                .padding(10.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "MASCOT QUESTION 🦕",
                    fontWeight = FontWeight.Black,
                    fontSize = 10.sp,
                    color = Color(0xFFC2410C)
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Which letter is for ${target.word}?",
                    fontWeight = FontWeight.Black,
                    fontSize = 15.sp,
                    color = Color(0xFF1E293B)
                )
                Text(
                    text = "\"${target.letter} is for ${target.word}\"",
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp,
                    color = Color(0xFF64748B)
                )
            }
        }

        // Feedback Banner
        feedback?.let { msg ->
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (isCorrect) Color(0xFFD1FAE5) else Color(0xFFFFE4E6))
                    .border(
                        1.5.dp,
                        if (isCorrect) Color(0xFF34D399) else Color(0xFFFDA4AF),
                        RoundedCornerShape(12.dp)
                    )
                    .padding(6.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = msg,
                    fontWeight = FontWeight.Black,
                    fontSize = 11.sp,
                    color = if (isCorrect) Color(0xFF065F46) else Color(0xFF9F1239),
                    textAlign = TextAlign.Center
                )
            }
        }

        // 4 Big 3D Colorful Choice Buttons (2x2 Grid)
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            val rows = options.chunked(2)
            rows.forEach { rowItems ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    rowItems.forEach { opt ->
                        val isShaking = shakingId == opt.id
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(56.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.horizontalGradient(opt.bgGradient))
                                .border(
                                    width = if (isShaking) 2.dp else 1.dp,
                                    color = if (isShaking) Color(0xFFF43F5E) else Color.White,
                                    shape = RoundedCornerShape(16.dp)
                                )
                                .shadow(2.dp, RoundedCornerShape(16.dp))
                                .clickable { onSelectAnswer(opt) }
                                .padding(horizontal = 12.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(
                                        text = "${opt.letter} ${opt.lowercase}",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 18.sp,
                                        color = Color.White
                                    )
                                    Text(
                                        text = opt.word,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 10.sp,
                                        color = Color.White.copy(alpha = 0.9f)
                                    )
                                }
                                Text(text = "✨", fontSize = 16.sp)
                            }
                        }
                    }
                }
            }
        }

        // Skip Question Button
        Text(
            text = "Skip Question ➔",
            fontWeight = FontWeight.Black,
            fontSize = 11.sp,
            color = Color(0xFF64748B),
            modifier = Modifier
                .clickable { onSkip() }
                .padding(vertical = 4.dp)
        )
    }
}

// -----------------------------------------------------------------------------
// 7. VECTOR CANVAS ILLUSTRATIONS (Real Crisp Drawings for Letters)
// -----------------------------------------------------------------------------

@Composable
private fun AbcVectorIllustration(
    canvasType: String,
    emoji: String,
    themeColor: Color
) {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        when (canvasType) {
            "apple" -> {
                Canvas(modifier = Modifier.size(110.dp)) {
                    // Apple Body (Red gradient)
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(Color(0xFFEF4444), Color(0xFFB91C1C))
                        ),
                        radius = size.width * 0.42f,
                        center = Offset(size.width * 0.5f, size.height * 0.55f)
                    )
                    // Stem (Brown)
                    drawRoundRect(
                        color = Color(0xFF78350F),
                        topLeft = Offset(size.width * 0.47f, size.height * 0.08f),
                        size = Size(size.width * 0.06f, size.height * 0.18f),
                        cornerRadius = CornerRadius(4f, 4f)
                    )
                    // Leaf (Green)
                    drawOval(
                        color = Color(0xFF10B981),
                        topLeft = Offset(size.width * 0.52f, size.height * 0.12f),
                        size = Size(size.width * 0.22f, size.height * 0.12f)
                    )
                    // Cute Eyes
                    drawCircle(Color(0xFF1E293B), radius = 3.5f, center = Offset(size.width * 0.42f, size.height * 0.52f))
                    drawCircle(Color(0xFF1E293B), radius = 3.5f, center = Offset(size.width * 0.58f, size.height * 0.52f))
                    // Cute Smile
                    drawArc(
                        color = Color(0xFF1E293B),
                        startAngle = 10f,
                        sweepAngle = 160f,
                        useCenter = false,
                        topLeft = Offset(size.width * 0.46f, size.height * 0.54f),
                        size = Size(size.width * 0.08f, size.height * 0.08f),
                        style = Stroke(width = 2.5f, cap = StrokeCap.Round)
                    )
                }
            }

            "ball" -> {
                Canvas(modifier = Modifier.size(110.dp)) {
                    // Blue Sphere
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(Color(0xFF60A5FA), Color(0xFF1D4ED8))
                        ),
                        radius = size.width * 0.44f,
                        center = Offset(size.width * 0.5f, size.height * 0.5f)
                    )
                    // Yellow Band
                    drawArc(
                        color = Color(0xFFFACC15),
                        startAngle = -25f,
                        sweepAngle = 50f,
                        useCenter = false,
                        topLeft = Offset(size.width * 0.05f, size.height * 0.35f),
                        size = Size(size.width * 0.9f, size.height * 0.3f),
                        style = Stroke(width = 16f)
                    )
                    // Red Center Button
                    drawCircle(
                        color = Color(0xFFEF4444),
                        radius = size.width * 0.12f,
                        center = Offset(size.width * 0.5f, size.height * 0.5f)
                    )
                }
            }

            "dog" -> {
                Canvas(modifier = Modifier.size(110.dp)) {
                    // Dog Face
                    drawCircle(
                        color = Color(0xFFFDE68A),
                        radius = size.width * 0.36f,
                        center = Offset(size.width * 0.5f, size.height * 0.52f)
                    )
                    // Floppy Ears
                    drawOval(
                        color = Color(0xFFB45309),
                        topLeft = Offset(size.width * 0.12f, size.height * 0.28f),
                        size = Size(size.width * 0.22f, size.height * 0.45f)
                    )
                    drawOval(
                        color = Color(0xFFB45309),
                        topLeft = Offset(size.width * 0.66f, size.height * 0.28f),
                        size = Size(size.width * 0.22f, size.height * 0.45f)
                    )
                    // Snout & Nose
                    drawCircle(Color(0xFFFEF3C7), radius = size.width * 0.14f, center = Offset(size.width * 0.5f, size.height * 0.62f))
                    drawOval(Color(0xFF1E293B), topLeft = Offset(size.width * 0.45f, size.height * 0.56f), size = Size(size.width * 0.1f, size.height * 0.07f))
                    // Eyes
                    drawCircle(Color(0xFF1E293B), radius = 4f, center = Offset(size.width * 0.41f, size.height * 0.46f))
                    drawCircle(Color(0xFF1E293B), radius = 4f, center = Offset(size.width * 0.59f, size.height * 0.46f))
                }
            }

            "house" -> {
                Canvas(modifier = Modifier.size(110.dp)) {
                    // Sky backdrop
                    drawCircle(color = Color(0xFFE0F2FE), radius = size.width * 0.46f)
                    // House Wall
                    drawRoundRect(
                        color = Color(0xFFFEF3C7),
                        topLeft = Offset(size.width * 0.24f, size.height * 0.46f),
                        size = Size(size.width * 0.52f, size.height * 0.38f),
                        cornerRadius = CornerRadius(10f, 10f)
                    )
                    // Roof triangle
                    val roof = Path().apply {
                        moveTo(size.width * 0.5f, size.height * 0.16f)
                        lineTo(size.width * 0.14f, size.height * 0.48f)
                        lineTo(size.width * 0.86f, size.height * 0.48f)
                        close()
                    }
                    drawPath(roof, color = Color(0xFFEF4444))
                    // Door
                    drawRoundRect(
                        color = Color(0xFF92400E),
                        topLeft = Offset(size.width * 0.43f, size.height * 0.60f),
                        size = Size(size.width * 0.14f, size.height * 0.24f),
                        cornerRadius = CornerRadius(6f, 6f)
                    )
                    // Window
                    drawRoundRect(
                        color = Color(0xFF38BDF8),
                        topLeft = Offset(size.width * 0.29f, size.height * 0.54f),
                        size = Size(size.width * 0.10f, size.height * 0.10f),
                        cornerRadius = CornerRadius(4f, 4f)
                    )
                }
            }

            else -> {
                // Polished Storybook Radial Emblem + Crisp Emoji Fallback
                Box(
                    modifier = Modifier
                        .size(116.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.radialGradient(
                                listOf(Color.White, themeColor.copy(alpha = 0.24f))
                            )
                        )
                        .border(3.dp, themeColor.copy(alpha = 0.55f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = emoji, fontSize = 62.sp)
                }
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 8. ANIMATED AUDIO WAVE INDICATOR
// -----------------------------------------------------------------------------

@Composable
private fun AnimatedWaveIndicator() {
    val infiniteTransition = rememberInfiniteTransition(label = "audioWave")
    val height1 by infiniteTransition.animateFloat(
        initialValue = 4f,
        targetValue = 14f,
        animationSpec = infiniteRepeatable(tween(300, easing = LinearEasing), RepeatMode.Reverse),
        label = "h1"
    )
    val height2 by infiniteTransition.animateFloat(
        initialValue = 12f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(tween(250, easing = LinearEasing), RepeatMode.Reverse),
        label = "h2"
    )
    val height3 by infiniteTransition.animateFloat(
        initialValue = 6f,
        targetValue = 16f,
        animationSpec = infiniteRepeatable(tween(350, easing = LinearEasing), RepeatMode.Reverse),
        label = "h3"
    )

    Row(
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(modifier = Modifier.width(2.5.dp).height(height1.dp).clip(CircleShape).background(Color(0xFF78350F)))
        Box(modifier = Modifier.width(2.5.dp).height(height2.dp).clip(CircleShape).background(Color(0xFF78350F)))
        Box(modifier = Modifier.width(2.5.dp).height(height3.dp).clip(CircleShape).background(Color(0xFF78350F)))
    }
}

// -----------------------------------------------------------------------------
// 9. PARENTAL GATE MATH MODAL
// -----------------------------------------------------------------------------

@Composable
private fun ParentalGateDialog(
    onDismiss: () -> Unit,
    onVerified: () -> Unit
) {
    val num1 = remember { (3..7).random() }
    val num2 = remember { (2..5).random() }
    val expected = num1 + num2
    var input by remember { mutableStateOf("") }
    var hasError by remember { mutableStateOf(false) }

    Dialog(onDismissRequest = onDismiss) {
        Box(
            modifier = Modifier
                .fillMaxWidth(0.9f)
                .clip(RoundedCornerShape(28.dp))
                .background(Color.White)
                .border(3.dp, Color(0xFF6EE7B7), RoundedCornerShape(28.dp))
                .padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = "Grown-Ups Only 🛡️",
                    fontWeight = FontWeight.Black,
                    fontSize = 18.sp,
                    color = Color(0xFF065F46)
                )

                Text(
                    text = "Please solve this math problem to access Parents Zone:",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF64748B),
                    textAlign = TextAlign.Center
                )

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFFECFDF5))
                        .padding(horizontal = 20.dp, vertical = 10.dp)
                ) {
                    Text(
                        text = "$num1 + $num2 = ?",
                        fontWeight = FontWeight.Black,
                        fontSize = 22.sp,
                        color = Color(0xFF065F46)
                    )
                }

                // Number Pad (1 to 9 + 0)
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = input,
                        onValueChange = {
                            if (it.length <= 2) {
                                input = it
                                hasError = false
                            }
                        },
                        textStyle = androidx.compose.ui.text.TextStyle(
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Black,
                            textAlign = TextAlign.Center
                        ),
                        singleLine = true,
                        modifier = Modifier.width(100.dp)
                    )
                }

                if (hasError) {
                    Text(
                        text = "Oops! That's not correct. Try again!",
                        color = Color(0xFFEF4444),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = onDismiss,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFF1F5F9),
                            contentColor = Color(0xFF64748B)
                        ),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(text = "Cancel", fontWeight = FontWeight.Bold)
                    }

                    Button(
                        onClick = {
                            if (input.toIntOrNull() == expected) {
                                onVerified()
                            } else {
                                hasError = true
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFF10B981),
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(text = "Verify", fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }
}
