package com.kids.coloring.learning.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.R
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

private data class ClockRoutineDef(
    val label: String,
    val emoji: String,
    val hour: Int,
    val minute: Int,
    val period: String,
    val story: String
)

private val CLOCK_ROUTINES = listOf(
    ClockRoutineDef("Breakfast", "🥞", 7, 0, "AM", "Seven o clock in the morning! Time for yummy breakfast!"),
    ClockRoutineDef("School", "🎒", 9, 0, "AM", "Nine o clock! Time to learn and play with friends!"),
    ClockRoutineDef("Lunch", "🥪", 12, 0, "PM", "Twelve o clock noon! Time for a healthy lunch!"),
    ClockRoutineDef("Play", "⚽", 4, 30, "PM", "Four thirty! Fun afternoon playtime!"),
    ClockRoutineDef("Bedtime", "🌙", 8, 0, "PM", "Eight o clock at night! Sweet dreams!")
)

private fun formatClockText(hour: Int, minute: Int): String =
    "$hour:${if (minute == 0) "00" else "30"}"

private fun spokenClockText(hour: Int, minute: Int): String =
    if (minute == 0) "$hour o'clock" else "$hour thirty"

@Composable
fun ClockGameScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var mode by remember { mutableStateOf("explore") }
    var hour by remember { mutableIntStateOf(9) }
    var minute by remember { mutableIntStateOf(0) }
    var period by remember { mutableStateOf("AM") }

    var quizHour by remember { mutableIntStateOf(3) }
    var quizMinute by remember { mutableIntStateOf(0) }
    var quizChoices by remember { mutableStateOf(listOf("3:00", "6:30", "9:00")) }
    var quizWon by remember { mutableStateOf(false) }
    var wrongPick by remember { mutableStateOf<String?>(null) }
    var showHint by remember { mutableStateOf(false) }
    var solvedCount by remember { mutableIntStateOf(0) }
    var streak by remember { mutableIntStateOf(0) }

    fun loadNextQuiz() {
        val h = Random.nextInt(1, 13)
        val m = if (Random.nextBoolean()) 0 else 30
        val answer = formatClockText(h, m)
        val opts = linkedSetOf(answer)
        while (opts.size < 3) {
            opts.add(formatClockText(Random.nextInt(1, 13), if (Random.nextBoolean()) 0 else 30))
        }
        quizHour = h
        quizMinute = m
        quizChoices = opts.toList().shuffled()
        quizWon = false
        wrongPick = null
        showHint = false
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFFF7ED), Color(0xFFFFE4E6))))
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Header
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(2.dp, Color(0xFFFECDD3)),
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Image(
                        painter = painterResource(id = R.drawable.clock_hero_emblem),
                        contentDescription = "Clock Hero",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .border(1.5.dp, Color(0xFFFDA4AF), RoundedCornerShape(14.dp))
                    )
                    Column {
                        Text("Clock & Time Hero", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF881337))
                        Text(
                            text = if (mode == "explore") "Analog & Digital Time" else "Clocks Solved: $solvedCount",
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp,
                            color = Color(0xFFBE123C)
                        )
                    }
                }
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color(0xFFFEF3C7),
                    border = BorderStroke(1.5.dp, Color(0xFFFBBF24))
                ) {
                    Text(
                        text = "🔥 $streak",
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = Color(0xFF92400E),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }
        }

        // Mode Tabs
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf("explore" to "🕰️ Explore Clock", "quiz" to "🎯 Time Challenge").forEach { (id, label) ->
                val isSel = mode == id
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (isSel) Color(0xFFE11D48) else Color.White,
                    border = BorderStroke(1.5.dp, if (isSel) Color(0xFFBE123C) else Color(0xFFFECDD3)),
                    modifier = Modifier.weight(1f).clickable {
                        soundManager.playPop()
                        mode = id
                        if (id == "quiz") {
                            loadNextQuiz()
                            voiceOver.speak("What time does the clock show?")
                        }
                    }
                ) {
                    Text(
                        text = label,
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp,
                        color = if (isSel) Color.White else Color(0xFF881337),
                        modifier = Modifier.padding(vertical = 10.dp)
                    )
                }
            }
        }

        // Main Content Card
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            border = BorderStroke(2.5.dp, Color(0xFFFECDD3)),
            shadowElevation = 4.dp,
            modifier = Modifier.fillMaxWidth().weight(1f)
        ) {
            Column(
                modifier = Modifier.fillMaxSize().padding(14.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                val activeHour = if (mode == "explore") hour else quizHour
                val activeMinute = if (mode == "explore") minute else quizMinute
                val isNight = mode == "explore" && period == "PM" && hour in 7..11

                // Legend
                Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Text("🔴 Short = Hour", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFFBE123C))
                    Text("🔵 Long = Minute", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF0369A1))
                }

                // Custom Drawn Analog Clock
                Box(modifier = Modifier.size(190.dp), contentAlignment = Alignment.Center) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cx = size.width / 2f
                        val cy = size.height / 2f
                        val r = size.minDimension * 0.45f

                        drawCircle(
                            color = if (isNight) Color(0xFF1E293B) else Color(0xFFFFFDF8),
                            radius = r,
                            center = Offset(cx, cy)
                        )
                        drawCircle(
                            color = if (isNight) Color(0xFF818CF8) else Color(0xFFFB7185),
                            radius = r,
                            center = Offset(cx, cy),
                            style = Stroke(width = 14f)
                        )

                        // Hour ticks
                        for (i in 1..12) {
                            val angle = (i * 30.0 - 90.0) * PI / 180.0
                            val tx = cx + (cos(angle) * r * 0.78f).toFloat()
                            val ty = cy + (sin(angle) * r * 0.78f).toFloat()
                            drawCircle(
                                color = if (i % 3 == 0) Color(0xFFF59E0B) else Color(0xFF94A3B8),
                                radius = if (i % 3 == 0) 6f else 3.5f,
                                center = Offset(tx, ty)
                            )
                        }

                        // Hour hand (short coral)
                        val hourAngle = (((activeHour % 12) + activeMinute / 60.0) * 30.0 - 90.0) * PI / 180.0
                        drawLine(
                            color = Color(0xFFF43F5E),
                            start = Offset(cx, cy),
                            end = Offset(
                                cx + (cos(hourAngle) * r * 0.48f).toFloat(),
                                cy + (sin(hourAngle) * r * 0.48f).toFloat()
                            ),
                            strokeWidth = 12f,
                            cap = StrokeCap.Round
                        )

                        // Minute hand (long sky blue)
                        val minAngle = (activeMinute * 6.0 - 90.0) * PI / 180.0
                        drawLine(
                            color = Color(0xFF0284C7),
                            start = Offset(cx, cy),
                            end = Offset(
                                cx + (cos(minAngle) * r * 0.72f).toFloat(),
                                cy + (sin(minAngle) * r * 0.72f).toFloat()
                            ),
                            strokeWidth = 8f,
                            cap = StrokeCap.Round
                        )

                        drawCircle(color = Color(0xFFFBBF24), radius = 10f, center = Offset(cx, cy))
                    }

                    // Cardinal numerals overlay
                    Text("12", fontWeight = FontWeight.Black, fontSize = 13.sp, color = if (isNight) Color.White else Color(0xFF1E293B), modifier = Modifier.align(Alignment.TopCenter).padding(top = 18.dp))
                    Text("6", fontWeight = FontWeight.Black, fontSize = 13.sp, color = if (isNight) Color.White else Color(0xFF1E293B), modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 18.dp))
                    Text("3", fontWeight = FontWeight.Black, fontSize = 13.sp, color = if (isNight) Color.White else Color(0xFF1E293B), modifier = Modifier.align(Alignment.CenterEnd).padding(end = 22.dp))
                    Text("9", fontWeight = FontWeight.Black, fontSize = 13.sp, color = if (isNight) Color.White else Color(0xFF1E293B), modifier = Modifier.align(Alignment.CenterStart).padding(start = 22.dp))
                }

                if (mode == "explore") {
                    // Digital Readout + Voice
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFF0F172A),
                            border = BorderStroke(2.dp, Color(0xFF334155))
                        ) {
                            Text(
                                text = "${formatClockText(hour, minute)} $period",
                                fontWeight = FontWeight.Black,
                                fontSize = 24.sp,
                                color = Color(0xFFFCD34D),
                                modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp)
                            )
                        }
                        IconButton(
                            onClick = {
                                soundManager.playPop()
                                voiceOver.speak("It is ${spokenClockText(hour, minute)} $period")
                            },
                            modifier = Modifier
                                .size(48.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFF0284C7))
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = "Speak time", tint = Color.White)
                        }
                    }

                    // Adjust Time Controls
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(
                            "-1 Hr" to {
                                soundManager.playPop()
                                hour = if (hour <= 1) 12 else hour - 1
                                voiceOver.speak(spokenClockText(hour, minute))
                            },
                            "+1 Hr" to {
                                soundManager.playPop()
                                hour = if (hour >= 12) 1 else hour + 1
                                voiceOver.speak(spokenClockText(hour, minute))
                            },
                            ":${if (minute == 0) "30" else "00"}" to {
                                soundManager.playPop()
                                minute = if (minute == 0) 30 else 0
                                voiceOver.speak(spokenClockText(hour, minute))
                            },
                            (if (period == "AM") "☀️ AM" else "🌙 PM") to {
                                soundManager.playTap()
                                period = if (period == "AM") "PM" else "AM"
                            }
                        ).forEach { (label, action) ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color(0xFFFFE4E6),
                                border = BorderStroke(1.5.dp, Color(0xFFFDA4AF)),
                                modifier = Modifier.weight(1f).height(44.dp).clickable { action() }
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(label, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF881337))
                                }
                            }
                        }
                    }

                    // Daily Routine Chips
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        CLOCK_ROUTINES.forEach { preset ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color(0xFFFFFBEB),
                                border = BorderStroke(1.dp, Color(0xFFFDE68A)),
                                modifier = Modifier.weight(1f).clickable {
                                    soundManager.playChime()
                                    hour = preset.hour
                                    minute = preset.minute
                                    period = preset.period
                                    voiceOver.speak(preset.story)
                                }
                            ) {
                                Column(
                                    modifier = Modifier.padding(vertical = 6.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(preset.emoji, fontSize = 18.sp)
                                    Text(preset.label, fontSize = 8.5.sp, fontWeight = FontWeight.Black, color = Color(0xFF92400E), maxLines = 1)
                                }
                            }
                        }
                    }
                } else {
                    if (showHint) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color(0xFFFEF3C7),
                            border = BorderStroke(1.5.dp, Color(0xFFFBBF24)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "💡 Short hand is near $quizHour, long hand is at ${if (quizMinute == 0) "12 (:00)" else "6 (:30)"}!",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.5.sp,
                                color = Color(0xFF92400E),
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(8.dp)
                            )
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        val expected = formatClockText(quizHour, quizMinute)
                        quizChoices.forEach { choice ->
                            val isRight = quizWon && choice == expected
                            val isWrong = wrongPick == choice
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = when {
                                    isRight -> Color(0xFF10B981)
                                    isWrong -> Color(0xFFFFE4E6)
                                    else -> Color(0xFFEEF2FF)
                                },
                                border = BorderStroke(
                                    2.dp,
                                    when {
                                        isRight -> Color(0xFF047857)
                                        isWrong -> Color(0xFFE11D48)
                                        else -> Color(0xFF4F46E5)
                                    }
                                ),
                                modifier = Modifier
                                    .weight(1f)
                                    .height(66.dp)
                                    .clickable(enabled = !quizWon) {
                                        if (choice == expected) {
                                            quizWon = true
                                            solvedCount++
                                            val ns = streak + 1
                                            streak = ns
                                            val reward = if (ns % 3 == 0) 5 else 3
                                            soundManager.playFanfare()
                                            onReward(reward)
                                            voiceOver.speak("Awesome! The clock shows ${spokenClockText(quizHour, quizMinute)}!")
                                            scope.launch {
                                                delay(1450)
                                                loadNextQuiz()
                                            }
                                        } else {
                                            wrongPick = choice
                                            streak = 0
                                            soundManager.playBoing()
                                            voiceOver.speak("Try again! Look at the short coral hand.")
                                        }
                                    }
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(
                                        text = choice,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 20.sp,
                                        color = if (isRight) Color.White else Color(0xFF1E1B4B)
                                    )
                                }
                            }
                        }
                    }

                    Button(
                        onClick = {
                            soundManager.playChime()
                            showHint = true
                            voiceOver.speak("Look! The short hand points near $quizHour!")
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B)),
                        modifier = Modifier.fillMaxWidth().height(44.dp)
                    ) {
                        Icon(Icons.Default.Lightbulb, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Need a Time Hint?", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
