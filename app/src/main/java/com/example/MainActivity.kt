package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.util.Log
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.example.ui.theme.MyApplicationTheme
import java.io.IOException
import java.util.Locale

private const val ASSET_ORIGIN = "https://appassets.androidplatform.net"
private const val TAG = "EkoBlitzWebView"

private class AndroidVoiceBridge(context: Context) : TextToSpeech.OnInitListener {
    private val appContext = context.applicationContext
    private var tts: TextToSpeech? = null
    @Volatile private var ready = false
    @Volatile private var pendingText: String? = null

    init {
        runCatching {
            tts = TextToSpeech(appContext, this)
        }.onFailure {
            Log.w(TAG, "TextToSpeech init failed", it)
        }
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val engine = tts ?: return
            val africanRegions = listOf("NG", "ZA", "KE", "GH", "TZ", "UG")
            val voices = runCatching { engine.voices?.toList().orEmpty() }.getOrDefault(emptyList())
            val isMaleVoice: (android.speech.tts.Voice) -> Boolean = { v ->
                val n = v.name.lowercase()
                !n.contains("female") && !n.contains("-f-") && !n.endsWith("f") &&
                    (n.contains("male") || n.contains("-m-") || n.contains("iol") ||
                        n.contains("tpd") || n.contains("rjs") || n.contains("iom") ||
                        n.contains("ngm") || n.contains("zam") || n.contains("kem"))
            }

            val chosenVoice =
                // 1. African English + male voice
                voices.firstOrNull { v ->
                    v.locale.language == "en" &&
                        v.locale.country.uppercase() in africanRegions &&
                        isMaleVoice(v)
                }
                // 2. Any African English voice (tuned to deeper male pitch below)
                ?: voices.firstOrNull { v ->
                    v.locale.language == "en" &&
                        v.locale.country.uppercase() in africanRegions
                }
                // 3. Any English male voice
                ?: voices.firstOrNull { v ->
                    v.locale.language == "en" && isMaleVoice(v)
                }

            if (chosenVoice != null) {
                runCatching { engine.voice = chosenVoice }
                runCatching { engine.language = chosenVoice.locale }
            } else {
                val ngLocale = Locale("en", "NG")
                val ngRes = engine.setLanguage(ngLocale)
                if (ngRes == TextToSpeech.LANG_MISSING_DATA || ngRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                    val zaRes = engine.setLanguage(Locale("en", "ZA"))
                    if (zaRes == TextToSpeech.LANG_MISSING_DATA || zaRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                        val ukRes = engine.setLanguage(Locale.UK)
                        if (ukRes == TextToSpeech.LANG_MISSING_DATA || ukRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                            engine.language = Locale.US
                        }
                    }
                }
            }

            engine.setSpeechRate(0.98f)
            engine.setPitch(0.84f)
            ready = true
            val queued = pendingText
            pendingText = null
            if (!queued.isNullOrBlank()) {
                speakInternal(queued)
            }
        } else {
            Log.w(TAG, "TextToSpeech status=$status")
        }
    }

    @JavascriptInterface
    fun speak(text: String?) {
        val clean = text?.trim().orEmpty()
        if (clean.isEmpty()) return
        if (!ready) {
            pendingText = clean
            return
        }
        speakInternal(clean)
    }

    @JavascriptInterface
    fun stop() {
        pendingText = null
        runCatching { tts?.stop() }
    }

    private fun speakInternal(text: String) {
        runCatching {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "eko_blitz_demo_${System.currentTimeMillis()}")
        }
    }

    fun shutdown() {
        pendingText = null
        ready = false
        runCatching {
            tts?.stop()
            tts?.shutdown()
        }
        tts = null
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        configureImmersiveWindow()

        setContent {
            MyApplicationTheme {
                EkoBlitzWebViewScreen(
                    onExitRequested = { finish() }
                )
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemBars()
        }
    }

    private fun configureImmersiveWindow() {
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val lp = window.attributes
            lp.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            window.attributes = lp
        }
        hideSystemBars()
    }

    private fun hideSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun EkoBlitzWebViewScreen(onExitRequested: () -> Unit) {
    val lifecycleOwner = LocalLifecycleOwner.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var voiceBridgeRef by remember { mutableStateOf<AndroidVoiceBridge?>(null) }
    var webViewSession by remember { mutableIntStateOf(0) }

    DisposableEffect(lifecycleOwner, webViewRef) {
        val observer = LifecycleEventObserver { _, event ->
            val wv = webViewRef ?: return@LifecycleEventObserver
            when (event) {
                Lifecycle.Event.ON_RESUME -> {
                    wv.onResume()
                    wv.resumeTimers()
                }
                Lifecycle.Event.ON_PAUSE -> {
                    voiceBridgeRef?.stop()
                    wv.onPause()
                    wv.pauseTimers()
                }
                Lifecycle.Event.ON_DESTROY -> {
                    voiceBridgeRef?.shutdown()
                    voiceBridgeRef = null
                    wv.destroy()
                    webViewRef = null
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }

    BackHandler {
        val wv = webViewRef
        if (wv != null) {
            wv.evaluateJavascript(
                "(function(){ if (window.__ekoBlitzHandleBack) { return window.__ekoBlitzHandleBack(); } return false; })()"
            ) { result ->
                if (result == "false" || result == "null") {
                    onExitRequested()
                }
            }
        } else {
            onExitRequested()
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(ComposeColor(0xFF06080F))
    ) {
        key(webViewSession) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { ctx ->
                    val bridge = AndroidVoiceBridge(ctx)
                    voiceBridgeRef = bridge
                    createGameWebView(ctx, bridge) {
                        bridge.shutdown()
                        if (voiceBridgeRef === bridge) {
                            voiceBridgeRef = null
                        }
                        webViewRef = null
                        webViewSession += 1
                    }.also { wv ->
                        webViewRef = wv
                        wv.loadUrl("$ASSET_ORIGIN/index.html")
                    }
                },
                onRelease = { wv ->
                    voiceBridgeRef?.shutdown()
                    voiceBridgeRef = null
                    if (webViewRef === wv) {
                        webViewRef = null
                    }
                    (wv.parent as? ViewGroup)?.removeView(wv)
                    wv.destroy()
                }
            )
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
private fun createGameWebView(
    context: Context,
    voiceBridge: AndroidVoiceBridge,
    onRendererLost: () -> Unit
): WebView {
    return WebView(context).apply {
        layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        setBackgroundColor(Color.parseColor("#06080F"))

        isLongClickable = false
        setOnLongClickListener { true }
        isHapticFeedbackEnabled = false

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
        }

        addJavascriptInterface(voiceBridge, "AndroidVoice")

        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
            allowFileAccess = false
            allowContentAccess = false
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        webChromeClient = WebChromeClient()
        webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return null
                if (uri.scheme == "https" && uri.host == "appassets.androidplatform.net") {
                    val rawPath = uri.path?.removePrefix("/")?.ifEmpty { "index.html" } ?: "index.html"
                    return openAssetResponse(context, rawPath)
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                val didCrash = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    detail?.didCrash() ?: true
                } else {
                    true
                }
                Log.w(TAG, "WebView render process gone (didCrash=$didCrash); recreating WebView")
                view?.post {
                    (view.parent as? ViewGroup)?.removeView(view)
                    runCatching { view.destroy() }
                    onRendererLost()
                }
                return true
            }
        }
    }
}

private fun openAssetResponse(context: Context, assetPath: String): WebResourceResponse? {
    return try {
        val inputStream = context.assets.open(assetPath)
        val mimeType = when {
            assetPath.endsWith(".html", ignoreCase = true) -> "text/html"
            assetPath.endsWith(".css", ignoreCase = true) -> "text/css"
            assetPath.endsWith(".js", ignoreCase = true) ||
                assetPath.endsWith(".mjs", ignoreCase = true) -> "application/javascript"
            assetPath.endsWith(".json", ignoreCase = true) -> "application/json"
            assetPath.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
            assetPath.endsWith(".png", ignoreCase = true) -> "image/png"
            else -> "application/octet-stream"
        }
        val headers = mapOf(
            "Access-Control-Allow-Origin" to "*",
            "Cache-Control" to "no-store, no-cache, must-revalidate"
        )
        WebResourceResponse(mimeType, "UTF-8", 200, "OK", headers, inputStream)
    } catch (_: IOException) {
        null
    }
}
