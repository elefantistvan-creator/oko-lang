package com.lfantstudio.okoling;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.content.pm.PackageManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Locale;

/**
 * A Satzbau tanuló rész: a weboldal (GitHub Pages) saját ablakban.
 * Az "OkoApp" híd adja a felolvasást (a telefon TTS-e), az offline fordítót és a Gyors fordító előzményeit.
 */
public class MainActivity extends Activity {
    static final String URL = "https://elefantistvan-creator.github.io/oko-lang/?app=1";
    WebView web;
    TextToSpeech tts;
    boolean ttsOk;
    final java.util.Map<String, Translator> trs = new java.util.HashMap<>();   // "hu>de", "de>ro" … igény szerint
    String seqId;   // a futó felolvasás-sorozat visszahívása

    int navB = 0, topB = 0;
    void pushInsets() {
        if (web == null) return;
        float d = getResources().getDisplayMetrics().density;
        web.evaluateJavascript("document.documentElement.style.setProperty('--nb','" + Math.round(navB / d) + "px');document.documentElement.style.setProperty('--sb','" + Math.round(topB / d) + "px')", null);
    }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0D141D);   // a nyitókép háttere: indításkor ne villanjon más szín
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // a haladás (localStorage) itt marad meg
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        // 2026-12-24: a telefon alsó menüsora (edge-to-edge) – a magasságát átadjuk az oldalnak (--nb), hogy a gombok ne csússzanak alá
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) { pushInsets(); }
        });
        web.setOnApplyWindowInsetsListener((v, ins) -> { navB = ins.getSystemWindowInsetBottom(); topB = ins.getSystemWindowInsetTop(); pushInsets(); return ins; });
        // kamera a weboldalnak (QR-beolvasás az asztali gép összekötéséhez): csak a saját oldalunk kaphatja meg, és csak a videót
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    boolean own = r.getOrigin() != null && r.getOrigin().toString().startsWith("https://elefantistvan-creator.github.io");
                    boolean video = false; for (String x : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) video = true;
                    if (!own || !video) { r.deny(); return; }
                    if (checkSelfPermission("android.permission.CAMERA") == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{ PermissionRequest.RESOURCE_VIDEO_CAPTURE });
                    else { pendingCam = r; requestPermissions(new String[]{ "android.permission.CAMERA" }, 42); }
                });
            }
        });
        web.addJavascriptInterface(new Bridge(), "OkoApp");


        tts = new TextToSpeech(this, st -> {
            ttsOk = (st == TextToSpeech.SUCCESS);
            if (ttsOk) {
                tts.setLanguage(Locale.forLanguageTag(getSharedPreferences("sg", MODE_PRIVATE).getString("tts", "de-DE")));
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) {}
                    @Override public void onDone(String id) { if (id.startsWith("last:")) finishSeq(true); }
                    @Override public void onError(String id) { if (id.startsWith("last:")) finishSeq(false); }
                });
            }
        });

        if (b != null) web.restoreState(b); else web.loadUrl(URL);
    }

    PermissionRequest pendingCam;
    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 43) {                                             // mikrofon a Mondd ki!-hez
            String id = pendingListen; pendingListen = null;
            if (id != null) { if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startListen(pendingTag, id); else callback(id, false, "perm"); }
            return;
        }
        if (code == 42 && pendingCam != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) pendingCam.grant(new String[]{ PermissionRequest.RESOURCE_VIDEO_CAPTURE }); else pendingCam.deny();
            pendingCam = null;
        }
    }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }

    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    @Override protected void onResume() {
        super.onResume();
        Notify.opened(this);                    // reakció: újra napi értesítés, és megjegyzi, mikor szokta használni
        // visszatéréskor (pl. a Gyors fordítóból) frissül a Fordító fül, hogy az új mondatok bekerüljenek
        web.evaluateJavascript("try{ if(window.S && S.tab==='f' && typeof home==='function') home(); }catch(e){}", null);
    }

    @Override protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (rec != null) { try { rec.destroy(); } catch (Exception e) {} }
        for (Translator t : trs.values()) t.close();
        web.destroy();
        super.onDestroy();
    }

    // ---------- Mondd ki! (2026-12-23): a telefon beszédfelismerője; a hangerő-jel élőben megy a weboldalnak a hullámhoz ----------
    SpeechRecognizer rec; String pendingListen, pendingTag;
    long rmsT;
    // Javítás (2026-12-23): újrainduláskor az Android felismerője néha azonnal „nem hallott semmit” hibát ad, mielőtt figyelne
    // (ERROR_NO_MATCH / BUSY / CLIENT a hallgatás előtt). Ilyenkor csendben újraindítjuk (legfeljebb 3-szor), és csak valódi csend
    // után mondjuk, hogy nem hallottunk semmit. A felismerőt nem bontjuk le minden alkalommal (az okozza a hibát), csak leállítjuk.
    void startListen(String tag, String id) { startListen(tag, id, 0); }
    void startListen(String tag, String id, int retry) {
        runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(this)) { callback(id, false, "na"); return; }
            if (tts != null) tts.stop();
            if (rec == null) rec = SpeechRecognizer.createSpeechRecognizer(this);
            else { try { rec.cancel(); } catch (Exception e) {} }
            final boolean[] done = { false }, heard = { false };
            final long t0 = System.currentTimeMillis();
            rec.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle b) {}
                public void onBeginningOfSpeech() { heard[0] = true; }
                public void onRmsChanged(float v) {
                    long now = System.currentTimeMillis(); if (now - rmsT < 50) return; rmsT = now;
                    web.evaluateJavascript("window.__okoRms&&__okoRms(" + v + ")", null);
                }
                public void onBufferReceived(byte[] b) {}
                public void onEndOfSpeech() {}
                public void onError(int e) {
                    if (done[0]) return; done[0] = true;
                    boolean early = !heard[0] && System.currentTimeMillis() - t0 < 1500
                        && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == SpeechRecognizer.ERROR_CLIENT);
                    if (early && retry < 3) {                                // hamis „semmi” – újra, rövid szünet után
                        if (e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || retry >= 1) { try { rec.destroy(); } catch (Exception x) {} rec = null; }
                        web.postDelayed(() -> startListen(tag, id, retry + 1), 250 + retry * 200);
                        return;
                    }
                    // nem értett / nem hallott semmit: üres eredmény (a weboldal nem számolja bele a keretbe)
                    if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) callback(id, true, "[]");
                    else callback(id, false, e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "perm" : "e" + e);
                }
                public void onResults(Bundle b) {
                    if (done[0]) return; done[0] = true;
                    java.util.ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    float[] cf = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);   // mennyire biztos (nem minden telefon adja)
                    JSONArray c = new JSONArray();
                    if (cf != null) for (float f : cf) { try { c.put((double) f); } catch (Exception e) {} }
                    JSONObject o = new JSONObject();
                    try { o.put("a", new JSONArray(r == null ? new java.util.ArrayList<String>() : r)); o.put("c", c); } catch (Exception e) {}
                    callback(id, true, o.toString());
                }
                public void onPartialResults(Bundle b) {}
                public void onEvent(int t, Bundle b) {}
            });
            Intent in = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, tag).putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, tag)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5).putExtra(RecognizerIntent.EXTRA_CONFIDENCE_SCORES, true);
            try { rec.startListening(in); }
            catch (Exception e) { if (retry < 3) { rec = null; web.postDelayed(() -> startListen(tag, id, retry + 1), 300); } else callback(id, false, "err"); }
        });
    }

    /** Android 13-tól az értesítéshez egyszer engedélyt kell kérni: akkor kérjük, amikor már van miről kérdezni. */
    void askNotifyPermission() {
        if (android.os.Build.VERSION.SDK_INT < 33) return;
        if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") == android.content.pm.PackageManager.PERMISSION_GRANTED) return;
        android.content.SharedPreferences p = getSharedPreferences("nt", MODE_PRIVATE);
        if (p.getBoolean("asked", false)) return;
        p.edit().putBoolean("asked", true).apply();
        runOnUiThread(() -> requestPermissions(new String[]{ "android.permission.POST_NOTIFICATIONS" }, 41));
    }

    void callback(String id, boolean ok, String data) {
        String js = "window.__oko && window.__oko(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(data == null ? "" : data) + ")";
        runOnUiThread(() -> web.evaluateJavascript(js, null));
    }
    /** Hang kiválasztása név szerint; üres vagy ismeretlen név: a nyelv alaphangja marad. */
    String curVoice = "";
    void useVoice(String name) {
        if (name == null) name = "";
        if (name.equals(curVoice)) return;
        try {
            if (name.isEmpty()) { tts.setLanguage(tts.getVoice() != null ? tts.getVoice().getLocale() : Locale.getDefault()); curVoice = ""; return; }
            for (android.speech.tts.Voice v : tts.getVoices()) if (v.getName().equals(name)) { tts.setVoice(v); curVoice = name; return; }
        } catch (Exception e) {}
    }
    void finishSeq(boolean ok) { String id = seqId; seqId = null; if (id != null) callback(id, ok, ""); }

    class Bridge {
        // ---- Gyors fordító beállítása a Fordító menüből (2026-12-27) ----
        // állapot: Android-verzió, be van-e téve a csempe, kérhető-e rendszerablakkal (13+), tehető-e ikon a kezdőképernyőre (8+)
        @JavascriptInterface public String qtState() {
            boolean pin = false;
            if (android.os.Build.VERSION.SDK_INT >= 26) { android.content.pm.ShortcutManager sm = getSystemService(android.content.pm.ShortcutManager.class); pin = sm != null && sm.isRequestPinShortcutSupported(); }
            return "{\"sdk\":" + android.os.Build.VERSION.SDK_INT + ",\"tile\":" + getSharedPreferences("sg", MODE_PRIVATE).getBoolean("tile", false)
                + ",\"ask\":" + (android.os.Build.VERSION.SDK_INT >= 33) + ",\"pin\":" + pin + "}";
        }
        // Android 13+: a rendszer saját ablaka („Okoling csempe hozzáadása?”), egy koppintás
        @JavascriptInterface public void qtAddTile() {
            if (android.os.Build.VERSION.SDK_INT < 33) return;
            runOnUiThread(() -> {
                try {
                    android.app.StatusBarManager sbm = getSystemService(android.app.StatusBarManager.class);
                    sbm.requestAddTileService(new android.content.ComponentName(MainActivity.this, TranslateTile.class), getString(R.string.tile),
                        android.graphics.drawable.Icon.createWithResource(MainActivity.this, R.drawable.ic_tile), getMainExecutor(), r -> {
                            boolean ok = r == android.app.StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED || r == android.app.StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED;
                            if (ok) getSharedPreferences("sg", MODE_PRIVATE).edit().putBoolean("tile", true).apply();
                            web.evaluateJavascript("window.okoQtRes&&okoQtRes('tile'," + (ok ? 1 : 0) + ")", null);
                        });
                } catch (Exception e) { web.evaluateJavascript("window.okoQtRes&&okoQtRes('tile',-1)", null); }
            });
        }
        // kezdőképernyő-ikon: csak a Gyors fordítót nyitja (a rendszer kérdezi meg)
        @JavascriptInterface public void qtPin() {
            if (android.os.Build.VERSION.SDK_INT < 26) return;
            runOnUiThread(() -> {
                try {
                    android.content.pm.ShortcutManager sm = getSystemService(android.content.pm.ShortcutManager.class);
                    Intent i = new Intent(Intent.ACTION_MAIN).setClass(MainActivity.this, QuickActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    android.content.pm.ShortcutInfo si = new android.content.pm.ShortcutInfo.Builder(MainActivity.this, "quick")
                        .setShortLabel(getString(R.string.quick_name)).setIcon(android.graphics.drawable.Icon.createWithResource(MainActivity.this, R.drawable.ic_quick))
                        .setIntent(i).build();
                    sm.requestPinShortcut(si, null);
                } catch (Exception e) { web.evaluateJavascript("window.okoQtRes&&okoQtRes('pin',-1)", null); }
            });
        }
        @JavascriptInterface public void speak(String text, double rate, double pitch) { speakV(text, rate, pitch, ""); }
        /** Felolvasás egy kiválasztott hanggal (üres név = a nyelv alaphangja). */
        @JavascriptInterface public void speakV(String text, double rate, double pitch, String voice) {
            if (!ttsOk || text == null) return;
            useVoice(voice);
            tts.setSpeechRate((float) rate); tts.setPitch((float) pitch);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "one");
        }
        /** A tanult nyelv telepített hangjai: [{n:név, net:kell-e hozzá internet}] – a helyiek elöl. */
        @JavascriptInterface public String voices() {
            JSONArray out = new JSONArray();
            if (!ttsOk) return out.toString();
            try {
                String lang = tts.getVoice() != null ? tts.getVoice().getLocale().getLanguage() : Locale.getDefault().getLanguage();
                java.util.List<android.speech.tts.Voice> vs = new java.util.ArrayList<>();
                for (android.speech.tts.Voice v : tts.getVoices()) {
                    if (!v.getLocale().getLanguage().equals(lang)) continue;
                    if (v.getFeatures() != null && v.getFeatures().contains("notInstalled")) continue;
                    vs.add(v);
                }
                vs.sort((a, b) -> a.isNetworkConnectionRequired() == b.isNetworkConnectionRequired() ? a.getName().compareTo(b.getName()) : (a.isNetworkConnectionRequired() ? 1 : -1));
                for (android.speech.tts.Voice v : vs) out.put(new JSONObject().put("n", v.getName()).put("net", v.isNetworkConnectionRequired()).put("loc", v.getLocale().toLanguageTag()));
            } catch (Exception e) {}
            return out.toString();
        }

        @JavascriptInterface public void speakSeq(String json, String id) {
            if (!ttsOk) { callback(id, false, ""); return; }
            try {
                JSONArray a = new JSONArray(json);
                finishSeq(false);
                seqId = id;
                tts.stop();
                for (int i = 0; i < a.length(); i++) {
                    JSONObject o = a.getJSONObject(i);
                    // a sebesség/hangmagasság mondatonként: a szereplők hangja különbözik
                    useVoice(o.optString("v", ""));   // narrátor / női / férfi szereplő saját hangja
                    tts.setSpeechRate((float) o.optDouble("r", 0.85)); tts.setPitch((float) o.optDouble("p", 1));
                    String uid = (i == a.length() - 1 ? "last:" : "p:") + i;
                    tts.speak(o.optString("t"), i == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, uid);
                }
                if (a.length() == 0) finishSeq(true);
            } catch (Exception e) { callback(id, false, ""); }
        }

        // a telefon megosztás-ablaka (pl. a gépes link elküldése magának) – az app nem kapja vissza, kinek ment
        @JavascriptInterface public void share(String text) {
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, text); startActivity(Intent.createChooser(i, "Okoling")); });
        }
        @JavascriptInterface public void exit() { runOnUiThread(MainActivity.this::finish); }   // kilépés gomb a menüben
        @JavascriptInterface public void stopSpeak() { if (tts != null) tts.stop(); finishSeq(false); }

        @JavascriptInterface public void translate(String text, String from, String to, String id) {
            String key = from + ">" + to;
            Translator tr = trs.get(key);
            if (tr == null) { tr = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(Lang.mlkit(from)).setTargetLanguage(Lang.mlkit(to)).build()); trs.put(key, tr); }
            final Translator t0 = tr;
            tr.downloadModelIfNeeded(new DownloadConditions.Builder().build())
                .addOnSuccessListener(x -> t0.translate(text)
                    .addOnSuccessListener(t -> callback(id, true, t))
                    .addOnFailureListener(e -> callback(id, false, "translate")))
                .addOnFailureListener(e -> callback(id, false, "model"));
        }

        /** A Gyors fordító előzményei (a weboldal átveszi őket a Fordító listába). */
        @JavascriptInterface public String quickList() {
            return getSharedPreferences("sg", MODE_PRIVATE).getString("hist", "[]");
        }

        /** Fordító-keret: a weboldal megadja a napi keretet és a saját fogyását; visszaadja, mennyit használt ma a Gyors fordító. */
        @JavascriptInterface public void setDev(String d) { Claude.setDev(MainActivity.this, d); }   // a Gyors fordító a szerveren át fordít
        @JavascriptInterface public int setTr(int cap, int webN) {
            getSharedPreferences("sg", MODE_PRIVATE).edit().putInt("trCap", cap).putString("trWebDay", Claude.today()).putInt("trWebN", webN).apply();
            return Claude.qtUsed(MainActivity.this);
        }
        /** Claude: van-e kulcs, mennyi ment el ma (a kulcsot magát sosem adja ki). */
        @JavascriptInterface public String claudeInfo() {
            try { return new JSONObject().put("has", Claude.hasKey(MainActivity.this)).put("used", Claude.usedToday(MainActivity.this)).put("max", Claude.MAX_PER_DAY)
                    .put("today", Claude.costToday(MainActivity.this)).put("total", Claude.costTotal(MainActivity.this))
                    .put("bal", Claude.balance(MainActivity.this)).put("start", Claude.balanceStart(MainActivity.this)).toString(); }
            catch (Exception e) { return "{}"; }
        }
        /** Induló egyenleg (dollár) – innen számolja a becsült maradékot. */
        @JavascriptInterface public void setBalance(String v) {
            try { Claude.setBalance(MainActivity.this, Double.parseDouble(v.replace(',', '.'))); } catch (Exception e) {}
        }
        /** Saját ablak a kulcs beírásához – a kulcs nem megy át a weboldalon. */
        @JavascriptInterface public void openKeyDialog(String id) {
            runOnUiThread(() -> Claude.keyDialog(MainActivity.this, () -> callback(id, true, Claude.hasKey(MainActivity.this) ? "1" : "0")));
        }
        /** A weboldal kérdése a Claude-hoz (Gyakorló, Téma, Fordító fül). */
        @JavascriptInterface public void claude(String prompt, int maxTokens, String id) {
            Claude.ask(MainActivity.this, prompt, Math.max(100, Math.min(maxTokens, 2000)), new Claude.Done() {
                public void ok(String t) { callback(id, true, t); }
                public void fail(String code) { callback(id, false, code); }
            });
        }

        /** A weboldal nyelvválasztása: a Gyors fordító is ezt a nyelvet használja. */
        @JavascriptInterface public void setLang(String code) { Lang.set(MainActivity.this, code); }
        @JavascriptInterface public void setTarget(String code) { Lang.setTarget(MainActivity.this, code); }
        /** A tanult nyelv felolvasója (pl. "de-DE", "en-GB", "es-ES"); a weboldal a nyelvválasztáskor szól. */
        @JavascriptInterface public void setTtsLang(String tag) {
            getSharedPreferences("sg", MODE_PRIVATE).edit().putString("tts", tag).apply();
            runOnUiThread(() -> { if (tts != null) { tts.setLanguage(Locale.forLanguageTag(tag)); curVoice = ""; } });
        }

        /** Oko kérdése: a szókészlet az értesítéshez (az utolsó 5 tanult + a következő szavak, 3 válasszal). */
        @JavascriptInterface public void notifyPool(String json) {
            Notify.setPool(MainActivity.this, json);
            askNotifyPermission();
        }
        /** Az értesítésben adott válaszok (egyszer adja ki, utána törli). */
        @JavascriptInterface public String notifyTest(int min) {           // Tesztpult: napi jelzés próbája (5 perc / 1 óra / szokásos idő)
            askNotifyPermission();
            return String.valueOf(Notify.testIn(MainActivity.this, min));
        }
        @JavascriptInterface public void listen(String tag, String id) {
            if (checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED) { startListen(tag, id); return; }
            pendingListen = id; pendingTag = tag;
            runOnUiThread(() -> requestPermissions(new String[]{ "android.permission.RECORD_AUDIO" }, 43));
        }
        @JavascriptInterface public void listenStop() { runOnUiThread(() -> { if (rec != null) { try { rec.cancel(); rec.destroy(); } catch (Exception e) {} rec = null; } }); }
        @JavascriptInterface public String notifyAnswers() { return Notify.takeAnswers(MainActivity.this); }

        @JavascriptInterface public void openQuick() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, QuickActivity.class)));
        }
    }
}
