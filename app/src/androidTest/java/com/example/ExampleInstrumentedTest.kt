package com.example

import android.os.SystemClock
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.core.app.ActivityScenario
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

@RunWith(AndroidJUnit4::class)
class ExampleInstrumentedTest {
  @Test
  fun gameLoadsAndSessionTrackerStarts() {
    val scenario = ActivityScenario.launch(MainActivity::class.java)
    try {
      val deadline = SystemClock.uptimeMillis() + TimeUnit.SECONDS.toMillis(180)
      var gameReady = false

      while (!gameReady && SystemClock.uptimeMillis() < deadline) {
        val result = AtomicBoolean(false)
        val evaluated = CountDownLatch(1)
        scenario.onActivity { activity ->
          val webView = activity.window.decorView.findWebView()
          if (webView == null) {
            evaluated.countDown()
          } else {
            webView.evaluateJavascript(
              """(() => {
                const loading = document.getElementById('loading-screen');
                const menu = document.getElementById('start-menu');
                return !!loading && loading.classList.contains('hidden') &&
                  !!menu && !menu.classList.contains('hidden') &&
                  !!document.querySelector('#game-container canvas') &&
                  window.__ekoSessionTrackerStarted === true &&
                  !!localStorage.getItem('eko-blitz-device-id-v1');
              })()"""
            ) { value ->
              result.set(value == "true")
              evaluated.countDown()
            }
          }
        }
        evaluated.await(2, TimeUnit.SECONDS)
        gameReady = result.get()
        if (!gameReady) SystemClock.sleep(500)
      }

      assertTrue(
        "The game did not reach its menu with WebGL and persistent session tracking within 180 seconds.",
        gameReady
      )
    } finally {
      scenario.close()
    }
  }
}

private fun View.findWebView(): WebView? {
  if (this is WebView) return this
  if (this is ViewGroup) {
    for (index in 0 until childCount) {
      getChildAt(index).findWebView()?.let { return it }
    }
  }
  return null
}
