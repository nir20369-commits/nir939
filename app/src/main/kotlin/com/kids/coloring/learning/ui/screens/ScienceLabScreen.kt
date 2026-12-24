package com.kids.coloring.learning.ui.screens

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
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

private data class PlantVarietyDef(
    val name: String,
    val flowerEmoji: String,
    val fact: String
)

private val PLANT_VARIETIES = listOf(
    PlantVarietyDef("Sunny Sunflower", "🌻", "Sunflowers turn their faces toward the warm sun!"),
    PlantVarietyDef("Rainbow Tulip", "🌷", "Tulips grow from cozy bulbs hidden underground!"),
    PlantVarietyDef("Berry Bush", "🍓", "Bees help strawberry blossoms turn into sweet fruit!"),
    PlantVarietyDef("Tropical Blossom", "🌺", "Healthy green leaves use sunlight and water to make food!")
)

private data class FloatExperimentDef(
    val name: String,
    val emoji: String,
    val floats: Boolean,
    val fact: String
)

private val FLOAT_EXPERIMENTS = listOf(
    FloatExperimentDef("Rubber Duck", "🦆", true, "The rubber duck is filled with light air, so it floats on top!"),
    FloatExperimentDef("River Rock", "🪨", false, "A rock is heavy and tightly packed, so it sinks to the bottom!"),
    FloatExperimentDef("Toy Sailboat", "⛵", true, "Boats push water aside and hold air inside, helping them float!"),
    FloatExperimentDef("Metal Key", "🔑", false, "Solid metal is denser than water, so the key sinks right down!"),
    FloatExperimentDef("Crisp Apple", "🍎", true, "Apples have tiny air pockets inside, which makes them float!"),
    FloatExperimentDef("Gold Coin", "🪙", false, "Heavy metal coins sink quickly down to the tank floor!"),
    FloatExperimentDef("Wood Block", "🪵", true, "Wood is lighter than water, so logs and blocks float!")
)

private data class EcoSortItemDef(
    val name: String,
    val emoji: String,
    val bin: String, // "healthy", "recycle", "compost"
    val tip: String
)

private val ECO_SORT_ITEMS = listOf(
    EcoSortItemDef("Fresh Apple", "🍎", "healthy", "Apples give your body vitamins and crisp energy!"),
    EcoSortItemDef("Water Bottle", "🧴", "recycle", "Clean plastic bottles can be recycled into new things!"),
    EcoSortItemDef("Banana Peel", "🍌", "compost", "Fruit peels turn into rich compost soil for gardens!"),
    EcoSortItemDef("Green Broccoli", "🥦", "healthy", "Broccoli helps keep your bones and tummy super strong!"),
    EcoSortItemDef("Old Newspaper", "📰", "recycle", "Recycling paper helps save tall trees in the forest!"),
    EcoSortItemDef("Garden Leaves", "🍂", "compost", "Fallen leaves become cozy earth food in the compost bin!")
)

@Composable
fun ScienceLabScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {}
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    var activeTab by remember { mutableStateOf("grow") }

    // Grow a Plant state
    var plantIdx by remember { mutableIntStateOf(0) }
    var sunLevel by remember { mutableIntStateOf(0) }
    var waterLevel by remember { mutableIntStateOf(0) }
    var soilLevel by remember { mutableIntStateOf(0) }
    var bloomClaimed by remember { mutableStateOf(false) }

    val plant = PLANT_VARIETIES[plantIdx]
    val totalGrowth = sunLevel + waterLevel + soilLevel
    val growthStage = when {
        totalGrowth == 0 -> 0
        totalGrowth <= 2 -> 1
        totalGrowth <= 4 -> 2
        else -> 3
    }

    LaunchedEffect(growthStage) {
        if (growthStage == 3 && !bloomClaimed) {
            bloomClaimed = true
            soundManager.playCelebration()
            voiceOver.speak("Hooray! Your ${plant.name} bloomed! ${plant.fact}")
            onReward(5)
        }
    }

    // Sink or Float state
    var floatIdx by remember { mutableIntStateOf(0) }
    var floatGuess by remember { mutableStateOf<Boolean?>(null) }
    var floatStreak by remember { mutableIntStateOf(0) }
    val floatItem = FLOAT_EXPERIMENTS[floatIdx]

    // Eco Sort state
    var ecoIdx by remember { mutableIntStateOf(0) }
    var ecoResult by remember { mutableStateOf<String?>(null) }
    var ecoPickedBin by remember { mutableStateOf<String?>(null) }
    var ecoStreak by remember { mutableIntStateOf(0) }
    val ecoItem = ECO_SORT_ITEMS[ecoIdx]

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFECFDF5), Color(0xFFF0F9FF))))
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Header Card
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(2.dp, Color(0xFFA7F3D0)),
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.science_lab_emblem),
                        contentDescription = "Science Lab",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .border(2.dp, Color(0xFF34D399), RoundedCornerShape(14.dp))
                    )
                    Column {
                        Text(
                            "Nature & Science Lab",
                            fontWeight = FontWeight.Black,
                            fontSize = 16.sp,
                            color = Color(0xFF064E3B)
                        )
                        Text(
                            "Plants, Water & Eco Sort",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF047857)
                        )
                    }
                }
                if (floatStreak > 0 || ecoStreak > 0) {
                    Surface(shape = RoundedCornerShape(50), color = Color(0xFFFEF3C7)) {
                        Text(
                            "🔥 ${maxOf(floatStreak, ecoStreak)}",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF92400E),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }
            }
        }

        // 3 Science Lab Tabs
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White, RoundedCornerShape(18.dp))
                .border(1.5.dp, Color(0xFFA7F3D0), RoundedCornerShape(18.dp))
                .padding(5.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            listOf(
                Triple("grow", "🌱 Grow", Color(0xFF10B981)),
                Triple("float", "💧 Float", Color(0xFF0EA5E9)),
                Triple("eco", "♻️ Eco Sort", Color(0xFF14B8A6))
            ).forEach { (id, label, activeColor) ->
                val active = activeTab == id
                Button(
                    onClick = {
                        soundManager.playPop()
                        activeTab = id
                    },
                    modifier = Modifier.weight(1f).height(40.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (active) activeColor else Color.Transparent,
                        contentColor = if (active) Color.White else Color(0xFF334155)
                    ),
                    contentPadding = PaddingValues(horizontal = 4.dp)
                ) {
                    Text(label, fontSize = 12.sp, fontWeight = FontWeight.Black)
                }
            }
        }

        // TAB 1: GROW A PLANT
        if (activeTab == "grow") {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = Color(0xFFE0F2FE),
                border = BorderStroke(3.dp, Color(0xFF6EE7B7)),
                shadowElevation = 4.dp
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Brush.verticalGradient(listOf(Color(0xFFBAE6FD), Color(0xFFD1FAE5))))
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(shape = RoundedCornerShape(50), color = Color.White) {
                            Text(
                                "${plant.name} • Stage ${growthStage + 1}/4",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF065F46),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                        Text("☀️", fontSize = 28.sp)
                    }

                    val stageEmoji = when (growthStage) {
                        0 -> "🌰"
                        1 -> "🌱"
                        2 -> "🌿"
                        else -> plant.flowerEmoji
                    }
                    val stageTitle = when (growthStage) {
                        0 -> "Sleepy Seed"
                        1 -> "Tiny Sprout!"
                        2 -> "Growing Leaves!"
                        else -> "Full Bloom! +5 ⭐"
                    }

                    Text(stageEmoji, fontSize = if (growthStage == 3) 68.sp else 54.sp)
                    Surface(shape = RoundedCornerShape(50), color = Color.White.copy(alpha = 0.9f)) {
                        Text(
                            stageTitle,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF065F46),
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
                        )
                    }

                    // Terracotta Pot
                    Surface(
                        modifier = Modifier.width(110.dp).height(44.dp),
                        shape = RoundedCornerShape(bottomStart = 18.dp, bottomEnd = 18.dp, topStart = 6.dp, topEnd = 6.dp),
                        color = Color(0xFFEA580C),
                        border = BorderStroke(2.dp, Color(0xFF9A3412))
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text("🪴 POT", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Color.White)
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf(
                            Triple("☀️ Sun", "$sunLevel/2", Color(0xFFB45309)),
                            Triple("💧 Water", "$waterLevel/2", Color(0xFF0369A1)),
                            Triple("🪴 Soil", "$soilLevel/2", Color(0xFF047857))
                        ).forEach { (title, score, clr) ->
                            Surface(
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(14.dp),
                                color = Color.White
                            ) {
                                Column(
                                    modifier = Modifier.padding(8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(title, fontSize = 11.sp, fontWeight = FontWeight.Black, color = clr)
                                    Text(score, fontSize = 12.sp, fontWeight = FontWeight.Black, color = Color(0xFF1E293B))
                                }
                            }
                        }
                    }
                }
            }

            if (growthStage < 3) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = {
                            soundManager.playSparkle()
                            sunLevel = (sunLevel + 1).coerceAtMost(2)
                            voiceOver.speak("Warm sunshine gives leaves energy to grow!")
                        },
                        enabled = sunLevel < 2,
                        modifier = Modifier.weight(1f).height(54.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFBBF24), contentColor = Color(0xFF451A03))
                    ) {
                        Text("☀️ Sun", fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                    Button(
                        onClick = {
                            soundManager.playSparkle()
                            waterLevel = (waterLevel + 1).coerceAtMost(2)
                            voiceOver.speak("Cool water helps the roots grow strong!")
                        },
                        enabled = waterLevel < 2,
                        modifier = Modifier.weight(1f).height(54.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0EA5E9), contentColor = Color.White)
                    ) {
                        Text("💧 Water", fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                    Button(
                        onClick = {
                            soundManager.playSparkle()
                            soilLevel = (soilLevel + 1).coerceAtMost(2)
                            voiceOver.speak("Rich soil gives healthy nutrients!")
                        },
                        enabled = soilLevel < 2,
                        modifier = Modifier.weight(1f).height(54.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981), contentColor = Color.White)
                    ) {
                        Text("🪴 Soil", fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                }
            } else {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color.White,
                    border = BorderStroke(2.dp, Color(0xFF6EE7B7))
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            "${plant.flowerEmoji} ${plant.fact}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF065F46),
                            textAlign = TextAlign.Center
                        )
                        Button(
                            onClick = {
                                soundManager.playPop()
                                plantIdx = (plantIdx + 1) % PLANT_VARIETIES.size
                                sunLevel = 0
                                waterLevel = 0
                                soilLevel = 0
                                bloomClaimed = false
                                voiceOver.speak("Let us plant a brand new seed!")
                            },
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669))
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = null)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Plant Another Seed!", fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }

        // TAB 2: SINK OR FLOAT
        if (activeTab == "float") {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = Color.White,
                border = BorderStroke(3.dp, Color(0xFF7DD3FC)),
                shadowElevation = 4.dp
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Surface(shape = RoundedCornerShape(50), color = Color(0xFFE0F2FE)) {
                        Text(
                            "Experiment ${floatIdx + 1} / ${FLOAT_EXPERIMENTS.size}",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF0369A1),
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
                        )
                    }

                    Text(
                        "Does ${floatItem.name} Float or Sink?",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF0F172A),
                        textAlign = TextAlign.Center
                    )

                    val offsetDp by animateDpAsState(
                        targetValue = when {
                            floatGuess == null -> 14.dp
                            floatItem.floats -> 22.dp
                            else -> 98.dp
                        },
                        label = "floatPos"
                    )

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(165.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .border(3.dp, Color(0xFF38BDF8), RoundedCornerShape(22.dp))
                            .background(Brush.verticalGradient(listOf(Color(0xFFE0F2FE), Color(0xFF7DD3FC), Color(0xFF0284C7))))
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 48.dp)
                                .height(2.dp)
                                .background(Color.White.copy(alpha = 0.7f))
                        )
                        Text(
                            floatItem.emoji,
                            fontSize = 52.sp,
                            modifier = Modifier
                                .align(Alignment.TopCenter)
                                .offset(y = offsetDp)
                        )
                    }

                    if (floatGuess == null) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Button(
                                onClick = {
                                    floatGuess = true
                                    if (floatItem.floats) {
                                        floatStreak++
                                        val reward = if (floatStreak >= 3) 5 else 3
                                        soundManager.playCelebration()
                                        voiceOver.speak("Awesome! ${floatItem.fact}")
                                        onReward(reward)
                                    } else {
                                        floatStreak = 0
                                        soundManager.playBoing()
                                        voiceOver.speak("Good try! ${floatItem.fact}")
                                    }
                                },
                                modifier = Modifier.weight(1f).height(50.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0EA5E9))
                            ) {
                                Text("🛟 Floats!", fontWeight = FontWeight.Black)
                            }
                            Button(
                                onClick = {
                                    floatGuess = false
                                    if (!floatItem.floats) {
                                        floatStreak++
                                        val reward = if (floatStreak >= 3) 5 else 3
                                        soundManager.playCelebration()
                                        voiceOver.speak("Awesome! ${floatItem.fact}")
                                        onReward(reward)
                                    } else {
                                        floatStreak = 0
                                        soundManager.playBoing()
                                        voiceOver.speak("Good try! ${floatItem.fact}")
                                    }
                                },
                                modifier = Modifier.weight(1f).height(50.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF6366F1))
                            ) {
                                Text("⚓ Sinks!", fontWeight = FontWeight.Black)
                            }
                        }
                    } else {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = if (floatGuess == floatItem.floats) Color(0xFFECFDF5) else Color(0xFFFFFBEB),
                            border = BorderStroke(1.5.dp, Color(0xFF6EE7B7))
                        ) {
                            Text(
                                floatItem.fact,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF065F46),
                                textAlign = TextAlign.Center,
                                modifier = Modifier.fillMaxWidth().padding(10.dp)
                            )
                        }
                        Button(
                            onClick = {
                                soundManager.playPop()
                                floatIdx = (floatIdx + 1) % FLOAT_EXPERIMENTS.size
                                floatGuess = null
                            },
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7))
                        ) {
                            Text("Next Experiment ➡️", fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }

        // TAB 3: ECO & HEALTHY SORT
        if (activeTab == "eco") {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = Color.White,
                border = BorderStroke(3.dp, Color(0xFF5EEAD4)),
                shadowElevation = 4.dp
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(shape = RoundedCornerShape(50), color = Color(0xFFCCFBF1)) {
                            Text(
                                "Item ${ecoIdx + 1} / ${ECO_SORT_ITEMS.size}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF0F766E),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                        IconButton(onClick = {
                            voiceOver.speak("Where does ${ecoItem.name} go? Healthy Food, Recycle, or Compost?")
                        }) {
                            Icon(Icons.Default.VolumeUp, contentDescription = "Hear", tint = Color(0xFF0F766E))
                        }
                    }

                    Surface(
                        modifier = Modifier.size(104.dp),
                        shape = RoundedCornerShape(24.dp),
                        color = Color(0xFFF0FDFA),
                        border = BorderStroke(2.dp, Color(0xFF5EEAD4))
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(ecoItem.emoji, fontSize = 54.sp)
                        }
                    }
                    Text(ecoItem.name, fontSize = 19.sp, fontWeight = FontWeight.Black, color = Color(0xFF0F172A))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf(
                            Triple("healthy", "🥗\nHealthy", Color(0xFF10B981)),
                            Triple("recycle", "♻️\nRecycle", Color(0xFF0EA5E9)),
                            Triple("compost", "🌿\nCompost", Color(0xFFF59E0B))
                        ).forEach { (binId, label, binColor) ->
                            val isChosenCorrect = ecoPickedBin == binId && ecoResult == "correct"
                            val isChosenWrong = ecoPickedBin == binId && ecoResult == "wrong"
                            Button(
                                onClick = {
                                    if (ecoResult == "correct") return@Button
                                    ecoPickedBin = binId
                                    if (binId == ecoItem.bin) {
                                        ecoResult = "correct"
                                        ecoStreak++
                                        val reward = if (ecoStreak >= 3) 5 else 3
                                        soundManager.playCelebration()
                                        voiceOver.speak("Great sorting! ${ecoItem.tip}")
                                        onReward(reward)
                                    } else {
                                        ecoResult = "wrong"
                                        ecoStreak = 0
                                        soundManager.playBoing()
                                        voiceOver.speak("Try another bin for ${ecoItem.name}!")
                                    }
                                },
                                modifier = Modifier.weight(1f).height(66.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = when {
                                        isChosenCorrect -> binColor
                                        isChosenWrong -> Color(0xFFFEE2E2)
                                        else -> Color(0xFFF8FAFC)
                                    },
                                    contentColor = if (isChosenCorrect) Color.White else Color(0xFF0F172A)
                                ),
                                border = BorderStroke(2.dp, binColor.copy(alpha = 0.5f)),
                                contentPadding = PaddingValues(4.dp)
                            ) {
                                Text(label, textAlign = TextAlign.Center, fontSize = 11.sp, fontWeight = FontWeight.Black)
                            }
                        }
                    }

                    if (ecoResult == "correct") {
                        Surface(shape = RoundedCornerShape(14.dp), color = Color(0xFFECFDF5)) {
                            Text(
                                "🌟 ${ecoItem.tip}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF065F46),
                                textAlign = TextAlign.Center,
                                modifier = Modifier.fillMaxWidth().padding(10.dp)
                            )
                        }
                        Button(
                            onClick = {
                                soundManager.playPop()
                                ecoIdx = (ecoIdx + 1) % ECO_SORT_ITEMS.size
                                ecoResult = null
                                ecoPickedBin = null
                            },
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0F766E))
                        ) {
                            Text("Sort Next Item ➡️", fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }
    }
}
