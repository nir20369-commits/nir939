package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private data class VoiceQuizChoice(
    val id: String,
    val label: String,
    val subLabel: String? = null,
    val emoji: String? = null,
    val swatchColor: Color? = null
)

private data class VoiceQuizQuestion(
    val id: String,
    val topic: String,
    val prompt: String,
    val spokenPrompt: String,
    val hint: String,
    val targetId: String,
    val visualCenter: String,
    val choices: List<VoiceQuizChoice>
)

private data class QuizAbcSeed(val id: String, val word: String, val emoji: String, val phonics: String)

private val QUIZ_ABC_SEEDS = listOf(
    QuizAbcSeed("A", "Apple", "🍎", "/ah/"),
    QuizAbcSeed("B", "Ball", "⚽", "/buh/"),
    QuizAbcSeed("C", "Cat", "🐱", "/kuh/"),
    QuizAbcSeed("D", "Dog", "🐶", "/duh/"),
    QuizAbcSeed("E", "Elephant", "🐘", "/eh/"),
    QuizAbcSeed("F", "Fish", "🐠", "/fuh/"),
    QuizAbcSeed("G", "Grapes", "🍇", "/guh/"),
    QuizAbcSeed("H", "Hat", "👒", "/huh/"),
    QuizAbcSeed("L", "Lion", "🦁", "/luh/"),
    QuizAbcSeed("M", "Monkey", "🐵", "/muh/"),
    QuizAbcSeed("P", "Panda", "🐼", "/puh/"),
    QuizAbcSeed("R", "Rocket", "🚀", "/ruh/"),
    QuizAbcSeed("S", "Sun", "☀️", "/sss/"),
    QuizAbcSeed("T", "Turtle", "🐢", "/tuh/"),
    QuizAbcSeed("U", "Unicorn", "🦄", "/yoo/"),
    QuizAbcSeed("Z", "Zebra", "🦓", "/zzz/")
)

private val QUIZ_NUM_WORDS = mapOf(
    1 to "One", 2 to "Two", 3 to "Three", 4 to "Four", 5 to "Five",
    6 to "Six", 7 to "Seven", 8 to "Eight", 9 to "Nine", 10 to "Ten",
    11 to "Eleven", 12 to "Twelve", 13 to "Thirteen", 14 to "Fourteen", 15 to "Fifteen",
    16 to "Sixteen", 17 to "Seventeen", 18 to "Eighteen", 19 to "Nineteen", 20 to "Twenty"
)

private data class QuizColorSeed(val id: String, val label: String, val emoji: String, val color: Color)

private val QUIZ_COLOR_SEEDS = listOf(
    QuizColorSeed("red", "Red", "🍓", Color(0xFFEF4444)),
    QuizColorSeed("blue", "Blue", "🐳", Color(0xFF3B82F6)),
    QuizColorSeed("yellow", "Yellow", "🌟", Color(0xFFEAB308)),
    QuizColorSeed("green", "Green", "🐸", Color(0xFF22C55E)),
    QuizColorSeed("purple", "Purple", "🍇", Color(0xFFA855F7)),
    QuizColorSeed("orange", "Orange", "🍊", Color(0xFFF97316)),
    QuizColorSeed("pink", "Pink", "🌸", Color(0xFFEC4899)),
    QuizColorSeed("triangle", "Triangle", "🔺", Color(0xFFF43F5E)),
    QuizColorSeed("star_shape", "Star", "⭐", Color(0xFFF59E0B)),
    QuizColorSeed("heart", "Heart", "❤️", Color(0xFFE11D48))
)

private fun generateVoiceQuizQuestion(topic: String): VoiceQuizQuestion {
    val chosenTopic = if (topic == "mixed") listOf("abc", "numbers", "colors").random() else topic
    val qid = "${chosenTopic}_${System.currentTimeMillis()}_${(100..999).random()}"

    return when (chosenTopic) {
        "abc" -> {
            val pool = QUIZ_ABC_SEEDS.shuffled().take(4)
            val target = pool.first()
            VoiceQuizQuestion(
                id = qid,
                topic = "abc",
                prompt = "Find letter ${target.id} for ${target.word}!",
                spokenPrompt = "Can you find the letter ${target.id}? ${target.id} is for ${target.word}!",
                hint = "Listen to the sound ${target.phonics} as in ${target.word}!",
                targetId = target.id,
                visualCenter = target.emoji,
                choices = pool.shuffled().map {
                    VoiceQuizChoice(
                        id = it.id,
                        label = "${it.id} ${it.id.lowercase()}",
                        subLabel = it.word,
                        emoji = it.emoji
                    )
                }
            )
        }
        "numbers" -> {
            val isCounting = (0..1).random() == 1
            if (isCounting) {
                val count = (2..9).random()
                val opts = mutableSetOf(count)
                while (opts.size < 4) opts.add((1..10).random())
                VoiceQuizQuestion(
                    id = qid,
                    topic = "numbers",
                    prompt = "Count the stars! How many?",
                    spokenPrompt = "Count the stars carefully! How many stars do you see?",
                    hint = "Count 1, 2, 3... up to $count!",
                    targetId = count.toString(),
                    visualCenter = "⭐".repeat(count),
                    choices = opts.shuffled().map {
                        VoiceQuizChoice(
                            id = it.toString(),
                            label = it.toString(),
                            subLabel = QUIZ_NUM_WORDS[it],
                            emoji = "🔢"
                        )
                    }
                )
            } else {
                val nums = (1..20).shuffled().take(4)
                val target = nums.first()
                val word = QUIZ_NUM_WORDS[target] ?: target.toString()
                VoiceQuizQuestion(
                    id = qid,
                    topic = "numbers",
                    prompt = "Tap number $target ($word)!",
                    spokenPrompt = "Where is number $word?",
                    hint = "Look for the number $target!",
                    targetId = target.toString(),
                    visualCenter = "🔢",
                    choices = nums.shuffled().map {
                        VoiceQuizChoice(
                            id = it.toString(),
                            label = it.toString(),
                            subLabel = QUIZ_NUM_WORDS[it],
                            emoji = "🎯"
                        )
                    }
                )
            }
        }
        else -> {
            val pool = QUIZ_COLOR_SEEDS.shuffled().take(4)
            val target = pool.first()
            VoiceQuizQuestion(
                id = qid,
                topic = "colors",
                prompt = "Find ${target.label}!",
                spokenPrompt = "Can you tap ${target.label}?",
                hint = "Look for ${target.label} like ${target.emoji}!",
                targetId = target.id,
                visualCenter = target.emoji,
                choices = pool.shuffled().map {
                    VoiceQuizChoice(
                        id = it.id,
                        label = it.label,
                        emoji = it.emoji,
                        swatchColor = it.color
                    )
                }
            )
        }
    }
}

@Composable
fun QuizModeScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var topic by remember { mutableStateOf("mixed") }
    var question by remember { mutableStateOf(generateVoiceQuizQuestion("mixed")) }
    var score by remember { mutableIntStateOf(0) }
    var streak by remember { mutableIntStateOf(0) }
    var wrongId by remember { mutableStateOf<String?>(null) }
    var answeredCorrect by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf<String?>(null) }

    fun loadNext(nextTopic: String = topic) {
        question = generateVoiceQuizQuestion(nextTopic)
        wrongId = null
        answeredCorrect = false
        feedback = null
    }

    LaunchedEffect(question.id) {
        voiceOver.speak(question.spokenPrompt)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFFFFF9F0), Color(0xFFEEF2FF), Color(0xFFFCE7F3))
                )
            )
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Topic Pills
        LazyRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(
                listOf(
                    "mixed" to "🌟 Mix All",
                    "abc" to "🔤 ABCs",
                    "numbers" to "🔢 Numbers",
                    "colors" to "🎨 Colors & Shapes"
                )
            ) { (id, label) ->
                val active = topic == id
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = if (active) Color(0xFF4F46E5) else Color.White,
                    border = BorderStroke(1.5.dp, if (active) Color(0xFF4338CA) else Color(0xFFE2E8F0)),
                    modifier = Modifier.clickable {
                        soundManager.playPop()
                        topic = id
                        loadNext(id)
                    }
                ) {
                    Text(
                        text = label,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = if (active) Color.White else Color(0xFF334155),
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                    )
                }
            }
        }

        // Score, Streak & Hint Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.5.dp, Color(0xFFFDE68A))
            ) {
                Text(
                    text = "🎯 Score: $score",
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = Color(0xFF92400E),
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFF97316)
            ) {
                Text(
                    text = "🔥 Streak: $streak",
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = Color.White,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFE0F2FE),
                border = BorderStroke(1.5.dp, Color(0xFF7DD3FC)),
                modifier = Modifier.clickable {
                    soundManager.playPop()
                    voiceOver.speak(question.hint)
                }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(Icons.Default.HelpOutline, contentDescription = null, tint = Color(0xFF0369A1), modifier = Modifier.size(14.dp))
                    Text("Hint", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF0369A1))
                }
            }
        }

        // Main Quiz Card
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            border = BorderStroke(3.dp, Color(0xFFC7D2FE)),
            shadowElevation = 6.dp,
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFEEF2FF),
                        border = BorderStroke(1.dp, Color(0xFFC7D2FE))
                    ) {
                        Text(
                            text = "✨ VOICE QUIZ CHALLENGE",
                            fontWeight = FontWeight.Black,
                            fontSize = 10.sp,
                            color = Color(0xFF4338CA),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }

                    Text(
                        text = question.prompt,
                        fontWeight = FontWeight.Black,
                        fontSize = 19.sp,
                        color = Color(0xFF1E293B),
                        textAlign = TextAlign.Center
                    )

                    Text(
                        text = question.visualCenter,
                        fontSize = if (question.visualCenter.length > 4) 24.sp else 36.sp,
                        textAlign = TextAlign.Center
                    )

                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFFFEF3C7),
                        border = BorderStroke(1.5.dp, Color(0xFFFCD34D)),
                        modifier = Modifier.clickable {
                            soundManager.playPop()
                            voiceOver.speak(question.spokenPrompt)
                        }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = null, tint = Color(0xFFB45309), modifier = Modifier.size(16.dp))
                            Text("Hear Question Again", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF78350F))
                        }
                    }
                }

                feedback?.let { msg ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (answeredCorrect) Color(0xFFD1FAE5) else Color(0xFFFFE4E6),
                        border = BorderStroke(1.5.dp, if (answeredCorrect) Color(0xFF34D399) else Color(0xFFFDA4AF)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = msg,
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = if (answeredCorrect) Color(0xFF065F46) else Color(0xFF9F1239),
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(8.dp)
                        )
                    }
                }

                // 2x2 Tactile Answer Buttons
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    question.choices.chunked(2).forEach { rowChoices ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            rowChoices.forEach { choice ->
                                val isWon = answeredCorrect && choice.id == question.targetId
                                val isWrong = wrongId == choice.id
                                Surface(
                                    shape = RoundedCornerShape(22.dp),
                                    color = when {
                                        isWon -> Color(0xFF10B981)
                                        isWrong -> Color(0xFFFFE4E6)
                                        else -> Color(0xFFF8FAFC)
                                    },
                                    border = BorderStroke(
                                        width = 2.dp,
                                        color = when {
                                            isWon -> Color(0xFF047857)
                                            isWrong -> Color(0xFFF43F5E)
                                            else -> Color(0xFFC7D2FE)
                                        }
                                    ),
                                    shadowElevation = 3.dp,
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(92.dp)
                                        .clickable {
                                            if (answeredCorrect) return@clickable
                                            if (choice.id == question.targetId) {
                                                answeredCorrect = true
                                                wrongId = null
                                                score++
                                                val nextStreak = streak + 1
                                                streak = nextStreak
                                                val isBonus = nextStreak % 3 == 0
                                                val stars = if (isBonus) 5 else 2
                                                soundManager.playFanfare()
                                                onReward(stars)
                                                feedback = if (isBonus) {
                                                    "Amazing $nextStreak-streak! +$stars ⭐"
                                                } else {
                                                    "Great job! That's ${choice.label}! +$stars ⭐"
                                                }
                                                voiceOver.speak(
                                                    if (isBonus) "Awesome! $nextStreak in a row! Plus $stars bonus stars!"
                                                    else "Yay! Correct! ${choice.label}!"
                                                )
                                                scope.launch {
                                                    delay(1300)
                                                    loadNext()
                                                }
                                            } else {
                                                soundManager.playBoing()
                                                streak = 0
                                                wrongId = choice.id
                                                feedback = "Oops, that's ${choice.label}. Try again!"
                                                voiceOver.speak("Oops! That is ${choice.label}. ${question.hint}")
                                                scope.launch {
                                                    delay(700)
                                                    if (wrongId == choice.id) wrongId = null
                                                }
                                            }
                                        }
                                ) {
                                    Column(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .padding(8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.Center
                                    ) {
                                        if (choice.swatchColor != null) {
                                            Box(
                                                modifier = Modifier
                                                    .size(34.dp)
                                                    .clip(RoundedCornerShape(12.dp))
                                                    .background(choice.swatchColor)
                                                    .border(1.5.dp, Color.White, RoundedCornerShape(12.dp)),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(choice.emoji ?: "", fontSize = 18.sp)
                                            }
                                        } else if (choice.emoji != null) {
                                            Text(choice.emoji, fontSize = 22.sp)
                                        }
                                        Text(
                                            text = choice.label,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 18.sp,
                                            color = if (isWon) Color.White else Color(0xFF1E293B)
                                        )
                                        choice.subLabel?.let { sub ->
                                            Text(
                                                text = sub,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 10.sp,
                                                color = if (isWon) Color.White.copy(alpha = 0.9f) else Color(0xFF64748B)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Skip Question
                Text(
                    text = "Next Question ➔",
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = Color(0xFF64748B),
                    modifier = Modifier
                        .clickable {
                            soundManager.playPop()
                            loadNext()
                        }
                        .padding(vertical = 4.dp)
                )
            }
        }
    }
}
