package net.malbit.comic;

import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.util.Locale;

/* 말빛 마법소녀: 만화 게임 HTML 한 파일을 앱 안에서 연다. 권한이 하나도 없고(인터넷·마이크 없음), 앱 밖 주소는 불러오지 않는다.
   다리(Android): 한국어 읽어 주기(TTS), 종료. 기기에 한국어 음성이 없으면 ttsState()가 -1이고 화면은 그대로 동작한다. */
public class Main extends Activity {
  static final String HOST = "https://appassets.androidplatform.net/";
  WebView web;
  TextToSpeech tts;
  volatile int ttsState = 0; // 0 준비 중, 1 한국어 가능, -1 불가

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    requestWindowFeature(Window.FEATURE_NO_TITLE);
    try { getWindow().getClass().getMethod("setStatusBarColor", int.class).invoke(getWindow(), 0xFF2A1E44); } catch (Throwable t) {}
    web = new WebView(this);
    web.setBackgroundColor(0xFF2A1E44);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setSupportZoom(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, String url) {
        try {
          if (url.startsWith(HOST)) return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
        } catch (Exception e) {}
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith(HOST); }
    });
    web.addJavascriptInterface(new Bridge(), "Android");
    setContentView(web);
    try {
      tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
        @Override public void onInit(int status) {
          if (status != TextToSpeech.SUCCESS) { ttsState = -1; return; }
          int r = tts.setLanguage(Locale.KOREAN);
          ttsState = r >= TextToSpeech.LANG_AVAILABLE ? 1 : -1;
        }
      });
    } catch (Exception e) { ttsState = -1; }
    if (b != null) web.restoreState(b); else web.loadUrl(HOST + "index.html");
  }

  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override public void onBackPressed() { web.loadUrl("javascript:window.__back&&window.__back()"); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() {
    if (tts != null) { tts.stop(); tts.shutdown(); }
    super.onDestroy();
  }

  class Bridge {
    @JavascriptInterface public int ttsState() { return ttsState; }
    @JavascriptInterface public void speak(String text, double rate) {
      if (ttsState != 1) return;
      tts.setSpeechRate((float) Math.max(0.5, Math.min(1.5, rate)));
      tts.speak(text, TextToSpeech.QUEUE_FLUSH, null);
    }
    @JavascriptInterface public void exit() { runOnUiThread(new Runnable() { public void run() { finish(); } }); }
  }
}
