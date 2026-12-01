package com.kids.coloring.learning.ui.screens

import android.content.Context
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin

// -----------------------------------------------------------------------------
// 1. DATA MODELS & COMPLETE 17 SHAPES + 11 COLORS (Matching Screenshots 223-256)
// -----------------------------------------------------------------------------

data class ShapeItem(
    val id: String,
    val name: String,
    val category: String, // "2D" or "3D"
    val defaultColor: Color,
    val description: String,
    val realWorldExample: String,
    val icon: String,
    val shapeType: String
)

val COMPLETE_17_SHAPES: List<ShapeItem> = listOf(
    ShapeItem("circle", "Circle", "2D", Color(0xFFEF4444), "Round and smooth with no straight sides or corners.", "A rolling bicycle wheel or tasty pizza!", "🍕", "circle"),
    ShapeItem("square", "Square", "2D", Color(0xFF3B82F6), "4 equal straight sides and 4 square corners.", "A board game box or picture frame!", "📦", "square"),
    ShapeItem("triangle", "Triangle", "2D", Color(0xFFF97316), "3 straight sides and 3 pointy corners.", "A crunchy tortilla chip or slice of pie!", "📐", "triangle"),
    ShapeItem("rectangle", "Rectangle", "2D", Color(0xFF22C55E), "2 long sides and 2 short sides with 4 corners.", "A classroom door or smartphone!", "🚪", "rectangle"),
    ShapeItem("oval", "Oval", "2D", Color(0xFFA855F7), "An elongated round shape like a stretched circle.", "A fresh bird egg or shiny mirror!", "🥚", "oval"),
    ShapeItem("star", "Star", "2D", Color(0xFFEAB308), "5 sparkling points shining bright.", "Twinkling stars in the night sky!", "⭐", "star"),
    ShapeItem("heart", "Heart", "2D", Color(0xFFEC4899), "A loving shape with two curves and a bottom point.", "A loving Valentine card!", "💖", "heart"),
    ShapeItem("diamond", "Diamond", "2D", Color(0xFF06B6D4), "A rhombus with 4 equal tilted sides.", "A flying kite or shiny gemstone!", "💎", "diamond"),
    ShapeItem("pentagon", "Pentagon", "2D", Color(0xFF14B8A6), "A 5-sided polygon like a little house.", "Patches on a classic soccer ball!", "⚽", "pentagon"),
    ShapeItem("hexagon", "Hexagon", "2D", Color(0xFFF59E0B), "A 6-sided polygon with symmetrical angles.", "Honeycomb cells built by honeybees!", "🍯", "hexagon"),
    ShapeItem("octagon", "Octagon", "2D", Color(0xFFDC2626), "An 8-sided polygon.", "A red STOP sign on the street!", "🛑", "octagon"),
    ShapeItem("crescent", "Crescent", "2D", Color(0xFF6366F1), "A curved sliver shape.", "The smiling crescent moon in the night sky!", "🌙", "crescent"),
    ShapeItem("semicircle", "Semicircle", "2D", Color(0xFF84CC16), "Half of a full round circle.", "A colorful rainbow arc!", "🌈", "semicircle"),
    ShapeItem("cube", "Cube", "3D", Color(0xFF0284C7), "A 3D solid with 6 identical square faces.", "A toy block, Rubik cube, or ice cube!", "🧊", "cube"),
    ShapeItem("sphere", "Sphere", "3D", Color(0xFF10B981), "A perfectly round 3D ball.", "Planet Earth or a basketball!", "🌍", "sphere"),
    ShapeItem("cone", "Cone", "3D", Color(0xFFD97706), "A circular base tapering up to a sharp tip.", "A birthday party hat or ice cream cone!", "🍦", "cone"),
    ShapeItem("cylinder", "Cylinder", "3D", Color(0xFFF43F5E), "Two parallel circular bases connected by curved wall.", "A soda can or wooden drum!", "🥫", "cylinder")
)

data class ColorItem(
    val name: String,
    val color: Color,
    val example1: String,
    val example2: String
)

val COMPLETE_11_COLORS: List<ColorItem> = listOf(
    ColorItem("Red", Color(0xFFEF4444), "🍎 Apple", "🍓 Strawberry"),
    ColorItem("Blue", Color(0xFF3B82F6), "🌊 Ocean", "🫐 Blueberry"),
    ColorItem("Yellow", Color(0xFFEAB308), "☀️ Sun", "🍌 Banana"),
    ColorItem("Green", Color(0xFF22C55E), "🐸 Frog", "🍃 Leaf"),
    ColorItem("Orange", Color(0xFFF97316), "🍊 Orange", "🥕 Carrot"),
    ColorItem("Purple", Color(0xFFA855F7), "🍇 Grapes", "🍆 Eggplant"),
    ColorItem("Pink", Color(0xFFEC4899), "🦩 Flamingo", "🌸 Blossom"),
    ColorItem("Brown", Color(0xFF78350F), "🐻 Bear", "🪵 Wood"),
    ColorItem("Black", Color(0xFF1E293B), "🐈‍⬛ Black Cat", "🛞 Tire"),
    ColorItem("White", Color(0xFFF8FAFC), "☁️ Cloud", "⛄ Snowman"),
    ColorItem("Grey", Color(0xFF64748B), "🐘 Elephant", "🦭 Seal")
)

// -----------------------------------------------------------------------------
// 2. MAIN COMPOSABLE SCREEN (Compatible with ShapesColorsScreen & ShapesAndColorsScreen)
// -----------------------------------------------------------------------------

@Composable
fun ShapesColorsScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {},
    showTopBar: Boolean = false
) {
    ShapesAndColorsScreen(onBack = onBack, onReward = onReward, showTopBar = showTopBar)
}

@Composable
fun ShapesAndColorsScreen(
    onBack: () -> Unit = {},
    onReward: (Int) -> Unit = {},
    showTopBar: Boolean = false
) {
    val context = LocalContext.current
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val sounds = remember { SoundManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    // 4 Modes: "shapes", "colors", "mix", "quiz" (Matching Screenshot 223, 224, 225, 256)
    var activeTab by remember { mutableStateOf("shapes") }
    var shapeIndex by remember { mutableIntStateOf(0) }
    val currentShape = COMPLETE_17_SHAPES[shapeIndex]

    // Active Custom Fill Color for Mode 1
    var shapeCustomColor by remember { mutableStateOf<Color?>(null) }

    // Mode 3: Virtual Color Mixing Lab State
    var beakerAColor by remember { mutableStateOf(Color(0xFFEF4444)) } // Red
    var beakerBColor by remember { mutableStateOf(Color(0xFFEAB308)) } // Yellow

    // Mode 4: Find Shape Quiz State
    var quizTarget by remember { mutableStateOf(COMPLETE_17_SHAPES[6]) } // Heart
    var quizOptions by remember { mutableStateOf<List<ShapeItem>>(emptyList()) }
    var quizFeedback by remember { mutableStateOf<String?>(null) }

    // Header Stars & Streak
    var totalStars by remember { mutableIntStateOf(80) }
    var streakDays by remember { mutableIntStateOf(1) }

    fun loadNewQuizQuestion() {
        val target = COMPLETE_17_SHAPES.random()
        val others = COMPLETE_17_SHAPES.filter { it.id != target.id }.shuffled().take(3)
        quizTarget = target
        quizOptions = (others + target).shuffled()
        quizFeedback = null
        voiceOver.speak("Can you find the ${target.name}?")
    }

    LaunchedEffect(activeTab) {
        if (activeTab == "quiz" && quizOptions.isEmpty()) {
            loadNewQuizQuestion()
        }
        if (activeTab == "shapes") {
            delay(200)
            voiceOver.speak("${currentShape.name}! ${currentShape.description}")
        }
    }

    LaunchedEffect(shapeIndex) {
        shapeCustomColor = null
        if (activeTab == "shapes") {
            delay(200)
            voiceOver.speak("${currentShape.name}! ${currentShape.description}")
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFFBEB)) // Warm buttery background matching web
    ) {
        // ---------------------------------------------------------------------
        // 1. TOP APP BAR (Optional for standalone preview)
        // ---------------------------------------------------------------------
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFFFD65A))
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
                    text = "Shapes & Colors",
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
                                voiceOver.speak("${currentShape.name}! ${currentShape.description}")
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.VolumeUp,
                            contentDescription = "Sound",
                            tint = Color(0xFF059669),
                            modifier = Modifier.size(18.dp)
                        )
                    }

                    // Parents Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xFF73DDB3))
                            .padding(horizontal = 10.dp, vertical = 5.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(Icons.Default.Shield, contentDescription = null, tint = Color(0xFF065F46), modifier = Modifier.size(14.dp))
                            Text(text = "Parents", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF065F46))
                        }
                    }
                }
            }
        }
        }

        // ---------------------------------------------------------------------
        // 2. SUB-HEADER 4 MODE TABS (17 Shapes, Learn Colors, Mix Colors, Find Shape)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                val modeTabs = listOf(
                    Triple("shapes", "🔺", "17 Shapes"),
                    Triple("colors", "🎨", "Learn Colors"),
                    Triple("mix", "🧪", "Mix Colors"),
                    Triple("quiz", "❓", "Find Shape")
                )

                modeTabs.forEach { (tabId, icon, label) ->
                    val isSelected = activeTab == tabId
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(if (isSelected) Color(0xFFB9A2FF) else Color.White)
                            .border(
                                width = if (isSelected) 2.dp else 1.dp,
                                color = if (isSelected) Color(0xFF8A68F0) else Color(0xFFE2E8F0),
                                shape = RoundedCornerShape(16.dp)
                            )
                            .shadow(if (isSelected) 2.dp else 0.dp, RoundedCornerShape(16.dp))
                            .clickable {
                                sounds.playPop()
                                activeTab = tabId
                            }
                            .padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(text = icon, fontSize = 13.sp)
                            Text(
                                text = label,
                                fontWeight = FontWeight.Black,
                                fontSize = 10.sp,
                                color = if (isSelected) Color.White else Color(0xFF475569),
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 3. CENTER MAIN DISPLAY CARD (Holding Tab Content)
        // ---------------------------------------------------------------------
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 14.dp, vertical = 4.dp),
            contentAlignment = Alignment.Center
        ) {
            when (activeTab) {
                // -------------------------------------------------------------
                // TAB 1: 17 SHAPES (Matching Screenshot 223)
                // -------------------------------------------------------------
                "shapes" -> {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(32.dp))
                            .background(Color.White)
                            .border(3.5.dp, Color(0xFFDDD6FE), RoundedCornerShape(32.dp))
                            .shadow(3.dp, RoundedCornerShape(32.dp))
                            .padding(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            // Top Tag & Speaker
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(Color(0xFFF3E8FF))
                                        .padding(horizontal = 10.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = "${currentShape.category} Shape (${shapeIndex + 1} of 17)",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFF6B21A8)
                                    )
                                }

                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFFEF3C7))
                                        .border(1.5.dp, Color(0xFFFDE047), CircleShape)
                                        .clickable {
                                            sounds.playPop()
                                            voiceOver.speak("${currentShape.name}! ${currentShape.description}")
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = null, tint = Color(0xFFB45309), modifier = Modifier.size(18.dp))
                                }
                            }

                            // Shape Display Box with Cute Face
                            Box(
                                modifier = Modifier
                                    .size(140.dp)
                                    .clip(RoundedCornerShape(24.dp))
                                    .background(Color(0xFFFAF5FF))
                                    .border(2.dp, Color(0xFFEDE9FE), RoundedCornerShape(24.dp))
                                    .clickable {
                                        sounds.playPop()
                                        voiceOver.speak(currentShape.name)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Canvas(modifier = Modifier.size(105.dp)) {
                                    drawCuteShape(
                                        shapeType = currentShape.shapeType,
                                        fillColor = shapeCustomColor ?: currentShape.defaultColor,
                                        size = size
                                    )
                                }
                            }

                            // Shape Title
                            Text(
                                text = currentShape.name,
                                fontWeight = FontWeight.Black,
                                fontSize = 22.sp,
                                color = Color(0xFF1E293B)
                            )

                            // Description
                            Text(
                                text = currentShape.description,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B),
                                textAlign = TextAlign.Center
                            )

                            // Real World Example Card
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFFFFBEB))
                                    .border(1.dp, Color(0xFFFDE68A), RoundedCornerShape(16.dp))
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(text = currentShape.icon, fontSize = 16.sp)
                                    Text(
                                        text = "Real World: ${currentShape.realWorldExample}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color(0xFF78350F)
                                    )
                                }
                            }

                            // Tap To Color Palette
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = "Tap a color to fill this shape:",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF64748B)
                                )

                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    listOf(
                                        Color(0xFFEF4444), Color(0xFF3B82F6), Color(0xFF22C55E), Color(0xFFEAB308),
                                        Color(0xFFF97316), Color(0xFFA855F7), Color(0xFFEC4899), Color(0xFF06B6D4)
                                    ).forEach { col ->
                                        Box(
                                            modifier = Modifier
                                                .size(24.dp)
                                                .clip(CircleShape)
                                                .background(col)
                                                .border(1.5.dp, Color.White, CircleShape)
                                                .shadow(1.dp, CircleShape)
                                                .clickable {
                                                    sounds.playBloop()
                                                    shapeCustomColor = col
                                                    totalStars += 1
                                                    onReward(1)
                                                }
                                        )
                                    }

                                    // Reset color icon
                                    Box(
                                        modifier = Modifier
                                            .size(24.dp)
                                            .clip(CircleShape)
                                            .background(Color(0xFFF1F5F9))
                                            .clickable {
                                                sounds.playPop()
                                                shapeCustomColor = null
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(14.dp))
                                    }
                                }
                            }

                            // Navigation Row: Previous Shape, 1/17, Next Shape
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(top = 4.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Button(
                                    onClick = {
                                        if (shapeIndex > 0) shapeIndex--
                                        else shapeIndex = COMPLETE_17_SHAPES.size - 1
                                        sounds.playPop()
                                    },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = Color(0xFFF3E8FF),
                                        contentColor = Color(0xFF581C87)
                                    ),
                                    shape = RoundedCornerShape(14.dp),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Icon(Icons.Default.ChevronLeft, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Text(text = "Previous Shape", fontWeight = FontWeight.Black, fontSize = 11.sp)
                                    }
                                }

                                Text(
                                    text = "${shapeIndex + 1} / 17",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF6B21A8)
                                )

                                Button(
                                    onClick = {
                                        shapeIndex = (shapeIndex + 1) % COMPLETE_17_SHAPES.size
                                        sounds.playPop()
                                    },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = Color(0xFF8B5CF6),
                                        contentColor = Color.White
                                    ),
                                    shape = RoundedCornerShape(14.dp),
                                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text(text = "Next Shape", fontWeight = FontWeight.Black, fontSize = 11.sp)
                                        Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(12.dp))
                                        Icon(Icons.Default.ChevronRight, contentDescription = null, modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 2: LEARN COLORS (Matching Screenshot 224)
                // -------------------------------------------------------------
                "colors" -> {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(32.dp))
                            .background(Color.White)
                            .border(3.5.dp, Color(0xFFDDD6FE), RoundedCornerShape(32.dp))
                            .shadow(3.dp, RoundedCornerShape(32.dp))
                            .padding(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxSize(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = "Explore 11 Beautiful Colors",
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp,
                                color = Color(0xFF1E293B)
                            )

                            // 2-Column Grid of 11 Color Cards
                            LazyVerticalGrid(
                                columns = GridCells.Fixed(2),
                                modifier = Modifier.fillMaxSize(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                itemsIndexed(COMPLETE_11_COLORS) { _, col ->
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(16.dp))
                                            .background(Color(0xFFF8FAFC))
                                            .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(16.dp))
                                            .clickable {
                                                sounds.playPop()
                                                voiceOver.speak("${col.name}! ${col.example1} and ${col.example2} are ${col.name}!")
                                            }
                                            .padding(10.dp)
                                    ) {
                                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                            Row(
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                                            ) {
                                                Box(
                                                    modifier = Modifier
                                                        .size(22.dp)
                                                        .clip(CircleShape)
                                                        .background(col.color)
                                                        .border(1.dp, Color(0xFFCBD5E1), CircleShape)
                                                )
                                                Text(
                                                    text = col.name,
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 13.sp,
                                                    color = Color(0xFF1E293B)
                                                )
                                            }
                                            Text(
                                                text = "${col.example1} • ${col.example2}",
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 9.sp,
                                                color = Color(0xFF64748B),
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 3: VIRTUAL COLOR MIXING LAB (Matching Screenshot 225)
                // -------------------------------------------------------------
                "mix" -> {
                    val mixedResult = getMixedColorResult(beakerAColor, beakerBColor)

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(32.dp))
                            .background(Color.White)
                            .border(3.5.dp, Color(0xFFDDD6FE), RoundedCornerShape(32.dp))
                            .shadow(3.dp, RoundedCornerShape(32.dp))
                            .padding(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                text = "🧪 Virtual Color Mixing Lab",
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp,
                                color = Color(0xFF1E293B)
                            )
                            Text(
                                text = "Pick two colors to pour together and discover what new color they create!",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B),
                                textAlign = TextAlign.Center
                            )

                            // Beakers Row: [Beaker A] + [Beaker B] = [Result Beaker]
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                // Beaker A
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(56.dp, 70.dp)
                                            .clip(RoundedCornerShape(bottomStart = 20.dp, bottomEnd = 20.dp))
                                            .background(beakerAColor)
                                            .border(3.5.dp, Color(0xFF1E293B), RoundedCornerShape(bottomStart = 20.dp, bottomEnd = 20.dp)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = "A", fontWeight = FontWeight.Black, fontSize = 22.sp, color = Color.White)
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        listOf(Color(0xFFEF4444), Color(0xFF3B82F6), Color(0xFFEAB308), Color(0xFFF8FAFC)).forEach { col ->
                                            Box(
                                                modifier = Modifier
                                                    .size(16.dp)
                                                    .clip(CircleShape)
                                                    .background(col)
                                                    .border(1.dp, Color(0xFFCBD5E1), CircleShape)
                                                    .clickable {
                                                        sounds.playTap()
                                                        beakerAColor = col
                                                    }
                                            )
                                        }
                                    }
                                }

                                Text(text = "+", fontSize = 24.sp, fontWeight = FontWeight.Black, color = Color(0xFF7E22CE), modifier = Modifier.padding(horizontal = 8.dp))

                                // Beaker B
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(56.dp, 70.dp)
                                            .clip(RoundedCornerShape(bottomStart = 20.dp, bottomEnd = 20.dp))
                                            .background(beakerBColor)
                                            .border(3.5.dp, Color(0xFF1E293B), RoundedCornerShape(bottomStart = 20.dp, bottomEnd = 20.dp)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = "B", fontWeight = FontWeight.Black, fontSize = 22.sp, color = Color.White)
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        listOf(Color(0xFFEAB308), Color(0xFF3B82F6), Color(0xFFEF4444), Color(0xFFF8FAFC)).forEach { col ->
                                            Box(
                                                modifier = Modifier
                                                    .size(16.dp)
                                                    .clip(CircleShape)
                                                    .background(col)
                                                    .border(1.dp, Color(0xFFCBD5E1), CircleShape)
                                                    .clickable {
                                                        sounds.playTap()
                                                        beakerBColor = col
                                                    }
                                            )
                                        }
                                    }
                                }

                                Text(text = "=", fontSize = 24.sp, fontWeight = FontWeight.Black, color = Color(0xFF7E22CE), modifier = Modifier.padding(horizontal = 8.dp))

                                // Result Beaker
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(68.dp, 84.dp)
                                            .clip(RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp))
                                            .background(mixedResult.second)
                                            .border(4.dp, Color(0xFF1E293B), RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(text = "✨", fontSize = 26.sp)
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = mixedResult.first,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 12.sp,
                                        color = Color(0xFF581C87)
                                    )
                                }
                            }

                            // Listen to Result Button
                            Button(
                                onClick = {
                                    sounds.playFanfare()
                                    voiceOver.speak("Mixing creates ${mixedResult.first}!")
                                    totalStars += 2
                                    onReward(2)
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFF8B5CF6),
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(16.dp),
                                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text(text = "Listen to Result", fontWeight = FontWeight.Black, fontSize = 12.sp)
                                    Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }

                // -------------------------------------------------------------
                // TAB 4: FIND THE SHAPE QUIZ (Matching Screenshot 256)
                // -------------------------------------------------------------
                "quiz" -> {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(32.dp))
                            .background(Color.White)
                            .border(3.5.dp, Color(0xFFDDD6FE), RoundedCornerShape(32.dp))
                            .shadow(3.dp, RoundedCornerShape(32.dp))
                            .padding(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = "Can you find the: ",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 16.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Text(
                                    text = "${quizTarget.name}?",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 17.sp,
                                    color = Color(0xFF8B5CF6)
                                )
                            }

                            // 2x2 Grid of 4 Large Shape Cards
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                val chunked = quizOptions.chunked(2)
                                chunked.forEach { rowOptions ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        rowOptions.forEach { opt ->
                                            Box(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(20.dp))
                                                    .background(Color(0xFFFAF5FF))
                                                    .border(2.dp, Color(0xFFEDE9FE), RoundedCornerShape(20.dp))
                                                    .clickable {
                                                        if (opt.id == quizTarget.id) {
                                                            sounds.playFanfare()
                                                            totalStars += 3
                                                            onReward(3)
                                                            quizFeedback = "correct"
                                                            voiceOver.speak("Correct! You found the ${opt.name}!")
                                                            scope.launch {
                                                                delay(1400)
                                                                loadNewQuizQuestion()
                                                            }
                                                        } else {
                                                            sounds.playBoing()
                                                            quizFeedback = "wrong"
                                                            voiceOver.speak("That is the ${opt.name}. Try again!")
                                                        }
                                                    }
                                                    .padding(vertical = 12.dp),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Column(
                                                    horizontalAlignment = Alignment.CenterHorizontally,
                                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                                ) {
                                                    Canvas(modifier = Modifier.size(52.dp)) {
                                                        drawCuteShape(
                                                            shapeType = opt.shapeType,
                                                            fillColor = opt.defaultColor,
                                                            size = size
                                                        )
                                                    }
                                                    Text(
                                                        text = opt.name,
                                                        fontWeight = FontWeight.Black,
                                                        fontSize = 12.sp,
                                                        color = Color(0xFF1E293B)
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }

                            // Feedback Alert
                            if (quizFeedback == "correct") {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0xFFD1FAE5))
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = "Super Job! That is the ${quizTarget.name}! ⭐ +3",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFF065F46)
                                    )
                                }
                            } else if (quizFeedback == "wrong") {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0xFFFFE4E6))
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = "Keep looking! You can do it!",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 11.sp,
                                        color = Color(0xFF9F1239)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        // 4. BOTTOM 17 SHAPES CAROUSEL TRAY (When in Shapes Mode)
        // ---------------------------------------------------------------------
        if (activeTab == "shapes") {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 6.dp)
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color.White.copy(alpha = 0.95f))
                    .border(1.dp, Color(0xFFDDD6FE), RoundedCornerShape(18.dp))
                    .padding(6.dp)
            ) {
                LazyRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    itemsIndexed(COMPLETE_17_SHAPES) { idx, shape ->
                        val isSelected = shapeIndex == idx
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) Color(0xFF8B5CF6) else Color(0xFFF1F5F9))
                                .clickable {
                                    sounds.playPop()
                                    shapeIndex = idx
                                }
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(text = shape.icon, fontSize = 12.sp)
                                Text(
                                    text = shape.name,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = if (isSelected) Color.White else Color(0xFF475569)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 3. COLOR MIXING HELPER
// -----------------------------------------------------------------------------

fun getMixedColorResult(a: Color, b: Color): Pair<String, Color> {
    val hexA = a.toHex()
    val hexB = b.toHex()

    return when {
        (hexA.contains("EF4444") && hexB.contains("EAB308")) || (hexB.contains("EF4444") && hexA.contains("EAB308")) ->
            Pair("Orange", Color(0xFFF97316))
        (hexA.contains("3B82F6") && hexB.contains("EAB308")) || (hexB.contains("3B82F6") && hexA.contains("EAB308")) ->
            Pair("Green", Color(0xFF22C55E))
        (hexA.contains("EF4444") && hexB.contains("3B82F6")) || (hexB.contains("EF4444") && hexA.contains("3B82F6")) ->
            Pair("Purple", Color(0xFFA855F7))
        (hexA.contains("EF4444") && hexB.contains("F8FAFC")) || (hexB.contains("EF4444") && hexA.contains("F8FAFC")) ->
            Pair("Pink", Color(0xFFF472B6))
        (hexA.contains("3B82F6") && hexB.contains("F8FAFC")) || (hexB.contains("3B82F6") && hexA.contains("F8FAFC")) ->
            Pair("Sky Blue", Color(0xFF38BDF8))
        else ->
            Pair("Magic Blend", Color(0xFF8B5CF6))
    }
}

fun Color.toHex(): String = "%02X%02X%02X".format(
    (red * 255).toInt(),
    (green * 255).toInt(),
    (blue * 255).toInt()
)

// -----------------------------------------------------------------------------
// 4. VECTOR DRAWING ENGINE FOR 17 SHAPES (With Cute Eyes & Smile)
// -----------------------------------------------------------------------------

fun DrawScope.drawCuteShape(
    shapeType: String,
    fillColor: Color,
    size: Size
) {
    val w = size.width
    val h = size.height
    val strokeColor = Color(0xFF1E293B)
    val strokeWidth = 3.5.dp.toPx()

    when (shapeType) {
        "circle" -> {
            drawCircle(fillColor, radius = w * 0.42f, center = Offset(w * 0.5f, h * 0.5f))
            drawCircle(strokeColor, radius = w * 0.42f, center = Offset(w * 0.5f, h * 0.5f), style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.22f)
        }

        "square" -> {
            drawRoundRect(fillColor, topLeft = Offset(w * 0.12f, h * 0.12f), size = Size(w * 0.76f, h * 0.76f), cornerRadius = CornerRadius(16f, 16f))
            drawRoundRect(strokeColor, topLeft = Offset(w * 0.12f, h * 0.12f), size = Size(w * 0.76f, h * 0.76f), cornerRadius = CornerRadius(16f, 16f), style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.22f)
        }

        "triangle" -> {
            val p = Path().apply {
                moveTo(w * 0.5f, h * 0.12f)
                lineTo(w * 0.88f, h * 0.85f)
                lineTo(w * 0.12f, h * 0.85f)
                close()
            }
            drawPath(p, fillColor)
            drawPath(p, strokeColor, style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.58f, w * 0.16f)
        }

        "rectangle" -> {
            drawRoundRect(fillColor, topLeft = Offset(w * 0.08f, h * 0.22f), size = Size(w * 0.84f, h * 0.56f), cornerRadius = CornerRadius(14f, 14f))
            drawRoundRect(strokeColor, topLeft = Offset(w * 0.08f, h * 0.22f), size = Size(w * 0.84f, h * 0.56f), cornerRadius = CornerRadius(14f, 14f), style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.22f)
        }

        "oval" -> {
            drawOval(fillColor, topLeft = Offset(w * 0.14f, h * 0.06f), size = Size(w * 0.72f, h * 0.88f))
            drawOval(strokeColor, topLeft = Offset(w * 0.14f, h * 0.06f), size = Size(w * 0.72f, h * 0.88f), style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.20f)
        }

        "star" -> {
            val p = Path()
            val points = 5
            val outerR = w * 0.44f
            val innerR = w * 0.20f
            val cx = w * 0.5f
            val cy = h * 0.52f

            for (i in 0 until points * 2) {
                val r = if (i % 2 == 0) outerR else innerR
                val angle = (i * Math.PI / points) - (Math.PI / 2)
                val x = (cx + r * cos(angle)).toFloat()
                val y = (cy + r * sin(angle)).toFloat()
                if (i == 0) p.moveTo(x, y) else p.lineTo(x, y)
            }
            p.close()
            drawPath(p, fillColor)
            drawPath(p, strokeColor, style = Stroke(strokeWidth))
            drawCuteFace(cx, cy, w * 0.15f)
        }

        "heart" -> {
            val p = Path().apply {
                moveTo(w * 0.5f, h * 0.82f)
                cubicTo(w * 0.15f, h * 0.55f, w * 0.05f, h * 0.25f, w * 0.25f, h * 0.12f)
                cubicTo(w * 0.42f, h * 0.05f, w * 0.5f, h * 0.22f, w * 0.5f, h * 0.25f)
                cubicTo(w * 0.5f, h * 0.22f, w * 0.58f, h * 0.05f, w * 0.75f, h * 0.12f)
                cubicTo(w * 0.95f, h * 0.25f, w * 0.85f, h * 0.55f, w * 0.5f, h * 0.82f)
                close()
            }
            drawPath(p, fillColor)
            drawPath(p, strokeColor, style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.44f, w * 0.18f)
        }

        "diamond" -> {
            val p = Path().apply {
                moveTo(w * 0.5f, h * 0.08f)
                lineTo(w * 0.90f, h * 0.5f)
                lineTo(w * 0.5f, h * 0.92f)
                lineTo(w * 0.10f, h * 0.5f)
                close()
            }
            drawPath(p, fillColor)
            drawPath(p, strokeColor, style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.18f)
        }

        "crescent" -> {
            val p = Path().apply {
                moveTo(w * 0.5f, h * 0.1f)
                quadraticBezierTo(w * 0.05f, h * 0.45f, w * 0.45f, h * 0.88f)
                quadraticBezierTo(w * 0.25f, h * 0.48f, w * 0.5f, h * 0.1f)
                close()
            }
            drawPath(p, fillColor)
            drawPath(p, strokeColor, style = Stroke(strokeWidth))
            drawCuteFace(w * 0.38f, h * 0.5f, w * 0.14f)
        }

        else -> {
            // General Polygonal / Geometric Shape
            drawCircle(fillColor, radius = w * 0.40f, center = Offset(w * 0.5f, h * 0.5f))
            drawCircle(strokeColor, radius = w * 0.40f, center = Offset(w * 0.5f, h * 0.5f), style = Stroke(strokeWidth))
            drawCuteFace(w * 0.5f, h * 0.5f, w * 0.20f)
        }
    }
}

fun DrawScope.drawCuteFace(cx: Float, cy: Float, eyeDistance: Float) {
    val eyeColor = Color(0xFF1E293B)
    val eyeR = 3.5.dp.toPx()

    // 2 Cute Eyes
    drawCircle(eyeColor, radius = eyeR, center = Offset(cx - eyeDistance * 0.6f, cy - 4f))
    drawCircle(eyeColor, radius = eyeR, center = Offset(cx + eyeDistance * 0.6f, cy - 4f))

    // Sweet Smile
    val mouthPath = Path().apply {
        moveTo(cx - eyeDistance * 0.45f, cy + 8f)
        quadraticBezierTo(cx, cy + 18f, cx + eyeDistance * 0.45f, cy + 8f)
    }
    drawPath(mouthPath, eyeColor, style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round))
}
