package com.kids.coloring.learning.ui.components

import android.Manifest
import android.content.pm.PackageManager
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File

@Composable
fun VoicePracticeRecorderCard(
    promptLabel: String,
    guideSpeechText: String,
    onBonusStars: (Int) -> Unit = {},
    accentColor: Color = Color(0xFF0284C7)
) {
    val context = LocalContext.current
    val soundManager = remember { SoundManager.getInstance(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }
    val scope = rememberCoroutineScope()

    var isRecording by remember { mutableStateOf(false) }
    var isPlayingMyVoice by remember { mutableStateOf(false) }
    var hasRecordedFile by remember(promptLabel) { mutableStateOf(false) }
    var recordSeconds by remember(promptLabel) { mutableIntStateOf(0) }
    var statusMsg by remember(promptLabel) { mutableStateOf<String?>(null) }

    val recordFile = remember(promptLabel) {
        File(context.cacheDir, "kids_voice_practice.m4a")
    }

    var recorderRef by remember { mutableStateOf<MediaRecorder?>(null) }
    var playerRef by remember { mutableStateOf<MediaPlayer?>(null) }
    var micAmplitude by remember { mutableFloatStateOf(0.2f) }

    fun stopRecordingSafely() {
        try {
            recorderRef?.apply {
                stop()
                release()
            }
        } catch (_: Exception) {
        } finally {
            recorderRef = null
            isRecording = false
        }
        if (recordFile.exists() && recordFile.length() > 0) {
            hasRecordedFile = true
            soundManager.playChime()
            statusMsg = "Awesome! Tap \"My Voice\" to compare with Guide!"
        }
    }

    fun startRecordingInternal() {
        try {
            if (recordFile.exists()) recordFile.delete()
            val mr = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(context)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }
            mr.setAudioSource(MediaRecorder.AudioSource.MIC)
            mr.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            mr.setOutputFile(recordFile.absolutePath)
            mr.prepare()
            mr.start()
            recorderRef = mr
            isRecording = true
            recordSeconds = 0
            statusMsg = "Say \"$promptLabel\" clearly! 🎙️"

            scope.launch {
                val startTime = System.currentTimeMillis()
                while (isRecording) {
                    delay(120L)
                    val elapsedSec = ((System.currentTimeMillis() - startTime) / 1000L).toInt()
                    recordSeconds = elapsedSec.coerceIn(0, 4)
                    val amp = try {
                        (recorderRef?.maxAmplitude ?: 0) / 18000f
                    } catch (_: Exception) {
                        0.2f
                    }
                    micAmplitude = amp.coerceIn(0.18f, 1.0f)
                    if (elapsedSec >= 4) {
                        stopRecordingSafely()
                        break
                    }
                }
            }
        } catch (_: Exception) {
            isRecording = false
            statusMsg = "Allow microphone permission to record & practice \"$promptLabel\"!"
        }
    }

    val micPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            startRecordingInternal()
        } else {
            statusMsg = "Allow microphone permission to record & play back your voice!"
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            try {
                recorderRef?.release()
                playerRef?.release()
            } catch (_: Exception) {
            }
        }
    }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color(0xFFF0F9FF),
        border = BorderStroke(1.5.dp, accentColor.copy(alpha = 0.35f)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🎙️ Voice Studio: \"$promptLabel\"",
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    color = Color(0xFF1E293B)
                )
                if (isRecording) {
                    Text(
                        text = "REC ${recordSeconds}s/4s",
                        fontWeight = FontWeight.Black,
                        fontSize = 10.sp,
                        color = Color(0xFFE11D48)
                    )
                }
            }

            if (isRecording || isPlayingMyVoice) {
                val waveTransition = rememberInfiniteTransition(label = "voiceWave")
                val barAnim by waveTransition.animateFloat(
                    initialValue = 6f,
                    targetValue = 20f,
                    animationSpec = infiniteRepeatable(
                        animation = tween(360, easing = FastOutSlowInEasing),
                        repeatMode = RepeatMode.Reverse
                    ),
                    label = "barH"
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(24.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color.White)
                        .border(1.dp, Color(0xFFBAE6FD), RoundedCornerShape(10.dp)),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    listOf(0.85f, 1.15f, 0.95f, 1.25f, 0.9f).forEachIndexed { idx, mul ->
                        val heightDp = if (isRecording) {
                            (6f + micAmplitude * 15f * mul).coerceIn(5f, 21f)
                        } else {
                            barAnim * mul
                        }
                        Box(
                            modifier = Modifier
                                .padding(horizontal = 3.dp)
                                .width(5.dp)
                                .height(heightDp.dp)
                                .clip(RoundedCornerShape(3.dp))
                                .background(if (isRecording) Color(0xFFF43F5E) else Color(0xFF10B981))
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (isRecording) "Listening live..." else "Playing your voice!",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF475569)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Button(
                    onClick = {
                        soundManager.playPop()
                        if (isRecording) {
                            stopRecordingSafely()
                        } else {
                            val granted = ContextCompat.checkSelfPermission(
                                context,
                                Manifest.permission.RECORD_AUDIO
                            ) == PackageManager.PERMISSION_GRANTED
                            if (granted) {
                                startRecordingInternal()
                            } else {
                                micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                            }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isRecording) Color(0xFFE11D48) else Color(0xFFFFE4E6),
                        contentColor = if (isRecording) Color.White else Color(0xFF9F1239)
                    ),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(
                        imageVector = if (isRecording) Icons.Default.Stop else Icons.Default.Mic,
                        contentDescription = null,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(Modifier.width(3.dp))
                    Text(if (isRecording) "Stop" else "Record", fontWeight = FontWeight.Black, fontSize = 11.sp)
                }

                Button(
                    onClick = {
                        if (!hasRecordedFile) return@Button
                        soundManager.playTap()
                        try {
                            playerRef?.release()
                            val mp = MediaPlayer().apply {
                                setDataSource(recordFile.absolutePath)
                                prepare()
                                setOnCompletionListener {
                                    isPlayingMyVoice = false
                                }
                                start()
                            }
                            playerRef = mp
                            isPlayingMyVoice = true
                        } catch (_: Exception) {
                            isPlayingMyVoice = false
                        }
                    },
                    enabled = hasRecordedFile,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFF10B981),
                        contentColor = Color.White,
                        disabledContainerColor = Color(0xFFE2E8F0),
                        disabledContentColor = Color(0xFF94A3B8)
                    ),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(3.dp))
                    Text("My Voice", fontWeight = FontWeight.Black, fontSize = 11.sp)
                }

                Button(
                    onClick = {
                        soundManager.playPop()
                        voiceOver.speak(guideSpeechText)
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFFFEF3C7),
                        contentColor = Color(0xFF92400E)
                    ),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(3.dp))
                    Text("Guide", fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
            }

            // Cheerful Voice Practice Bonus Button
            Button(
                onClick = {
                    soundManager.playFanfare()
                    onBonusStars(3)
                    statusMsg = "Super Speaking! +3 Bonus ⭐"
                    voiceOver.speak("Awesome speaking! $guideSpeechText")
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                contentPadding = PaddingValues(0.dp),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.horizontalGradient(listOf(Color(0xFF0284C7), Color(0xFF4F46E5))),
                        RoundedCornerShape(12.dp)
                    )
            ) {
                Text(
                    text = "⭐ Practiced Out Loud! Claim +3 Stars",
                    fontWeight = FontWeight.Black,
                    fontSize = 11.sp,
                    color = Color.White,
                    modifier = Modifier.padding(vertical = 8.dp)
                )
            }

            statusMsg?.let { msg ->
                Text(
                    text = msg,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF065F46),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}
