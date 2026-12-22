package com.lfantstudio.okoling;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.text.InputType;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Calendar;

/**
 * Claude API hívás a telefonról. A kulcs csak itt, a telefon saját tárában van (SharedPreferences "sg" / "apiKey"),
 * a weboldal és a GitHub-tár sosem látja: a weboldal a hídon csak szöveget kér és kap.
 * Napi korlát (MAX_PER_DAY), hogy egy hiba se tudja elszaladtatni a keretet.
 */
final class Claude {
    static final String MODEL = "claude-haiku-5-5";
    static final int MAX_PER_DAY = 400;
    // Haiku 5.5 ár (100 000 token alatti kérésekre): 0,10 $ / millió bemenet, 0,50 $ / millió kimenet
    static final double PRICE_IN = 0.10 / 1e6, PRICE_OUT = 0.50 / 1e6;

    interface Done { void ok(String text); void fail(String code); }

    static SharedPreferences p(Context c) { return c.getSharedPreferences("sg", Context.MODE_PRIVATE); }
    static boolean hasKey(Context c) { String k = p(c).getString("apiKey", ""); return k != null && k.startsWith("sk-"); }
    static String masked(Context c) { String k = p(c).getString("apiKey", ""); return k.length() > 10 ? k.substring(0, 7) + "…" + k.substring(k.length() - 4) : ""; }

    static String today() { Calendar d = Calendar.getInstance(); return d.get(Calendar.YEAR) + "-" + d.get(Calendar.DAY_OF_YEAR); }
    /** Számláló: igaz, ha még belefér a napi keretbe (és növeli). */
    private static synchronized boolean take(Context c) {
        SharedPreferences s = p(c); String t = today();
        int n = t.equals(s.getString("apiDay", "")) ? s.getInt("apiN", 0) : 0;
        if (n >= MAX_PER_DAY) return false;
        s.edit().putString("apiDay", t).putInt("apiN", n + 1).apply();
        return true;
    }
    /** Költség könyvelése a válasz „usage” mezőjéből: mai, összes, és az induló egyenleg óta. */
    private static synchronized void book(Context c, int in, int out) {
        double cost = in * PRICE_IN + out * PRICE_OUT;
        SharedPreferences s = p(c); String t = today();
        float day = t.equals(s.getString("cDayKey", "")) ? s.getFloat("cDay", 0f) : 0f;
        s.edit().putString("cDayKey", t).putFloat("cDay", (float) (day + cost))
            .putFloat("cTotal", (float) (s.getFloat("cTotal", 0f) + cost))
            .putFloat("cSince", (float) (s.getFloat("cSince", 0f) + cost)).apply();
    }
    /** Fordító napi kerete (2026-12-22): a weboldal adja meg a keretet és a saját fogyását; a Gyors fordító ugyanebből fogy. Saját kulccsal nincs keret. */
    static int qtUsed(Context c) { SharedPreferences s = p(c); return today().equals(s.getString("qtDay", "")) ? s.getInt("qtN", 0) : 0; }
    static int trLeft(Context c) {
        if (hasKey(c)) return 999;
        SharedPreferences s = p(c); int web = today().equals(s.getString("trWebDay", "")) ? s.getInt("trWebN", 0) : 0;
        return Math.max(0, s.getInt("trCap", 5) - web - qtUsed(c));
    }
    static void qtUse(Context c) { p(c).edit().putString("qtDay", today()).putInt("qtN", qtUsed(c) + 1).apply(); }
    static double costToday(Context c) { SharedPreferences s = p(c); return today().equals(s.getString("cDayKey", "")) ? s.getFloat("cDay", 0f) : 0; }
    static double costTotal(Context c) { return p(c).getFloat("cTotal", 0f); }
    /** Becsült egyenleg: a megadott induló összeg mínusz az azóta elköltött. */
    static double balance(Context c) { SharedPreferences s = p(c); return s.getFloat("bal", 5f) - s.getFloat("cSince", 0f); }
    static double balanceStart(Context c) { return p(c).getFloat("bal", 5f); }
    static void setBalance(Context c, double v) { p(c).edit().putFloat("bal", (float) v).putFloat("cSince", 0f).apply(); }

    static int usedToday(Context c) { SharedPreferences s = p(c); return today().equals(s.getString("apiDay", "")) ? s.getInt("apiN", 0) : 0; }

    /** Az Okoling szerverén át (kulcs nélkül, mindenkinek). A készülék-azonosítót a weboldal adja át (setDev). */
    static final String API = "https://okoling-api.elefantistvan.workers.dev";
    static void setDev(Context c, String d) { if (d != null && d.matches("[A-Za-z0-9_-]{8,64}")) p(c).edit().putString("dev", d).apply(); }
    static void askServer(Context ctx, String prompt, int maxTokens, Done done) {
        final Context c = ctx.getApplicationContext();
        final String dev = p(c).getString("dev", "");
        if (dev.isEmpty()) { done.fail("nodev"); return; }
        new Thread(() -> {
            HttpURLConnection h = null;
            try {
                JSONObject body = new JSONObject();
                body.put("d", dev); body.put("p", prompt); body.put("m", maxTokens); body.put("prem", false);   // a prémiumot a szerver maga ellenőrzi
                h = (HttpURLConnection) new URL(API + "/ai").openConnection();
                h.setRequestMethod("POST");
                h.setConnectTimeout(15000); h.setReadTimeout(45000);
                h.setDoOutput(true);
                h.setRequestProperty("content-type", "application/json");
                try (OutputStream o = h.getOutputStream()) { o.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
                int code = h.getResponseCode();
                String resp = read(code >= 400 ? h.getErrorStream() : h.getInputStream());
                JSONObject j = new JSONObject(resp);
                String t = j.optString("text", "").trim();
                if (j.optBoolean("ok") && !t.isEmpty()) done.ok(t); else done.fail(j.optString("code", "http" + code));
            } catch (Exception e) { done.fail("net"); }
            finally { if (h != null) h.disconnect(); }
        }).start();
    }

    /** Háttérszálon kérdez; a válasz a hívó szálán NEM garantált – a hívó tegye UI-szálra, ha kell. */
    static void ask(Context ctx, String prompt, int maxTokens, Done done) {
        final Context c = ctx.getApplicationContext();
        if (!hasKey(c)) { done.fail("nokey"); return; }
        if (!take(c)) { done.fail("limit"); return; }
        new Thread(() -> {
            HttpURLConnection h = null;
            try {
                JSONObject body = new JSONObject();
                body.put("model", MODEL);
                body.put("max_tokens", maxTokens);
                // Haiku 5.5: a „gondolkodás” alapból be van kapcsolva, és a max_tokens-be számít – így a válasz a gondolkodás után,
                // szöveg nélkül maradhatott („…”). Itt nincs rá szükség: kikapcsoljuk (gyorsabb és olcsóbb is).
                body.put("thinking", new JSONObject().put("type", "disabled"));
                JSONArray msgs = new JSONArray();
                msgs.put(new JSONObject().put("role", "user").put("content", prompt));
                body.put("messages", msgs);
                h = (HttpURLConnection) new URL("https://api.anthropic.com/v1/messages").openConnection();
                h.setRequestMethod("POST");
                h.setConnectTimeout(15000); h.setReadTimeout(45000);
                h.setDoOutput(true);
                h.setRequestProperty("content-type", "application/json");
                h.setRequestProperty("x-api-key", p(c).getString("apiKey", ""));
                h.setRequestProperty("anthropic-version", "2023-06-01");
                try (OutputStream o = h.getOutputStream()) { o.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
                int code = h.getResponseCode();
                String resp = read(code >= 400 ? h.getErrorStream() : h.getInputStream());
                if (code == 401 || code == 403) { done.fail("auth"); return; }
                if (code == 429) { done.fail("rate_limited"); return; }
                if (code >= 400) { done.fail(resp.contains("credit") ? "credit" : "http" + code); return; }
                JSONObject jr = new JSONObject(resp);
                JSONObject u = jr.optJSONObject("usage");
                if (u != null) book(c, u.optInt("input_tokens", 0), u.optInt("output_tokens", 0));
                JSONArray content = jr.getJSONArray("content");
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < content.length(); i++) {
                    JSONObject b = content.getJSONObject(i);
                    if ("text".equals(b.optString("type"))) sb.append(b.optString("text"));
                }
                String out = sb.toString().trim();
                if ("max_tokens".equals(jr.optString("stop_reason"))) out += " …";   // jelezze, ha a válasz a hosszkorlát miatt félbemaradt
                done.ok(out);
            } catch (java.net.UnknownHostException | java.net.SocketTimeoutException e) {
                done.fail("offline");
            } catch (Exception e) {
                done.fail("error");
            } finally { if (h != null) h.disconnect(); }
        }).start();
    }

    private static String read(InputStream in) throws Exception {
        if (in == null) return "";
        ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[8192]; int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        return b.toString("UTF-8");
    }

    /** A kulcs beírása saját (nem webes) ablakban – a kulcs így a weboldalhoz sem jut el. */
    static void keyDialog(Activity a, Runnable after) {
        String L = Lang.get(a);
        boolean ro = "ro".equals(L), en = "en".equals(L);
        LinearLayout box = new LinearLayout(a); box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (18 * a.getResources().getDisplayMetrics().density); box.setPadding(pad, pad / 2, pad, 0);
        TextView info = new TextView(a);
        info.setText(ro ? "Lipește aici cheia API Claude (sk-ant-…). Rămâne doar pe acest telefon."
                   : en ? "Paste your Claude API key here (sk-ant-…). It stays only on this phone."
                        : "Illeszd be ide a Claude API kulcsot (sk-ant-…). Csak ezen a telefonon tárolódik.");
        EditText in = new EditText(a);
        in.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        in.setHint(hasKey(a) ? masked(a) : "sk-ant-…");
        box.addView(info); box.addView(in);
        new AlertDialog.Builder(a)
            .setTitle(ro ? "Cheie Claude" : en ? "Claude key" : "Claude kulcs")
            .setView(box)
            .setPositiveButton(ro ? "Salvează" : en ? "Save" : "Mentés", (d, w) -> {
                String k = in.getText().toString().trim();
                if (k.startsWith("sk-")) p(a).edit().putString("apiKey", k).apply();
                if (after != null) after.run();
            })
            .setNeutralButton(ro ? "Șterge" : en ? "Delete" : "Törlés", (d, w) -> { p(a).edit().remove("apiKey").apply(); if (after != null) after.run(); })
            .setNegativeButton(ro ? "Anulează" : en ? "Cancel" : "Mégse", null)
            .show();
    }
}
