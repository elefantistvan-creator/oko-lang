package com.lfantstudio.okoling;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.media.AudioManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

/**
 * Satzbau Gyors – egy képernyős fordító.
 * Zárt telefonon a zár FÖLÖTT nyílik meg (showWhenLocked): csak a fordító látszik, az előzmények nem.
 * Beszéd -> a telefon beszédfelismerője, fordítás -> Google ML Kit (offline), kimondás -> a telefon TTS-e.
 */
public class QuickActivity extends Activity {
    static final String EXTRA_LISTEN = "listen";
    static final int REQ_MIC = 7;
    static final int BG = 0xFF0E1420, CARD = 0xFF182033, TXT = 0xFFE9EDF3, MUT = 0xFF9AA6B8, ACC = 0xFF4EA1FF, GOLD = 0xFFFFD166;

    boolean huToDe = true;                 // irány: a tanuló nyelve -> német (vagy fordítva); a név maradt a régi
    String L;                              // a tanuló nyelve (hu, ro …) – Lang.get
    String TG;                             // a tanult nyelv (alapból de) – Lang.target
    Translator trHuDe, trDeHu;
    boolean readyHuDe, readyDeHu;
    SpeechRecognizer sr;
    boolean listening;
    // folyamatos felvétel: a felismerő csendnél magától leáll – ilyenkor újraindítjuk, a szöveget gyűjtjük, amíg ⏹-t nem nyomnak
    boolean wantListen;
    final StringBuilder acc = new StringBuilder();
    String partial = "";
    final Handler ui = new Handler(Looper.getMainLooper());
    boolean muted;
    TextToSpeech tts;
    boolean ttsOk;
    SharedPreferences prefs;

    EditText input;
    TextView result, status, dirBtn, histTitle;
    Button micBtn;
    LinearLayout histBox;
    Button openApp;   // csak feloldott telefonon: a mondatok a Satzbau Fordító listájába kerülnek
    String lastResult = "";
    boolean lastDir = true;
    boolean slow;             // 🐢 lassú felolvasás (tanuláshoz)   // az utolsó eredmény iránya (true = német szöveg)

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        prefs = getSharedPreferences("sg", MODE_PRIVATE);
        L = Lang.get(this); TG = Lang.target(this);
        huToDe = prefs.getBoolean("huToDe", true);
        slow = prefs.getBoolean("slow", false);
        buildUi();
        trHuDe = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(Lang.mlkit(L)).setTargetLanguage(Lang.mlkit(TG)).build());
        trDeHu = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(Lang.mlkit(TG)).setTargetLanguage(Lang.mlkit(L)).build());
        status.setText(Lang.tx(L, "ready"));   // a telefon saját fordítóját nem használjuk (gyenge minőség) – 2026-12-22
        tts = new TextToSpeech(this, st -> ttsOk = (st == TextToSpeech.SUCCESS));
        if (getIntent().getBooleanExtra(EXTRA_LISTEN, false)) input.post(this::startListening);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (i.getBooleanExtra(EXTRA_LISTEN, false)) startListening();
    }

    @Override protected void onResume() { super.onResume(); if (!Lang.get(this).equals(L) || !Lang.target(this).equals(TG)) { recreate(); return; } refreshLockState(); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) refreshLockState(); }

    @Override protected void onPause() { super.onPause(); if (listening) { wantListen = false; finishListening(); } mute(false); }
    @Override protected void onDestroy() {
        mute(false);
        if (sr != null) sr.destroy();
        if (tts != null) tts.shutdown();
        trHuDe.close(); trDeHu.close();
        super.onDestroy();
    }

    boolean isLocked() {
        KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        return km != null && km.isKeyguardLocked();
    }

    // ---------- felület ----------
    int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }
    GradientDrawable round(int color, int radiusDp, int strokeColor) {
        GradientDrawable g = new GradientDrawable(); g.setColor(color); g.setCornerRadius(dp(radiusDp));
        if (strokeColor != 0) g.setStroke(dp(1), strokeColor);
        return g;
    }
    Button btn(String t, int bg, int fg) {
        Button b = new Button(this); b.setText(t); b.setAllCaps(false); b.setTextColor(fg); b.setTextSize(17);
        b.setBackground(round(bg, 14, 0)); b.setPadding(dp(14), dp(10), dp(14), dp(10)); b.setStateListAnimator(null);
        return b;
    }

    void buildUi() {
        ScrollView sv = new ScrollView(this); sv.setBackgroundColor(BG); sv.setFillViewport(true);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(18), dp(28), dp(18), dp(24));
        sv.addView(root);

        LinearLayout top = new LinearLayout(this); top.setGravity(Gravity.CENTER_VERTICAL);
        TextView title = new TextView(this); title.setText(Lang.tx(L, "title")); title.setTextColor(TXT); title.setTextSize(20); title.setTypeface(Typeface.DEFAULT_BOLD);
        top.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        dirBtn = new TextView(this); dirBtn.setTextColor(TXT); dirBtn.setTextSize(16); dirBtn.setTypeface(Typeface.DEFAULT_BOLD);
        dirBtn.setPadding(dp(14), dp(8), dp(14), dp(8)); dirBtn.setBackground(round(CARD, 20, 0x553A4A66));
        dirBtn.setOnClickListener(v -> { huToDe = !huToDe; prefs.edit().putBoolean("huToDe", huToDe).apply(); showDir(); });
        top.addView(dirBtn);
        root.addView(top);

        input = new EditText(this);
        input.setTextColor(TXT); input.setHintTextColor(0xFF5D6B82); input.setTextSize(20);
        input.setBackground(round(CARD, 14, 0x333A4A66)); input.setPadding(dp(14), dp(14), dp(14), dp(14));
        input.setMinLines(2); input.setGravity(Gravity.TOP | Gravity.START);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        input.setImeOptions(EditorInfo.IME_ACTION_DONE);
        input.setRawInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        input.setOnEditorActionListener((v, id, e) -> { if (id == EditorInfo.IME_ACTION_DONE) { translate(); return true; } return false; });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(16);
        root.addView(input, lp);

        LinearLayout row = new LinearLayout(this); row.setGravity(Gravity.CENTER);
        micBtn = btn(Lang.tx(L, "say"), ACC, 0xFFFFFFFF); micBtn.setTextSize(20);
        micBtn.setSoundEffectsEnabled(false);   // a gomb ne kattogjon
        micBtn.setOnClickListener(v -> { if (listening) stopListening(); else startListening(); });
        Button go = btn(Lang.tx(L, "go"), CARD, TXT);
        go.setOnClickListener(v -> translate());
        LinearLayout.LayoutParams a = new LinearLayout.LayoutParams(0, dp(64), 2); a.rightMargin = dp(10);
        row.addView(micBtn, a);
        row.addView(go, new LinearLayout.LayoutParams(0, dp(64), 1));
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(12);
        root.addView(row, lp);

        result = new TextView(this); result.setTextColor(GOLD); result.setTextSize(26); result.setTypeface(Typeface.DEFAULT_BOLD);
        result.setPadding(dp(14), dp(16), dp(14), dp(16)); result.setBackground(round(0xFF121A2A, 14, 0x55FFD166));
        result.setMinHeight(dp(80)); result.setTextIsSelectable(true);
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(18);
        root.addView(result, lp);

        LinearLayout row2 = new LinearLayout(this); row2.setGravity(Gravity.END);
        Button say = btn(Lang.tx(L, "read"), CARD, TXT); say.setOnClickListener(v -> speak(lastResult, lastDir));
        Button cp = btn(Lang.tx(L, "copy"), CARD, TXT); cp.setOnClickListener(v -> copy(lastResult));
        Button sl = btn(slow ? "🐢" : "🐇", CARD, TXT);
        sl.setOnClickListener(v -> { slow = !slow; prefs.edit().putBoolean("slow", slow).apply(); sl.setText(slow ? "🐢" : "🐇"); speak(lastResult, lastDir); });
        LinearLayout.LayoutParams c = new LinearLayout.LayoutParams(-2, -2); c.rightMargin = dp(8);
        row2.addView(sl, c); row2.addView(say, c); row2.addView(cp);
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8);
        root.addView(row2, lp);

        status = new TextView(this); status.setTextColor(MUT); status.setTextSize(14);
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(10);
        root.addView(status, lp);

        histTitle = new TextView(this); histTitle.setText(Lang.tx(L, "hist")); histTitle.setTextColor(TXT); histTitle.setTextSize(17); histTitle.setTypeface(Typeface.DEFAULT_BOLD);
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(24);
        root.addView(histTitle, lp);
        histBox = new LinearLayout(this); histBox.setOrientation(LinearLayout.VERTICAL);
        root.addView(histBox);
        openApp = btn(Lang.tx(L, "practice"), CARD, TXT);
        openApp.setOnClickListener(v -> { startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); });
        lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(16);
        root.addView(openApp, lp);

        setContentView(sv);
        showDir();
    }

    void showDir() {
        dirBtn.setText(huToDe ? Lang.upper(L) + " → " + Lang.upper(TG) : Lang.upper(TG) + " → " + Lang.upper(L));
        input.setHint(huToDe ? Lang.tx(L, "hint") : Lang.sayIn(TG));
    }

    void refreshLockState() {
        boolean locked = isLocked();
        histTitle.setVisibility(locked ? View.GONE : View.VISIBLE);
        histBox.setVisibility(locked ? View.GONE : View.VISIBLE);
        openApp.setVisibility(locked ? View.GONE : View.VISIBLE);
        if (!locked) drawHistory();
    }

    // ---------- fordító modellek ----------
    void downloadModels() {
        DownloadConditions dc = new DownloadConditions.Builder().build();
        if (!readyHuDe || !readyDeHu) status.setText(Lang.tx(L, "prep"));
        trHuDe.downloadModelIfNeeded(dc).addOnSuccessListener(x -> { readyHuDe = true; modelsReadyMsg(); })
            .addOnFailureListener(e -> status.setText(Lang.tx(L, "prepFail")));
        trDeHu.downloadModelIfNeeded(dc).addOnSuccessListener(x -> { readyDeHu = true; modelsReadyMsg(); })
            .addOnFailureListener(e -> {});
    }
    void modelsReadyMsg() { if (readyHuDe && readyDeHu && !listening) status.setText(Lang.tx(L, "ready")); }

    void translate() {
        String s = input.getText().toString().trim();
        if (s.isEmpty()) return;
        if (Claude.trLeft(this) <= 0) { status.setText(Lang.tx(L, "capOut")); return; }   // közös napi keret a Fordítóval
        boolean dir = huToDe;
        status.setText(Lang.tx(L, "working"));
            // Claude: természetes, hétköznapi fordítás; németről a szöveg lehet félrehallott osztrák/stájer beszéd is
            String name = Lang.english(L), tname = Lang.english(TG), noEn = "en".equals(L) ? "" : ", nothing in English";
            String variety = "de".equals(TG) ? "natural, everyday standard German (Hochdeutsch)" : "natural, everyday standard " + tname;
            String dialect = "de".equals(TG) ? ", and may be Austrian or Styrian dialect" : "";
            String prompt = dir
                ? "Translate the following " + name + " text into " + variety + ", as people really say it at work or in daily life. Translate ALL of it, sentence by sentence, keeping its full length and meaning; do not summarize or shorten. Output ONLY the " + tname + " translation: no explanation, no notes, no quotes" + noEn + ".\n<text>" + s + "</text>"
                : "The following " + tname + " text comes from speech recognition: it has no punctuation, may contain misheard words" + dialect + ". Translate ALL of it into natural " + name + ", sentence by sentence, keeping its full length; add sentence breaks where they belong; do not summarize, shorten or skip anything. Where a word is clearly misheard, use the most likely intended word. Output ONLY the " + name + " translation: no explanation, no notes about the text, no quotes" + noEn + ".\n<text>" + s + "</text>";
        Claude.Done cb = new Claude.Done() {
                public void ok(String t) { runOnUiThread(() -> { String r = t.replaceAll("^\"|\"$", "").trim(); showResult(s, r, dir, false); }); }
                public void fail(String code) { runOnUiThread(() -> status.setText(Lang.tx(L, "netFail"))); }
            };
        if (Claude.hasKey(this)) Claude.ask(this, prompt, 1500, cb);       // saját kulcs (teszt)
        else Claude.askServer(this, prompt, 1500, cb);                     // mindenki más: az Okoling szerverén át
    }
    /** ML Kit (offline) – ha nincs kulcs, nincs internet, vagy a Claude hibát adott. */
    void translateOffline(String s, boolean dir, String why) {
        Translator tr = dir ? trHuDe : trDeHu;
        tr.translate(s).addOnSuccessListener(t -> showResult(s, t, dir, why != null))
          .addOnFailureListener(e -> status.setText(Lang.tx(L, "fail")));
    }
    void showResult(String s, String t, boolean dir, boolean offline) {
        if (!Claude.hasKey(this)) Claude.qtUse(this);
        lastResult = t; lastDir = dir; result.setText(t);   // NEM olvassa fel magától: csak a 🔊 gombra
        status.setText(offline ? Lang.tx(L, "offlineNote") : "");
        addHistory(s, t, dir);
    }

    // ---------- beszéd ----------
    void startListening() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            if (isLocked()) status.setText(Lang.tx(L, "micLocked"));
            else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { status.setText(Lang.tx(L, "noRecog")); return; }
        if (tts != null) tts.stop();
        if (sr == null) { sr = SpeechRecognizer.createSpeechRecognizer(this); sr.setRecognitionListener(listener); }
        acc.setLength(0); partial = "";
        input.setText("");
        wantListen = true; listening = true;
        micBtn.setText(Lang.tx(L, "listening")); status.setText(huToDe ? Lang.tx(L, "speakNow") : Lang.sayIn(TG));
        mute(true);
        begin();
    }
    /** Egy felismerési kör indítása (újraindításkor is). */
    void begin() {
        if (!wantListen || sr == null) return;
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        String lang = huToDe ? Lang.speech(L) : Lang.speech(TG);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        // kérjük, hogy csendnél később álljon le (sok telefon figyelmen kívül hagyja – ezért van az újraindítás is)
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 6000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 6000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 15000L);
        try { sr.startListening(i); } catch (Exception e) { ui.postDelayed(this::begin, 300); }
    }
    /** A felhasználó ⏹-t nyomott: az utolsó kör eredményét még megvárjuk, aztán fordít. */
    void stopListening() {
        wantListen = false;
        if (sr != null) sr.stopListening();
        ui.postDelayed(() -> { if (listening) finishListening(); }, 1500);   // ha nem jönne több válasz
    }
    void finishListening() {
        if (!listening) return;
        doneListening(); mute(false);
        if (sr != null) sr.cancel();
        String text = (acc.toString() + " " + partial).trim();
        partial = "";
        if (!text.isEmpty()) { input.setText(text); translate(); }
        else status.setText(Lang.tx(L, "noMatch"));
    }
    void addChunk(String s) {
        if (s == null || s.trim().isEmpty()) return;
        if (acc.length() > 0) acc.append(' ');
        acc.append(s.trim());
        partial = "";
        input.setText(acc.toString());
    }
    /** A felismerő induló/leálló sípolásának némítása (csak rendszer- és értesítéshang; a zene/videó hangja marad). */
    void mute(boolean on) {
        if (on == muted) return;
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            int dir = on ? AudioManager.ADJUST_MUTE : AudioManager.ADJUST_UNMUTE;
            am.adjustStreamVolume(AudioManager.STREAM_SYSTEM, dir, 0);
            am.adjustStreamVolume(AudioManager.STREAM_NOTIFICATION, dir, 0);
            muted = on;
        } catch (Exception e) { muted = false; }   // pl. „Ne zavarjanak” módban a rendszer nem engedi – ilyenkor marad a hang
    }
    void doneListening() { listening = false; micBtn.setText(Lang.tx(L, "say")); }

    final RecognitionListener listener = new RecognitionListener() {
        @Override public void onReadyForSpeech(Bundle p) {}
        @Override public void onBeginningOfSpeech() {}
        @Override public void onRmsChanged(float v) {}
        @Override public void onBufferReceived(byte[] b) {}
        @Override public void onEndOfSpeech() {}
        @Override public void onError(int e) {
            boolean quiet = e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT;
            if (wantListen && (quiet || e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY)) {   // csak csend volt: megy tovább
                if (!partial.isEmpty()) addChunk(partial);
                ui.postDelayed(QuickActivity.this::begin, e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ? 400 : 120);
                return;
            }
            if (!wantListen && listening) { finishListening(); return; }   // a ⏹ után érkező hiba: amit eddig hallott, azt fordítja
            wantListen = false; doneListening(); mute(false);
            if (acc.length() > 0) { input.setText(acc.toString()); translate(); return; }
            status.setText(quiet ? Lang.tx(L, "noMatch")
                : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? Lang.tx(L, "needNet")
                : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? Lang.tx(L, "noPerm")
                : String.format(Lang.tx(L, "recogErr"), e));
        }
        @Override public void onResults(Bundle r) {
            ArrayList<String> m = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            addChunk(m != null && !m.isEmpty() ? m.get(0) : partial);
            if (wantListen) ui.postDelayed(QuickActivity.this::begin, 120);   // folytatja a felvételt
            else finishListening();
        }
        @Override public void onPartialResults(Bundle r) {
            ArrayList<String> m = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (m != null && !m.isEmpty() && !m.get(0).isEmpty()) {
                partial = m.get(0);
                input.setText((acc.toString() + " " + partial).trim());
            }
        }
        @Override public void onEvent(int t, Bundle p) {}
    };

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_MIC && res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startListening();
        else if (code == REQ_MIC) status.setText(Lang.tx(L, "typeOnly"));
    }

    void speak(String t, boolean german) {
        if (!ttsOk || t == null || t.isEmpty()) return;
        tts.setLanguage(german ? Lang.locale(TG) : Lang.locale(L));   // "german" = a tanult nyelv (a név maradt)
        tts.setSpeechRate(slow ? 0.6f : 0.9f);   // saját tempó: a telefon alapbeállítása túl gyors volt
        tts.setPitch(1.0f);
        tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "sg");
    }

    void copy(String t) {
        if (t == null || t.isEmpty()) return;
        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) { cm.setPrimaryClip(ClipData.newPlainText("Okoling", t)); Toast.makeText(this, Lang.tx(L, "copied"), Toast.LENGTH_SHORT).show(); }
    }

    // ---------- előzmények (csak feloldott telefonon látszik) ----------
    JSONArray history() {
        try { return new JSONArray(prefs.getString("hist", "[]")); } catch (Exception e) { return new JSONArray(); }
    }
    void addHistory(String src, String dst, boolean dir) {
        try {
            JSONArray h = history();
            if (h.length() > 0 && h.getJSONObject(h.length() - 1).optString("s").equalsIgnoreCase(src)) return;
            JSONObject o = new JSONObject(); o.put("s", src); o.put("t", dst); o.put("d", dir); o.put("l", L); o.put("g", TG); o.put("at", System.currentTimeMillis());
            h.put(o);
            while (h.length() > 200) h.remove(0);
            prefs.edit().putString("hist", h.toString()).apply();
            if (!isLocked()) drawHistory();
        } catch (Exception ignored) {}
    }
    void drawHistory() {
        histBox.removeAllViews();
        JSONArray all = history(), h = new JSONArray();
        for (int i = 0; i < all.length(); i++) { JSONObject o = all.optJSONObject(i); if (o != null && o.optString("l", "hu").equals(L)) h.put(o); }   // csak a mostani nyelv mondatai
        if (h.length() == 0) {
            TextView e = new TextView(this); e.setText(Lang.tx(L, "empty")); e.setTextColor(MUT); e.setTextSize(14);
            histBox.addView(e); return;
        }
        for (int i = h.length() - 1, n = 0; i >= 0 && n < 50; i--, n++) {
            JSONObject o = h.optJSONObject(i); if (o == null) continue;
            final String s = o.optString("s"), t = o.optString("t"); final boolean d = o.optBoolean("d", true);
            TextView v = new TextView(this);
            v.setText(s + "\n" + t);
            v.setTextColor(TXT); v.setTextSize(15); v.setPadding(dp(12), dp(10), dp(12), dp(10));
            v.setBackground(round(CARD, 12, 0));
            v.setOnClickListener(x -> { lastResult = t; result.setText(t); lastDir = d; });
            v.setOnLongClickListener(x -> { copy(d ? s + " = " + t : t + " = " + s); return true; });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8);
            histBox.addView(v, lp);
        }
        TextView tip = new TextView(this); tip.setText(String.format(Lang.tx(L, "histTip"), Lang.tx(L, "langName") + " = " + Lang.locale(TG).getDisplayLanguage(Lang.locale(L)))); tip.setTextColor(MUT); tip.setTextSize(13);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8);
        histBox.addView(tip, lp);
    }
}
