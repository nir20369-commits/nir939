package com.kids.coloring.learning.ui.screens

import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.util.Base64
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.kids.coloring.learning.data.AppDatabase
import com.kids.coloring.learning.data.CelebrationPreferences
import com.kids.coloring.learning.data.CelebrationStyle
import com.kids.coloring.learning.data.ProgressEntity
import com.kids.coloring.learning.data.SavedArtwork
import com.kids.coloring.learning.haptics.HapticManager
import com.kids.coloring.learning.localization.AppStrings
import com.kids.coloring.learning.localization.LocalizationManager
import com.kids.coloring.learning.sound.SoundManager
import com.kids.coloring.learning.ui.components.CelebrationOverlay
import com.kids.coloring.learning.ui.components.ParentalGateDialog
import com.kids.coloring.learning.voice.VoiceOverManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.*

data class AppLanguageItem(
    val code: String,
    val prefix: String,
    val label: String,
    val greeting: String
)

val APP_LANGUAGES_LIST = listOf(
    AppLanguageItem("en", "US", "English", "Hello! Welcome to Parents Zone!"),
    AppLanguageItem("hi", "IN", "हिन्दी (Hindi)", "नमस्ते! अभिभावक ज़ोन में आपका स्वागत है।"),
    AppLanguageItem("gu", "IN", "ગુજરાતી (Gujarati)", "નમસ્તે! પેરેન્ટ્સ ઝોનમાં આપનું સ્વાગત છે."),
    AppLanguageItem("bn", "IN", "বাংলা (Bengali)", "নমস্কার! পেরেন্টস জোনে আপনাকে স্বাগতম।"),
    AppLanguageItem("mr", "IN", "मराठी (Marathi)", "नमस्कार! पालक विभागात आपले स्वागत आहे."),
    AppLanguageItem("ta", "IN", "தமிழ் (Tamil)", "வணக்கம்! பெற்றோர் பகுதிக்கு வருக."),
    AppLanguageItem("te", "IN", "తెలుగు (Telugu)", "నమస్కారం! తల్లిదండ్రుల జోన్‌కు స్వాగతం."),
    AppLanguageItem("kn", "IN", "ಕನ್ನಡ (Kannada)", "ನಮಸ್ಕಾರ! ಪಾಲಕರ ವಲಯಕ್ಕೆ ಸುಸ್ವಾಗತ."),
    AppLanguageItem("ml", "IN", "മലയാളം (Malayalam)", "നമസ്കാരം! പാരന്റ്സ് സോണിലേക്ക് സ്വാഗതം."),
    AppLanguageItem("pa", "IN", "ਪੰਜਾਬੀ (Punjabi)", "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮਾਪਿਆਂ ਦੇ ਜ਼ੋਨ ਵਿੱਚ ਸੁਆਗਤ ਹੈ।"),
    AppLanguageItem("ur", "PK", "اردو (Urdu)", "سلام! والدین کے زون میں خوش آمدید۔"),
    AppLanguageItem("es", "ES", "Español", "¡Hola! Bienvenidos a la Zona de Padres."),
    AppLanguageItem("fr", "FR", "Français", "Bonjour ! Bienvenue dans l'espace Parents."),
    AppLanguageItem("de", "DE", "Deutsch", "Hallo! Willkommen im Elternbereich."),
    AppLanguageItem("zh", "CN", "中文", "你好！欢迎来到家长与教育者专区。"),
    AppLanguageItem("ja", "JP", "日本語", "こんにちは！保護者ゾーンへようこそ。"),
    AppLanguageItem("pt", "BR", "Português", "Olá! Bem-vindo à Área dos Pais.")
)

fun decodeDataUrlToBitmap(dataUrl: String): ImageBitmap? {
    if (dataUrl.isBlank()) return null
    return try {
        val base64Data = if (dataUrl.contains(",")) dataUrl.substringAfter(",") else dataUrl
        val decodedBytes = Base64.decode(base64Data, Base64.DEFAULT)
        val bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.size)
        bitmap?.asImageBitmap()
    } catch (_: Exception) {
        null
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    onBack: () -> Unit,
    progress: ProgressEntity?,
    onNavigateToColoring: (() -> Unit)? = null,
    initialTab: String = "gallery",
    showTopBar: Boolean = false,
    strings: AppStrings = LocalizationManager.getStrings(progress?.languageCode ?: "en"),
    onSelectLanguage: ((String) -> Unit)? = null,
    onUpdateProgress: ((ProgressEntity) -> Unit)? = null,
    onResetProgress: (() -> Unit)? = null
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val database = remember { AppDatabase.getInstance(context) }
    val soundManager = remember { SoundManager.getInstance(context) }
    val hapticManager = remember { HapticManager(context) }
    val voiceOver = remember { VoiceOverManager.getInstance(context) }

    // Live Progress from DB
    var currentProgress by remember { mutableStateOf(progress ?: ProgressEntity()) }
    LaunchedEffect(progress) {
        if (progress != null) currentProgress = progress
    }
    LaunchedEffect(Unit) {
        database.progressDao().getProgressFlow().collect { p ->
            if (p != null) currentProgress = p
        }
    }

    // Active Tab: "gallery", "analytics", "settings", "safety"
    var activeTab by remember(initialTab) { mutableStateOf(initialTab) }

    // Parental Gate State
    var showParentGate by remember { mutableStateOf(false) }
    var parentGateAction by remember { mutableStateOf<(() -> Unit)?>(null) }

    // Dialog & Inspection States
    var viewingArtwork by remember { mutableStateOf<SavedArtwork?>(null) }
    var artworkToDelete by remember { mutableStateOf<SavedArtwork?>(null) }
    var showResetConfirm by remember { mutableStateOf(false) }

    // Settings States synced with Room ProgressEntity
    val selectedLanguageCode = currentProgress.languageCode
    val childAgeProfile = currentProgress.ageGroup
    var pinInput by remember(currentProgress.parentPin) { mutableStateOf(currentProgress.parentPin) }
    var pinSavedBanner by remember { mutableStateOf(false) }
    var isMuted by remember { mutableStateOf(!currentProgress.soundEffectsEnabled) }

    // Artwork list from Room DB
    val savedArtworks by database.savedArtworkDao().getAllArtworks().collectAsState(initial = emptyList())

    // Gatekeeper function
    fun requestParentAccess(action: () -> Unit) {
        parentGateAction = action
        showParentGate = true
    }

    // Native Share Intent
    fun handleShareArt(art: SavedArtwork) {
        soundManager.playPop()
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, "Child's Artwork: ${art.title}")
            putExtra(
                Intent.EXTRA_TEXT,
                "Look at this wonderful artwork titled \"${art.title}\" colored in Remix Kids Coloring & Learning Games! 🎨✨"
            )
        }
        try {
            val chooser = Intent.createChooser(shareIntent, "Share Artwork via").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(chooser)
        } catch (_: Exception) {}
    }

    // Seed Sample Artwork in Room DB
    fun handleSeedSampleArtwork() {
        soundManager.playFanfare()
        voiceOver.speak("Sample artwork generated!")
        scope.launch {
            withContext(Dispatchers.IO) {
                val sample = SavedArtwork(
                    title = "Happy Rainbow Garden",
                    category = "Coloring",
                    templateId = "sample_rainbow",
                    drawingDataUrl = "",
                    previewThumbnail = "🌈",
                    isFavorite = true,
                    timestamp = System.currentTimeMillis()
                )
                database.savedArtworkDao().saveArtwork(sample)
            }
        }
    }

    // Update Progress in DB & notify ViewModel if provided
    fun updateProgressInDb(updated: ProgressEntity) {
        currentProgress = updated
        if (onUpdateProgress != null) {
            onUpdateProgress(updated)
        } else {
            scope.launch(Dispatchers.IO) {
                database.progressDao().insertProgress(updated)
            }
        }
    }

    // Language selection (persists to Room + switches TTS locale + speaks greeting)
    fun handleLanguageSelect(item: AppLanguageItem) {
        soundManager.playTap()
        voiceOver.setLanguage(item.code)
        if (onSelectLanguage != null) {
            onSelectLanguage(item.code)
        } else {
            updateProgressInDb(currentProgress.copy(languageCode = item.code))
        }
        voiceOver.speak(item.greeting)
    }

    // ROOT CONTAINER
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFFF9F0)) // Warm soft background matching screenshots
    ) {
        // 1. TOP APP BAR (Optional for standalone preview)
        if (showTopBar) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFFCD34D)) // Sunshine Yellow
                .padding(horizontal = 14.dp, vertical = 10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Back Button (Coral circular button with back arrow)
                IconButton(
                    onClick = {
                        soundManager.playPop()
                        onBack()
                    },
                    modifier = Modifier
                        .size(38.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFB7185)) // Coral pink
                        .shadow(2.dp, CircleShape)
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }

                // Title: Parents Zone
                Text(
                    "Parents Zone",
                    fontWeight = FontWeight.Black,
                    fontSize = 17.sp,
                    color = Color(0xFF1E293B)
                )

                // Right Status Controls: Streak (3d), Stars (106), Audio, Parents Pill
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Daily Streak Chip
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFFF97316),
                        modifier = Modifier.height(30.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.padding(horizontal = 8.dp)
                        ) {
                            Text("🔥", fontSize = 12.sp)
                            Text(
                                "${currentProgress.currentStreak.coerceAtLeast(1)}d",
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color.White
                            )
                        }
                    }

                    // Stars Balance Chip
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFFFEF3C7),
                        modifier = Modifier.height(30.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.padding(horizontal = 8.dp)
                        ) {
                            Text("⭐", fontSize = 12.sp)
                            Text(
                                "${currentProgress.stars}",
                                fontWeight = FontWeight.Black,
                                fontSize = 12.sp,
                                color = Color(0xFF78350F)
                            )
                        }
                    }

                    // Audio Mute Toggle Button
                    IconButton(
                        onClick = {
                            isMuted = !isMuted
                            soundManager.setMuted(isMuted)
                            soundManager.playTap()
                        },
                        modifier = Modifier
                            .size(30.dp)
                            .clip(CircleShape)
                            .background(Color.White)
                    ) {
                        Icon(
                            if (isMuted) Icons.Default.VolumeOff else Icons.Default.VolumeUp,
                            contentDescription = "Audio",
                            tint = Color(0xFF0D9488),
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    // "Parents" Pill Button
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFF6EE7B7),
                        modifier = Modifier
                            .height(30.dp)
                            .clickable { soundManager.playPop() }
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.padding(horizontal = 8.dp)
                        ) {
                            Icon(
                                Icons.Default.Shield,
                                contentDescription = null,
                                tint = Color(0xFF064E3B),
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                "Parents",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF064E3B)
                            )
                        }
                    }
                }
            }
        }
        }

        // 2. SCROLLABLE SCREEN BODY
        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Parent & Educator Zone Header Card
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
                shadowElevation = 1.dp
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF6EE7B7).copy(alpha = 0.5f))
                            .border(1.5.dp, Color(0xFF34D399), RoundedCornerShape(14.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.Shield,
                            contentDescription = null,
                            tint = Color(0xFF065F46),
                            modifier = Modifier.size(22.dp)
                        )
                    }

                    Column {
                        Text(
                            strings.parentEducatorTitle,
                            fontWeight = FontWeight.Black,
                            fontSize = 15.sp,
                            color = Color(0xFF1E293B)
                        )
                        Text(
                            strings.parentEducatorSubtitle,
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Medium,
                            color = Color(0xFF64748B)
                        )
                    }
                }
            }

            // 4 HIGH-CONTRAST HUB CARDS (Art Gallery, Progress Reports, App Controls, Privacy & Safety)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Card 1: Art Gallery (Active Pink/Red #FF1464)
                HubCard(
                    modifier = Modifier.weight(1f),
                    title = strings.artGallery,
                    subtitle = "${savedArtworks.size} saved",
                    icon = "🎨",
                    isSelected = activeTab == "gallery",
                    activeColor = Color(0xFFF43F5E),
                    onClick = {
                        soundManager.playTap()
                        activeTab = "gallery"
                    }
                )

                // Card 2: Progress Reports (Active Emerald Green #059669)
                HubCard(
                    modifier = Modifier.weight(1f),
                    title = strings.progressReports,
                    subtitle = "Analytics &\nSkills",
                    icon = "📊",
                    isSelected = activeTab == "analytics",
                    activeColor = Color(0xFF059669),
                    onClick = {
                        soundManager.playTap()
                        activeTab = "analytics"
                    }
                )

                // Card 3: App Controls (Active Deep Blue #0284C7)
                HubCard(
                    modifier = Modifier.weight(1f),
                    title = strings.appControls,
                    subtitle = "Profile & Limits",
                    icon = "⚙️",
                    isSelected = activeTab == "settings",
                    activeColor = Color(0xFF0284C7),
                    onClick = {
                        soundManager.playTap()
                        activeTab = "settings"
                    }
                )

                // Card 4: Privacy & Safety (Active Purple #7C3AED)
                HubCard(
                    modifier = Modifier.weight(1f),
                    title = strings.privacySafety,
                    subtitle = "COPPA Secure",
                    icon = "🛡️",
                    isSelected = activeTab == "safety",
                    activeColor = Color(0xFF7C3AED),
                    onClick = {
                        soundManager.playTap()
                        activeTab = "safety"
                    }
                )
            }

            // TAB DETAILS CONTENT
            when (activeTab) {
                // TAB 1: ART GALLERY (Screenshot 12)
                "gallery" -> {
                    // Portfolio Sub-Header Card
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("🎨", fontSize = 14.sp)
                                    Text(
                                        "Child's Saved Artwork Portfolio (${savedArtworks.size} drawings)",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 12.sp,
                                        color = Color(0xFF1E293B)
                                    )
                                }
                                Text(
                                    "Inspect, share with family, download high-res PNG, or delete drawings created in Coloring Book.",
                                    fontSize = 10.sp,
                                    color = Color(0xFF64748B),
                                    lineHeight = 14.sp,
                                    modifier = Modifier.padding(top = 2.dp)
                                )
                            }

                            Spacer(Modifier.width(8.dp))

                            // + Sample Art button
                            Button(
                                onClick = { handleSeedSampleArtwork() },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFF1F2)),
                                border = BorderStroke(1.dp, Color(0xFFFDA4AF)),
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text(
                                    "+ Sample\nArt",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFFBE123C),
                                    textAlign = TextAlign.Center,
                                    lineHeight = 12.sp
                                )
                            }
                        }
                    }

                    if (savedArtworks.isEmpty()) {
                        // Empty State Card (matching Screenshot 12 with dashed pink border)
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(Color.White)
                                .drawBehind {
                                    val stroke = androidx.compose.ui.graphics.drawscope.Stroke(
                                        width = 2.dp.toPx(),
                                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(14f, 10f), 0f)
                                    )
                                    drawRoundRect(
                                        color = Color(0xFFFDA4AF),
                                        size = size,
                                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx()),
                                        style = stroke
                                    )
                                }
                                .padding(24.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(64.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFFFF1F2)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("🎨", fontSize = 32.sp)
                                }

                                Spacer(Modifier.height(14.dp))

                                Text(
                                    "No Artwork Saved Yet!",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 15.sp,
                                    color = Color(0xFF1E293B)
                                )

                                Spacer(Modifier.height(4.dp))

                                Text(
                                    "When your child colors or draws in the Coloring Book and taps \"Save\", their masterpieces will automatically show up here.",
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                    lineHeight = 16.sp,
                                    modifier = Modifier.padding(horizontal = 8.dp)
                                )

                                Spacer(Modifier.height(18.dp))

                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Button(
                                        onClick = { handleSeedSampleArtwork() },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF43F5E)),
                                        shape = RoundedCornerShape(16.dp),
                                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                                    ) {
                                        Text("✨ Generate Sample Art", fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                    }

                                    Button(
                                        onClick = { onNavigateToColoring?.invoke() ?: onBack() },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFBBF24)),
                                        shape = RoundedCornerShape(16.dp),
                                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                                    ) {
                                        Text("Open Coloring Book 🖌️", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF78350F))
                                    }
                                }
                            }
                        }
                    } else {
                        // Artwork Grid View
                        LazyVerticalGrid(
                            columns = GridCells.Fixed(2),
                            modifier = Modifier.heightIn(max = 500.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(savedArtworks, key = { it.id }) { art ->
                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                    shadowElevation = 2.dp,
                                    modifier = Modifier.clickable { viewingArtwork = art }
                                ) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .aspectRatio(1f)
                                                .clip(RoundedCornerShape(14.dp))
                                                .background(Color(0xFFF8FAFC)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            val bmp = remember(art.drawingDataUrl) { decodeDataUrlToBitmap(art.drawingDataUrl) }
                                            if (bmp != null) {
                                                Image(bitmap = bmp, contentDescription = art.title, modifier = Modifier.fillMaxSize())
                                            } else {
                                                Text(art.previewThumbnail.ifEmpty { "🎨" }, fontSize = 42.sp)
                                            }
                                        }

                                        Spacer(Modifier.height(6.dp))

                                        Text(
                                            art.title,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 11.5.sp,
                                            color = Color(0xFF1E293B),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )

                                        val dateStr = SimpleDateFormat("MMM d, yyyy", Locale.getDefault()).format(Date(art.createdAt))
                                        Text(dateStr, fontSize = 9.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)

                                        Spacer(Modifier.height(6.dp))

                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            IconButton(onClick = { viewingArtwork = art }, modifier = Modifier.size(26.dp)) {
                                                Icon(Icons.Default.Visibility, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(15.dp))
                                            }
                                            IconButton(onClick = { handleShareArt(art) }, modifier = Modifier.size(26.dp)) {
                                                Icon(Icons.Default.Share, contentDescription = null, tint = Color(0xFF0284C7), modifier = Modifier.size(15.dp))
                                            }
                                            IconButton(onClick = { requestParentAccess { artworkToDelete = art } }, modifier = Modifier.size(26.dp)) {
                                                Icon(Icons.Default.Delete, contentDescription = null, tint = Color(0xFFEF4444), modifier = Modifier.size(15.dp))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // TAB 2: PROGRESS REPORTS (Screenshot 13)
                "analytics" -> {
                    // Row of 3 Stats: 106 Total Stars, 1304m Played Today, 0 Drawings Saved
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        StatMetricCard(
                            modifier = Modifier.weight(1f),
                            value = "${currentProgress.stars}",
                            label = "Total Stars",
                            valueColor = Color(0xFFF59E0B) // Amber/Yellow
                        )
                        StatMetricCard(
                            modifier = Modifier.weight(1f),
                            value = "${currentProgress.minutesPlayedToday}m",
                            label = "Played Today",
                            valueColor = Color(0xFF0284C7) // Sky Blue
                        )
                        StatMetricCard(
                            modifier = Modifier.weight(1f),
                            value = "${savedArtworks.size}",
                            label = "Drawings Saved",
                            valueColor = Color(0xFF10B981) // Green
                        )
                    }

                    // Card: WEEKLY TIME: MATH vs. LANGUAGE ARTS (Mins / Day)
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    "WEEKLY TIME: MATH vs. LANGUAGE ARTS",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF1E293B)
                                )
                                Text("Mins / Day", fontSize = 9.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                            }

                            Spacer(Modifier.height(14.dp))

                            // Visual Chart with Y-axis markers 0, 15, 30, 45, 60
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(130.dp)
                            ) {
                                // Y-axis labels
                                Column(
                                    modifier = Modifier.fillMaxHeight().width(24.dp),
                                    verticalArrangement = Arrangement.SpaceBetween,
                                    horizontalAlignment = Alignment.End
                                ) {
                                    Text("60", fontSize = 8.5.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                                    Text("45", fontSize = 8.5.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                                    Text("30", fontSize = 8.5.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                                    Text("15", fontSize = 8.5.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                                    Text("0", fontSize = 8.5.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                                }

                                Spacer(Modifier.width(6.dp))

                                // Chart bars area with horizontal dotted grid
                                Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                                    // Dotted horizontal grid lines
                                    Canvas(modifier = Modifier.fillMaxSize()) {
                                        val stroke = androidx.compose.ui.graphics.drawscope.Stroke(
                                            width = 1.dp.toPx(),
                                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(6f, 6f), 0f)
                                        )
                                        val step = size.height / 4
                                        for (i in 0..4) {
                                            val y = i * step
                                            drawLine(Color(0xFFE2E8F0), Offset(0f, y), Offset(size.width, y), strokeWidth = 1.dp.toPx(), pathEffect = stroke.pathEffect)
                                        }
                                    }

                                    // Bar groups
                                    val daysData = listOf(
                                        Triple("Mon", 15, 25),
                                        Triple("Tue", 20, 30),
                                        Triple("Wed", 25, 18),
                                        Triple("Thu", 30, 35),
                                        Triple("Fri", 35, 40),
                                        Triple("Sat", 40, 45),
                                        Triple("Sun", 45, 50)
                                    )

                                    Row(
                                        modifier = Modifier.fillMaxSize().padding(horizontal = 4.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.Bottom
                                    ) {
                                        daysData.forEach { (day, mathMins, langMins) ->
                                            Column(
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.Bottom
                                            ) {
                                                Row(horizontalArrangement = Arrangement.spacedBy(2.dp), verticalAlignment = Alignment.Bottom) {
                                                    // Math Bar (Sky Blue #0EA5E9)
                                                    Box(
                                                        modifier = Modifier
                                                            .width(10.dp)
                                                            .height((mathMins * 1.7f).dp)
                                                            .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                                                            .background(Color(0xFF0EA5E9))
                                                    )
                                                    // Language Bar (Emerald Green #10B981)
                                                    Box(
                                                        modifier = Modifier
                                                            .width(10.dp)
                                                            .height((langMins * 1.7f).dp)
                                                            .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                                                            .background(Color(0xFF10B981))
                                                    )
                                                }
                                                Spacer(Modifier.height(6.dp))
                                                Text(day, fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                                            }
                                        }
                                    }
                                }
                            }

                            Spacer(Modifier.height(12.dp))

                            // Legend matching Screenshot 13
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Box(modifier = Modifier.size(10.dp).background(Color(0xFF10B981), RoundedCornerShape(2.dp)))
                                    Text("Language & Phonics 🔤", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF065F46))
                                }
                                Spacer(Modifier.width(16.dp))
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Box(modifier = Modifier.size(10.dp).background(Color(0xFF0EA5E9), RoundedCornerShape(2.dp)))
                                    Text("Math & Logic 🔢", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0369A1))
                                }
                            }
                        }
                    }

                    // Card: SKILL MASTERY BREAKDOWN (Screenshot 13)
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                "SKILL MASTERY BREAKDOWN",
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp,
                                color = Color(0xFF1E293B)
                            )

                            // 1. Alphabet & Phonics Mastery
                            SkillBar(
                                icon = "🔤",
                                title = "Alphabet & Phonics Mastery",
                                percentage = 0.85f,
                                barColor = Color(0xFF10B981)
                            )

                            // 2. Numbers & Counting (1-20)
                            SkillBar(
                                icon = "🔢",
                                title = "Numbers & Counting (1–20)",
                                percentage = 0.90f,
                                barColor = Color(0xFF0EA5E9)
                            )

                            // 3. Shapes & Color Recognition
                            SkillBar(
                                icon = "🔺",
                                title = "Shapes & Color Recognition",
                                percentage = 0.75f,
                                barColor = Color(0xFF8B5CF6)
                            )

                            // 4. Jigsaw & Spatial Puzzles
                            SkillBar(
                                icon = "🧩",
                                title = "Jigsaw & Spatial Puzzles",
                                percentage = 0.80f,
                                barColor = Color(0xFFF97316)
                            )
                        }
                    }
                }

                // TAB 3: APP CONTROLS (Screenshot 14)
                "settings" -> {
                    // Section 1: STREAK STAR ANIMATIONS:
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(strings.streakAnimationsTitle, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                Text(strings.streakAnimationsDesc, fontSize = 10.sp, color = Color(0xFF64748B), fontWeight = FontWeight.Medium)
                            }

                            Switch(
                                checked = currentProgress.streakAnimationEnabled,
                                onCheckedChange = {
                                    updateProgressInDb(currentProgress.copy(streakAnimationEnabled = it))
                                },
                                colors = SwitchDefaults.colors(
                                    checkedThumbColor = Color.White,
                                    checkedTrackColor = Color(0xFF10B981)
                                )
                            )
                        }
                    }

                    // Section 1.25: JOYFUL SOUND SHORTCUTS & CELEBRATION PARTICLES
                    var sfxVolumeState by remember { mutableFloatStateOf(soundManager.getSfxVolume()) }
                    var musicEnabledState by remember { mutableStateOf(CelebrationPreferences.isMusicEnabled(context)) }
                    var celebrationStyleState by remember { mutableStateOf(CelebrationPreferences.getStyle(context)) }
                    var showTestCelebration by remember { mutableStateOf(false) }

                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFA7F3D0))
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = null, tint = Color(0xFF059669), modifier = Modifier.size(16.dp))
                                    Text("JOYFUL SOUND & VOICE SHORTCUTS:", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                }
                                Text(
                                    text = if (!currentProgress.soundEffectsEnabled) "Muted" else "${(sfxVolumeState * 100).toInt()}%",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF059669)
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Slider(
                                    value = sfxVolumeState,
                                    onValueChange = { nextVol ->
                                        sfxVolumeState = nextVol
                                        soundManager.setSfxVolume(nextVol)
                                        soundManager.setMuted(nextVol <= 0.01f)
                                        updateProgressInDb(currentProgress.copy(soundEffectsEnabled = nextVol > 0.01f))
                                    },
                                    valueRange = 0f..1f,
                                    modifier = Modifier.weight(1f)
                                )
                            }

                            // Direct Toggles: SFX / Voice / Music
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                FilledTonalButton(
                                    onClick = {
                                        val nextSfx = !currentProgress.soundEffectsEnabled
                                        soundManager.setMuted(!nextSfx)
                                        if (nextSfx && sfxVolumeState <= 0.01f) {
                                            sfxVolumeState = 0.85f
                                            soundManager.setSfxVolume(0.85f)
                                        }
                                        updateProgressInDb(currentProgress.copy(soundEffectsEnabled = nextSfx))
                                        if (nextSfx) soundManager.playPop()
                                    },
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(
                                        if (currentProgress.soundEffectsEnabled) "🔊 SFX ON" else "🔇 SFX OFF",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 10.sp
                                    )
                                }
                                FilledTonalButton(
                                    onClick = {
                                        val nextVoice = !currentProgress.voiceoverEnabled
                                        voiceOver.setMuted(!nextVoice)
                                        updateProgressInDb(currentProgress.copy(voiceoverEnabled = nextVoice))
                                        if (nextVoice) voiceOver.speak("Voice narration enabled!")
                                    },
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(
                                        if (currentProgress.voiceoverEnabled) "🗣️ Voice ON" else "🗣️ OFF",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 10.sp
                                    )
                                }
                                FilledTonalButton(
                                    onClick = {
                                        val nextMusic = !musicEnabledState
                                        musicEnabledState = nextMusic
                                        CelebrationPreferences.setMusicEnabled(context, nextMusic)
                                        soundManager.setMusicEnabled(nextMusic)
                                        if (nextMusic) soundManager.playGiggleChime()
                                    },
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(
                                        if (musicEnabledState) "🎵 Music ON" else "🎵 OFF",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 10.sp
                                    )
                                }
                            }

                            // Joyful Cartoon SFX Shortcut Buttons
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                listOf(
                                    "🤡 Boing" to { soundManager.playCartoonBoing() },
                                    "🐥 Squeak" to { soundManager.playFunnySqueak() },
                                    "✨ Giggle" to { soundManager.playGiggleChime() },
                                    "🎉 Cheer" to { soundManager.playMissionCompleteCheer() }
                                ).forEach { (label, action) ->
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = Color(0xFFF0FDF4),
                                        border = BorderStroke(1.dp, Color(0xFFBBF7D0)),
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable { action() }
                                    ) {
                                        Text(
                                            text = label,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 10.sp,
                                            color = Color(0xFF065F46),
                                            textAlign = TextAlign.Center,
                                            modifier = Modifier.padding(vertical = 8.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Section 1.35: CELEBRATION PARTICLE EFFECTS & CONFETTI STYLE
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFFBCFE8))
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("🎊", fontSize = 16.sp)
                                    Text("CELEBRATION & CONFETTI STYLE:", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                }
                                Button(
                                    onClick = {
                                        soundManager.playMissionCompleteCheer()
                                        showTestCelebration = true
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEC4899)),
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                    modifier = Modifier.height(30.dp)
                                ) {
                                    Text("Test 🎉", fontWeight = FontWeight.Black, fontSize = 10.sp, color = Color.White)
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                CelebrationStyle.entries.forEach { style ->
                                    val isSel = celebrationStyleState == style
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (isSel) Color(0xFFFDF2F8) else Color(0xFFF8FAFC),
                                        border = BorderStroke(if (isSel) 2.dp else 1.dp, if (isSel) Color(0xFFEC4899) else Color(0xFFE2E8F0)),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable {
                                                soundManager.playPop()
                                                celebrationStyleState = style
                                                CelebrationPreferences.setStyle(context, style)
                                            }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Text(style.emoji, fontSize = 18.sp)
                                                Column {
                                                    Text(style.label, fontWeight = FontWeight.Black, fontSize = 11.5.sp, color = Color(0xFF1E293B))
                                                    Text(style.description, fontSize = 10.sp, color = Color(0xFF64748B))
                                                }
                                            }
                                            if (isSel) {
                                                Text("✓", fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color(0xFFEC4899))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    if (showTestCelebration) {
                        Dialog(
                            onDismissRequest = { showTestCelebration = false },
                            properties = DialogProperties(usePlatformDefaultWidth = false)
                        ) {
                            CelebrationOverlay(
                                isVisible = true,
                                title = "${celebrationStyleState.label}!",
                                subtitle = "Previewing your celebration particle effect!",
                                earnedStars = 10,
                                onDismiss = { showTestCelebration = false }
                            )
                        }
                    }

                    // Section 1.5: PARENT 4-DIGIT PIN LOCK
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFFDE68A))
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Icon(Icons.Default.Key, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(16.dp))
                                        Text(strings.parentPinTitle, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                    }
                                    Text(strings.parentPinDesc, fontSize = 10.sp, color = Color(0xFF64748B), fontWeight = FontWeight.Medium)
                                }

                                Switch(
                                    checked = currentProgress.parentPinEnabled,
                                    onCheckedChange = { enabled ->
                                        soundManager.playTap()
                                        val validPin = pinInput.filter { it.isDigit() }.take(4).ifEmpty { "1234" }.padStart(4, '0')
                                        updateProgressInDb(
                                            currentProgress.copy(
                                                parentPinEnabled = enabled,
                                                parentPin = validPin
                                            )
                                        )
                                    },
                                    colors = SwitchDefaults.colors(
                                        checkedThumbColor = Color.White,
                                        checkedTrackColor = Color(0xFFF59E0B)
                                    )
                                )
                            }

                            if (currentProgress.parentPinEnabled) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    OutlinedTextField(
                                        value = pinInput,
                                        onValueChange = { raw ->
                                            pinInput = raw.filter { it.isDigit() }.take(4)
                                            pinSavedBanner = false
                                        },
                                        label = { Text("4-Digit PIN", fontSize = 11.sp) },
                                        singleLine = true,
                                        modifier = Modifier.weight(1f),
                                        shape = RoundedCornerShape(14.dp)
                                    )
                                    Button(
                                        onClick = {
                                            soundManager.playFanfare()
                                            val validPin = pinInput.filter { it.isDigit() }.take(4)
                                            if (validPin.length == 4) {
                                                updateProgressInDb(currentProgress.copy(parentPin = validPin, parentPinEnabled = true))
                                                pinSavedBanner = true
                                            }
                                        },
                                        enabled = pinInput.length == 4,
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFD97706)),
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier.height(48.dp)
                                    ) {
                                        Text(strings.savePin, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color.White)
                                    }
                                }
                                if (pinSavedBanner) {
                                    Text(
                                        text = "✓ PIN updated (${currentProgress.parentPin})",
                                        fontSize = 10.5.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF059669)
                                    )
                                }
                            }
                        }
                    }

                    // Section 2: CHILD AGE PROFILE:
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(strings.ageProfileTitle, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                            Spacer(Modifier.height(10.dp))

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf(
                                    Triple("toddler", "Toddler", "2–3 yrs"),
                                    Triple("preschool", "Preschool", "4–5 yrs"),
                                    Triple("grade", "Grade", "6–8 yrs")
                                ).forEach { (key, label, ageRange) ->
                                    val isSelected = childAgeProfile == key
                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(56.dp)
                                            .clickable {
                                                updateProgressInDb(currentProgress.copy(ageGroup = key))
                                                soundManager.playTap()
                                            },
                                        shape = RoundedCornerShape(14.dp),
                                        color = if (isSelected) Color(0xFF10B981) else Color(0xFFF8FAFC),
                                        border = BorderStroke(if (isSelected) 2.dp else 1.dp, if (isSelected) Color(0xFF059669) else Color(0xFFE2E8F0))
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxSize(),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.Center
                                        ) {
                                            Text(
                                                label,
                                                fontWeight = FontWeight.Black,
                                                fontSize = 11.sp,
                                                color = if (isSelected) Color.White else Color(0xFF1E293B)
                                            )
                                            Text(
                                                ageRange,
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (isSelected) Color.White.copy(alpha = 0.9f) else Color(0xFF94A3B8)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Section 3: DAILY SCREEN TIME LIMIT:
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Icon(Icons.Default.AccessTime, contentDescription = null, tint = Color(0xFF0284C7), modifier = Modifier.size(16.dp))
                                    Text(strings.screenTimeTitle, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                                }
                                Text(
                                    if (currentProgress.screenTimeLimitMinutes == 0) strings.unlimited else "${currentProgress.screenTimeLimitMinutes} min",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 11.sp,
                                    color = Color(0xFF0284C7)
                                )
                            }

                            Spacer(Modifier.height(10.dp))

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf(0 to strings.unlimited, 15 to "15 min", 30 to "30 min", 45 to "45 min").forEach { (mins, label) ->
                                    val isSelected = currentProgress.screenTimeLimitMinutes == mins
                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(38.dp)
                                            .clickable {
                                                updateProgressInDb(currentProgress.copy(screenTimeLimitMinutes = mins))
                                                soundManager.playTap()
                                            },
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (isSelected) Color(0xFF0284C7) else Color(0xFFF8FAFC),
                                        border = BorderStroke(if (isSelected) 2.dp else 1.dp, if (isSelected) Color(0xFF0369A1) else Color(0xFFE2E8F0))
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Text(
                                                label,
                                                fontWeight = FontWeight.Black,
                                                fontSize = 10.sp,
                                                color = if (isSelected) Color.White else Color(0xFF1E293B),
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Section 4: INTERNATIONAL LANGUAGE: (4 columns grid matching Screenshot 14 - all 17 languages)
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Default.Language, contentDescription = null, tint = Color(0xFF7C3AED), modifier = Modifier.size(16.dp))
                                Text(strings.languageTitle, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF1E293B))
                            }

                            Spacer(Modifier.height(10.dp))

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                APP_LANGUAGES_LIST.chunked(4).forEach { rowLangs ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        rowLangs.forEach { lang ->
                                            val isSelected = selectedLanguageCode == lang.code
                                            Surface(
                                                shape = RoundedCornerShape(10.dp),
                                                color = if (isSelected) Color(0xFF9333EA) else Color(0xFFF8FAFC),
                                                border = BorderStroke(
                                                    if (isSelected) 1.5.dp else 1.dp,
                                                    if (isSelected) Color(0xFF7E22CE) else Color(0xFFE2E8F0)
                                                ),
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .height(34.dp)
                                                    .clickable { handleLanguageSelect(lang) }
                                            ) {
                                                Row(
                                                    modifier = Modifier.fillMaxSize().padding(horizontal = 4.dp),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                    horizontalArrangement = Arrangement.Center
                                                ) {
                                                    Text(
                                                        "${lang.prefix} ${lang.label.split(" ")[0]}",
                                                        fontSize = 9.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        color = if (isSelected) Color.White else Color(0xFF1E293B),
                                                        maxLines = 1,
                                                        overflow = TextOverflow.Ellipsis
                                                    )
                                                }
                                            }
                                        }
                                        repeat(4 - rowLangs.size) {
                                            Spacer(modifier = Modifier.weight(1f))
                                        }
                                    }
                                }
                            }

                            Spacer(Modifier.height(10.dp))

                            // Reset Student Progress link button
                            Row(
                                modifier = Modifier
                                    .clickable { requestParentAccess { showResetConfirm = true } }
                                    .padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = null, tint = Color(0xFFEF4444), modifier = Modifier.size(14.dp))
                                Text(strings.resetProgressLabel, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFEF4444))
                            }
                        }
                    }
                }

                // TAB 4: PRIVACY & SAFETY (Screenshot 15)
                "safety" -> {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(
                            modifier = Modifier.padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFFDCFCE7)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("💚", fontSize = 18.sp)
                                }
                                Text(
                                    "Designed Exclusively for Young Children",
                                    fontWeight = FontWeight.Black,
                                    fontSize = 13.5.sp,
                                    color = Color(0xFF065F46)
                                )
                            }

                            HorizontalDivider(color = Color(0xFFF1F5F9))

                            // 4 Checked Points matching Screenshot 15
                            SafetyPoint(
                                title = "100% Ad-Free:",
                                desc = "No third-party advertisements or commercial interruptions."
                            )

                            SafetyPoint(
                                title = "Offline Capable:",
                                desc = "All educational modules and mini-games run without requiring an active internet connection."
                            )

                            SafetyPoint(
                                title = "Child-Proof Gate:",
                                desc = "All external links, data resets, and advanced options are protected behind parental math verification."
                            )

                            SafetyPoint(
                                title = "Local Storage Only:",
                                desc = "Drawings and stars stay securely in the user's local browser memory."
                            )
                        }
                    }
                }
            }
        }

        // 3. BOTTOM BUTTON: "Return to Games" (Large Green Pill matching all screenshots)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp, vertical = 12.dp),
            contentAlignment = Alignment.Center
        ) {
            Button(
                onClick = {
                    soundManager.playPop()
                    onBack()
                },
                modifier = Modifier
                    .fillMaxWidth(0.6f)
                    .height(46.dp)
                    .shadow(4.dp, RoundedCornerShape(24.dp)),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                shape = RoundedCornerShape(24.dp)
            ) {
                Text(strings.returnToGames, fontWeight = FontWeight.Black, fontSize = 13.5.sp, color = Color.White)
            }
        }
    }

    // 4. SECURE PIN / MATH-BASED PARENTAL GATE DIALOG (Screenshot 11)
    if (showParentGate) {
        ParentalGateDialog(
            onDismiss = { showParentGate = false },
            onSuccess = {
                showParentGate = false
                soundManager.playFanfare()
                parentGateAction?.invoke()
            },
            pinEnabled = currentProgress.parentPinEnabled,
            configuredPin = currentProgress.parentPin,
            strings = strings
        )
    }

    // 5. FULL-SCREEN ARTWORK VIEWER DIALOG
    viewingArtwork?.let { art ->
        Dialog(onDismissRequest = { viewingArtwork = null }) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFFDA4AF)),
                shadowElevation = 12.dp,
                modifier = Modifier.fillMaxWidth().padding(8.dp)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(art.title, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFF1E293B))
                            val dateStr = SimpleDateFormat("MMMM d, yyyy", Locale.getDefault()).format(Date(art.createdAt))
                            Text(dateStr, fontSize = 10.sp, color = Color(0xFF94A3B8), fontWeight = FontWeight.Bold)
                        }
                        IconButton(onClick = { viewingArtwork = null }) {
                            Icon(Icons.Default.Close, contentDescription = null, tint = Color.Gray)
                        }
                    }

                    Spacer(Modifier.height(12.dp))

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(1f)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Color(0xFFFFF9F0))
                            .border(2.dp, Color(0xFFFEF3C7), RoundedCornerShape(18.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        val bmp = remember(art.drawingDataUrl) { decodeDataUrlToBitmap(art.drawingDataUrl) }
                        if (bmp != null) {
                            Image(bitmap = bmp, contentDescription = art.title, modifier = Modifier.fillMaxSize())
                        } else {
                            Text(art.previewThumbnail.ifEmpty { "🎨" }, fontSize = 72.sp)
                        }
                    }

                    Spacer(Modifier.height(16.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = { handleShareArt(art) },
                            modifier = Modifier.weight(1f).height(42.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7))
                        ) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(15.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Share", fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }

                        Button(
                            onClick = {
                                viewingArtwork = null
                                requestParentAccess {
                                    scope.launch(Dispatchers.IO) {
                                        database.savedArtworkDao().deleteById(art.id)
                                    }
                                    soundManager.playBoing()
                                }
                            },
                            modifier = Modifier.weight(1f).height(42.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                        ) {
                            Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(15.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Delete", fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    // 6. CONFIRM DELETE ARTWORK DIALOG
    artworkToDelete?.let { art ->
        AlertDialog(
            onDismissRequest = { artworkToDelete = null },
            title = { Text("Delete Artwork?", fontWeight = FontWeight.Black, color = Color(0xFF1E293B)) },
            text = { Text("Remove \"${art.title}\" from your saved portfolio?", fontSize = 12.sp, color = Color(0xFF475569)) },
            confirmButton = {
                Button(
                    onClick = {
                        val targetId = art.id
                        artworkToDelete = null
                        soundManager.playBoing()
                        scope.launch(Dispatchers.IO) {
                            database.savedArtworkDao().deleteById(targetId)
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444)),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text("Delete", fontWeight = FontWeight.Black)
                }
            },
            dismissButton = {
                TextButton(onClick = { artworkToDelete = null }) {
                    Text("Cancel", fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                }
            }
        )
    }

    // 7. CONFIRM RESET STUDENT PROGRESS DIALOG
    if (showResetConfirm) {
        AlertDialog(
            onDismissRequest = { showResetConfirm = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("⚠️", fontSize = 20.sp)
                    Text("Reset Student Progress?", fontWeight = FontWeight.Black, color = Color(0xFFDC2626))
                }
            },
            text = {
                Text(
                    "This will permanently reset all earned stars, streak days, educational scores, and saved drawings. Are you sure?",
                    fontSize = 12.sp,
                    color = Color(0xFF475569)
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showResetConfirm = false
                        soundManager.playBoing()
                        if (onResetProgress != null) {
                            onResetProgress()
                        } else {
                            scope.launch(Dispatchers.IO) {
                                database.progressDao().insertProgress(
                                    ProgressEntity(
                                        id = 1,
                                        stars = 0,
                                        level = 1,
                                        coloringPagesCompleted = 0,
                                        abcLettersLearned = 0,
                                        numbersLearned = 0,
                                        puzzlesSolved = 0,
                                        minutesPlayedToday = 0,
                                        currentStreak = 1,
                                        languageCode = currentProgress.languageCode
                                    )
                                )
                                database.savedArtworkDao().clearAllArtworks()
                            }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text("Reset Everything", fontWeight = FontWeight.Black)
                }
            },
            dismissButton = {
                TextButton(onClick = { showResetConfirm = false }) {
                    Text("Cancel", fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                }
            }
        )
    }
}

// =============================================================================
// REUSABLE COMPONENTS
// =============================================================================

@Composable
fun HubCard(
    modifier: Modifier = Modifier,
    title: String,
    subtitle: String,
    icon: String,
    isSelected: Boolean,
    activeColor: Color,
    onClick: () -> Unit
) {
    Surface(
        modifier = modifier
            .height(84.dp)
            .clickable { onClick() },
        shape = RoundedCornerShape(18.dp),
        color = if (isSelected) activeColor else Color.White,
        border = BorderStroke(if (isSelected) 2.dp else 1.5.dp, if (isSelected) activeColor else Color(0xFFE2E8F0)),
        shadowElevation = if (isSelected) 4.dp else 1.dp
    ) {
        Column(
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(26.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (isSelected) Color.White.copy(alpha = 0.25f) else Color(0xFFF8FAFC)),
                contentAlignment = Alignment.Center
            ) {
                Text(icon, fontSize = 15.sp)
            }
            Spacer(Modifier.height(3.dp))
            Text(
                title,
                fontWeight = FontWeight.Black,
                fontSize = 10.sp,
                color = if (isSelected) Color.White else Color(0xFF1E293B),
                textAlign = TextAlign.Center,
                lineHeight = 11.5.sp
            )
            Spacer(Modifier.height(1.dp))
            Text(
                subtitle,
                fontSize = 8.sp,
                fontWeight = FontWeight.Bold,
                color = if (isSelected) Color.White.copy(alpha = 0.9f) else Color(0xFF94A3B8),
                textAlign = TextAlign.Center,
                lineHeight = 9.5.sp
            )
        }
    }
}

@Composable
fun StatMetricCard(
    modifier: Modifier = Modifier,
    value: String,
    label: String,
    valueColor: Color
) {
    Surface(
        modifier = modifier.height(64.dp),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
        shadowElevation = 1.dp
    ) {
        Column(
            modifier = Modifier.padding(6.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(value, fontWeight = FontWeight.Black, fontSize = 18.sp, color = valueColor)
            Text(label, fontWeight = FontWeight.Bold, fontSize = 9.sp, color = Color(0xFF64748B))
        }
    }
}

@Composable
fun SkillBar(icon: String, title: String, percentage: Float, barColor: Color) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(icon, fontSize = 12.sp)
                Text(title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1E293B))
            }
            Text(
                "${(percentage * 100).toInt()}% Complete",
                fontSize = 10.sp,
                fontWeight = FontWeight.Black,
                color = barColor
            )
        }
        Spacer(Modifier.height(5.dp))
        LinearProgressIndicator(
            progress = { percentage },
            modifier = Modifier.fillMaxWidth().height(8.dp).clip(CircleShape),
            color = barColor,
            trackColor = Color(0xFFF1F5F9)
        )
    }
}

@Composable
fun SafetyPoint(title: String, desc: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text("✓", fontSize = 14.sp, fontWeight = FontWeight.Black, color = Color(0xFF059669))
        Column {
            Text(
                title,
                fontWeight = FontWeight.Black,
                fontSize = 11.5.sp,
                color = Color(0xFF1E293B)
            )
            Text(
                desc,
                fontSize = 10.5.sp,
                color = Color(0xFF475569),
                lineHeight = 14.sp
            )
        }
    }
}

// =============================================================================
// PARENTAL GATE CHALLENGE MODAL (Screenshot 11)
// =============================================================================

@Composable
fun ParentGateChallengeModal(
    numA: Int,
    numB: Int,
    onDismiss: () -> Unit,
    onUnlock: () -> Unit,
    onWrong: () -> Unit
) {
    val correctAnswer = numA + numB
    val options = remember(numA, numB) {
        val wrongOptions = mutableSetOf<Int>()
        while (wrongOptions.size < 3) {
            val delta = (if (Math.random() > 0.5) 1 else -1) * (1..4).random()
            val candidate = correctAnswer + delta
            if (candidate > 0 && candidate != correctAnswer) {
                wrongOptions.add(candidate)
            }
        }
        (wrongOptions + correctAnswer).toList().shuffled()
    }
    var isError by remember { mutableStateOf(false) }

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color(0xFFFFFDF7), // Soft cream matching Screenshot 11
            border = BorderStroke(3.dp, Color(0xFF73DDB3)), // Green border
            shadowElevation = 16.dp,
            modifier = Modifier.padding(10.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Top Right Close 'X' Button
                Box(modifier = Modifier.fillMaxWidth()) {
                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(Color.White)
                            .border(1.dp, Color(0xFFE2E8F0), CircleShape)
                    ) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF64748B), modifier = Modifier.size(16.dp))
                    }
                }

                // Shield Icon in mint rounded container
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFFD1FAE5))
                        .border(1.5.dp, Color(0xFF6EE7B7), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        Icons.Default.Shield,
                        contentDescription = null,
                        tint = Color(0xFF065F46),
                        modifier = Modifier.size(30.dp)
                    )
                }

                Spacer(Modifier.height(10.dp))

                // Title: 🔒 Grown-Ups Only
                Text(
                    "🔒 Grown-Ups Only",
                    fontWeight = FontWeight.Black,
                    fontSize = 18.sp,
                    color = Color(0xFF1E293B)
                )

                Spacer(Modifier.height(4.dp))

                // Subtitle
                Text(
                    "Please solve this simple problem to verify parental access:",
                    fontSize = 11.sp,
                    color = Color(0xFF64748B),
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center
                )

                Spacer(Modifier.height(14.dp))

                // Formula Box: 8 + 6 = ?
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.5.dp, Color(0xFF73DDB3))
                ) {
                    Text(
                        "$numA + $numB = ?",
                        modifier = Modifier.padding(vertical = 14.dp),
                        fontWeight = FontWeight.Black,
                        fontSize = 28.sp,
                        color = Color(0xFF1E293B),
                        textAlign = TextAlign.Center
                    )
                }

                if (isError) {
                    Text(
                        "Incorrect answer! Try again.",
                        color = Color(0xFFEF4444),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(top = 8.dp)
                    )
                }

                Spacer(Modifier.height(14.dp))

                // 4 Sky Blue 3D button tiles
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.height(115.dp)
                ) {
                    items(options) { opt ->
                        Button(
                            onClick = {
                                if (opt == correctAnswer) {
                                    onUnlock()
                                } else {
                                    isError = true
                                    onWrong()
                                }
                            },
                            modifier = Modifier
                                .height(50.dp)
                                .shadow(2.dp, RoundedCornerShape(16.dp)),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF38BDF8)) // Sky Blue matching Screenshot 11
                        ) {
                            Text(
                                "$opt",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Black,
                                color = Color.White
                            )
                        }
                    }
                }

                Spacer(Modifier.height(14.dp))

                // Bottom COPPA text
                Text(
                    "COPPA-compliant security gate to protect young learners.",
                    fontSize = 9.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF94A3B8),
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}
