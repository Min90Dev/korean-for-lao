package net.ko4lao.write;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;

public class Main extends Activity {
  static final String HOST = "https://appassets.androidplatform.net/";
  static final int REQ_SAVE = 11, REQ_OPEN = 12;
  WebView web;
  TextToSpeech tts;
  volatile int ttsState = 0; // 0 starting, 1 Korean ready, -1 unavailable
  String pendingSave, restoreText;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    requestWindowFeature(Window.FEATURE_NO_TITLE);
    try { getWindow().getClass().getMethod("setStatusBarColor", int.class).invoke(getWindow(), 0xFF1E4BB8); } catch (Throwable t) {}
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false);
    s.setSupportZoom(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, String url) {
        try {
          if (url.startsWith(HOST)) {
            return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
          }
        } catch (Exception e) {}
        // Nothing else is ever loaded: the app has no internet permission.
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith(HOST); }
    });
    web.addJavascriptInterface(new Bridge(), "Android");
    setContentView(web);
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      @Override public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) { ttsState = -1; return; }
        int r = tts.setLanguage(Locale.KOREAN);
        ttsState = r >= TextToSpeech.LANG_AVAILABLE ? 1 : -1;
      }
    });
    if (b != null) web.restoreState(b);
    else web.loadUrl(HOST + "index.html");
  }

  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

  @Override public void onBackPressed() { web.loadUrl("javascript:window.__back&&window.__back()"); }

  @Override protected void onDestroy() {
    if (tts != null) { tts.stop(); tts.shutdown(); }
    super.onDestroy();
  }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    super.onActivityResult(req, res, data);
    Uri uri = (res == RESULT_OK && data != null) ? data.getData() : null;
    if (req == REQ_SAVE) {
      boolean ok = false;
      if (uri != null && pendingSave != null) {
        try { OutputStream o = getContentResolver().openOutputStream(uri); o.write(pendingSave.getBytes("UTF-8")); o.close(); ok = true; } catch (Exception e) {}
      }
      pendingSave = null;
      if (uri != null) web.loadUrl("javascript:window.__bkDone&&window.__bkDone(" + ok + ")");
    } else if (req == REQ_OPEN && uri != null) {
      try {
        InputStream in = getContentResolver().openInputStream(uri);
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192]; int n; long total = 0;
        while ((n = in.read(buf)) > 0) { bo.write(buf, 0, n); total += n; if (total > 5000000) break; }
        in.close();
        restoreText = bo.toString("UTF-8");
      } catch (Exception e) { restoreText = ""; }
      web.loadUrl("javascript:window.__restorePull&&window.__restorePull()");
    }
  }

  class Bridge {
    @JavascriptInterface public int ttsState() { return ttsState; }
    @JavascriptInterface public void speak(String text, double rate) {
      if (ttsState != 1) return;
      tts.setSpeechRate((float) Math.max(0.5, Math.min(1.5, rate)));
      tts.speak(text, TextToSpeech.QUEUE_FLUSH, null);
    }
    @JavascriptInterface public void saveBackup(final String name, final String json) {
      runOnUiThread(new Runnable() { public void run() {
        pendingSave = json;
        Intent i = new Intent("android.intent.action.CREATE_DOCUMENT");
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/json");
        i.putExtra("android.intent.extra.TITLE", name);
        try { startActivityForResult(i, REQ_SAVE); } catch (Exception e) { web.loadUrl("javascript:window.__bkDone&&window.__bkDone(false)"); }
      }});
    }
    @JavascriptInterface public void pickBackup() {
      runOnUiThread(new Runnable() { public void run() {
        Intent i = new Intent("android.intent.action.OPEN_DOCUMENT");
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try { startActivityForResult(i, REQ_OPEN); } catch (Exception e) {}
      }});
    }
    @JavascriptInterface public String takeRestore() { String t = restoreText; restoreText = null; return t == null ? "" : t; }
    @JavascriptInterface public void exit() { runOnUiThread(new Runnable() { public void run() { finish(); } }); }
  }
}
