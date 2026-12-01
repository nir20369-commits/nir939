package com.kids.coloring.learning.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.sound.SoundManager
import kotlin.random.Random

@Composable
fun ParentalGateDialog(
    onDismiss: () -> Unit,
    onSuccess: () -> Unit,
    pinEnabled: Boolean = false,
    configuredPin: String = "1234",
    strings: AppStrings = LocalizationManager.getStrings("en")
) {
    val context = LocalContext.current
    var mode by remember(pinEnabled) { mutableStateOf(if (pinEnabled) "pin" else "math") }

    // Math Gate State
    var numA by remember { mutableIntStateOf(Random.nextInt(4, 12)) }
    var numB by remember { mutableIntStateOf(Random.nextInt(3, 9)) }
    val correctAnswer = numA + numB
    val options = remember(numA, numB) {
        val ans = numA + numB
        val set = mutableSetOf(ans)
        while (set.size < 4) {
            val offset = listOf(-3, -2, -1, 1, 2, 3, 4).random()
            val candidate = (ans + offset).coerceAtLeast(2)
            set.add(candidate)
        }
        set.shuffled()
    }

    // PIN Gate State
    var enteredPin by remember { mutableStateOf("") }
    var hasError by remember { mutableStateOf(false) }

    fun regenerateMath() {
        numA = Random.nextInt(4, 12)
        numB = Random.nextInt(3, 9)
    }

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color(0xFFFFFDF7),
            border = BorderStroke(2.5.dp, Color(0xFF73DDB3)),
            shadowElevation = 16.dp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp)
        ) {
            Box(modifier = Modifier.padding(20.dp)) {
                // Close X button
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(Color.White)
                        .border(1.5.dp, Color(0xFFFDE68A), CircleShape)
                ) {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = strings.cancel,
                        tint = Color(0xFF475569),
                        modifier = Modifier.size(18.dp)
                    )
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    // Top Shield/Key Icon Badge
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = if (mode == "pin") Color(0xFFFEF3C7) else Color(0xFFECFDF5),
                        border = BorderStroke(
                            1.5.dp,
                            if (mode == "pin") Color(0xFFFDE68A) else Color(0xFFA7F3D0)
                        ),
                        modifier = Modifier.size(56.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (mode == "pin") Icons.Default.Key else Icons.Default.Shield,
                                contentDescription = null,
                                tint = if (mode == "pin") Color(0xFFD97706) else Color(0xFF10B981),
                                modifier = Modifier.size(28.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Lock,
                            contentDescription = null,
                            tint = Color(0xFF059669),
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = strings.grownUpsOnly,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF1E293B)
                        )
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = if (mode == "pin") strings.enterPinPrompt else strings.parentGatePrompt,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    if (mode == "pin") {
                        // 4-Digit PIN Indicators
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            repeat(4) { idx ->
                                val filled = idx < enteredPin.length
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (filled) Color(0xFFFEF3C7) else Color.White,
                                    border = BorderStroke(
                                        2.dp,
                                        if (hasError) Color(0xFFEF4444)
                                        else if (filled) Color(0xFFF59E0B)
                                        else Color(0xFFCBD5E1)
                                    ),
                                    modifier = Modifier.size(width = 48.dp, height = 52.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            text = if (filled) "●" else "",
                                            fontSize = 22.sp,
                                            fontWeight = FontWeight.Black,
                                            color = Color(0xFF1E293B)
                                        )
                                    }
                                }
                            }
                        }

                        if (hasError) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = strings.wrongPinError,
                                color = Color(0xFFDC2626),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Numeric Keypad
                        val keypadRows = listOf(
                            listOf("1", "2", "3"),
                            listOf("4", "5", "6"),
                            listOf("7", "8", "9"),
                            listOf("CLR", "0", "DEL")
                        )

                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            keypadRows.forEach { row ->
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    row.forEach { key ->
                                        Button(
                                            onClick = {
                                                SoundManager.getInstance(context).playPop()
                                                hasError = false
                                                when (key) {
                                                    "CLR" -> enteredPin = ""
                                                    "DEL" -> if (enteredPin.isNotEmpty()) {
                                                        enteredPin = enteredPin.dropLast(1)
                                                    }
                                                    else -> if (enteredPin.length < 4) {
                                                        val next = enteredPin + key
                                                        enteredPin = next
                                                        if (next.length == 4) {
                                                            if (next == configuredPin) {
                                                                SoundManager.getInstance(context).playFanfare()
                                                                onSuccess()
                                                            } else {
                                                                hasError = true
                                                                enteredPin = ""
                                                            }
                                                        }
                                                    }
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = when (key) {
                                                    "CLR", "DEL" -> Color(0xFFF1F5F9)
                                                    else -> Color(0xFF38BDF8)
                                                }
                                            ),
                                            shape = RoundedCornerShape(14.dp),
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(44.dp),
                                            contentPadding = PaddingValues(0.dp)
                                        ) {
                                            Text(
                                                text = when (key) {
                                                    "CLR" -> strings.clear
                                                    "DEL" -> "⌫"
                                                    else -> key
                                                },
                                                fontSize = if (key == "CLR") 11.sp else 17.sp,
                                                fontWeight = FontWeight.Black,
                                                color = if (key == "CLR" || key == "DEL") Color(0xFF334155) else Color.White
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        TextButton(onClick = {
                            mode = "math"
                            hasError = false
                            enteredPin = ""
                        }) {
                            Text(
                                text = strings.useMathInstead,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0284C7)
                            )
                        }
                    } else {
                        // Math Equation Box matching Screenshot 11
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = Color.White,
                            border = BorderStroke(1.5.dp, Color(0xFFA7F3D0)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "$numA  +  $numB  =  ?",
                                fontSize = 28.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF1E293B),
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(vertical = 14.dp)
                            )
                        }

                        if (hasError) {
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = strings.wrongAnswerError,
                                color = Color(0xFFDC2626),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // 2x2 Sky-Blue Multiple Choice Grid matching Screenshot 11
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            listOf(options.subList(0, 2), options.subList(2, 4)).forEach { pair ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    pair.forEach { choice ->
                                        Button(
                                            onClick = {
                                                SoundManager.getInstance(context).playPop()
                                                if (choice == correctAnswer) {
                                                    SoundManager.getInstance(context).playFanfare()
                                                    onSuccess()
                                                } else {
                                                    hasError = true
                                                    regenerateMath()
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF42C2F7)),
                                            shape = RoundedCornerShape(16.dp),
                                            elevation = ButtonDefaults.buttonElevation(defaultElevation = 4.dp),
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(50.dp)
                                        ) {
                                            Text(
                                                text = "$choice",
                                                fontSize = 19.sp,
                                                fontWeight = FontWeight.Black,
                                                color = Color.White
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        if (pinEnabled) {
                            Spacer(modifier = Modifier.height(8.dp))
                            TextButton(onClick = {
                                mode = "pin"
                                hasError = false
                            }) {
                                Text(
                                    text = "🔑 ${strings.unlockWithPin}",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFD97706)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = "COPPA-compliant security gate to protect young learners.",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }
}
