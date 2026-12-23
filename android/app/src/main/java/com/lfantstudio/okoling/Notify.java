package com.lfantstudio.okoling;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.List;

/**
 * „Oko kérdése” – napi értesítés egy szóval és 3 válasszal, megnyitás nélkül is megválaszolható.
 *
 * Szabályok (István, 2026-12-14):
 *  - a szó: az utolsó 5 megtanultból vagy a következő (még nem tanult) szavakból; minden nap más
 *  - előnyben az, amire még nem válaszolt jól az értesítésben
 *  - abban az időpontban jön, amikor a tanuló addig az appot használni szokta (pl. 10:00 vagy 18:00)
 *  - naponta, amíg reagál; 10 egymás utáni válasz nélküli értesítés után hetente egyszer
 *  - reakció = válasz az értesítésben vagy az app megnyitása → újra naponta
 *  - ha aznap már használta az appot, aznap nem jön (nem számít kihagyásnak)
 * A szókészletet (pool) a weboldal adja át a hídon (OkoApp.notifyPool), a válaszokat visszaolvassa (OkoApp.notifyAnswers).
 */
public final class Notify extends BroadcastReceiver {
    static final String CH = "oko_q", P = "nt";
    static final int ID = 7001, WEEKLY_AFTER = 10, KEEP_OPENS = 20;
    static final String A_FIRE = "oko.FIRE", A_ANS = "oko.ANS", A_TEST = "oko.TEST";

    static SharedPreferences sp(Context c) { return c.getSharedPreferences(P, Context.MODE_PRIVATE); }

    // ---------- a weboldal felől ----------
    /** A weboldal szókészlete: [{w, m, o:[3 válasz], a:jó sorszám, k:'l'|'n', t:tanult nyelv}] */
    static void setPool(Context c, String json) {
        try { JSONArray a = new JSONArray(json); sp(c).edit().putString("pool", a.toString()).apply(); } catch (Exception e) { return; }
        schedule(c);
    }
    /** Az értesítésben adott válaszok (a weboldal beírja a tanulásba), utána törlődnek. */
    static String takeAnswers(Context c) {
        String s = sp(c).getString("ans", "[]");
        sp(c).edit().putString("ans", "[]").apply();
        return s;
    }
    /** Az app megnyitása: reakció (újra napi), és megjegyzi a használat időpontját. */
    static void opened(Context c) {
        SharedPreferences p = sp(c); long now = System.currentTimeMillis();
        SharedPreferences.Editor e = p.edit().putInt("miss", 0).putLong("open", now);
        if (now - p.getLong("openRec", 0) > 30 * 60000L) {        // fél órán belüli újranyitás nem új alkalom
            Calendar k = Calendar.getInstance();
            JSONArray h = arr(p.getString("hours", "[]")), o = new JSONArray();
            for (int i = Math.max(0, h.length() - KEEP_OPENS + 1); i < h.length(); i++) o.put(h.optInt(i));
            o.put(k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE));
            e.putString("hours", o.toString()).putLong("openRec", now);
        }
        e.apply();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(ID);                                // megnyitotta: a kérdés már nem kell
        schedule(c);
    }

    // ---------- időzítés ----------
    /** A szokásos használati idő (a nap percében): az az óra, amelyben a legtöbbször nyitotta meg, azon belül a középső perc. */
    static int usualMinute(Context c) {
        JSONArray h = arr(sp(c).getString("hours", "[]"));
        if (h.length() == 0) return 18 * 60;
        int[] cnt = new int[24]; int best = -1;
        for (int i = 0; i < h.length(); i++) cnt[h.optInt(i) / 60]++;
        for (int i = h.length() - 1; i >= 0; i--) { int hr = h.optInt(i) / 60; if (best < 0 || cnt[hr] > cnt[best]) best = hr; }   // döntetlennél a legutóbbi
        List<Integer> m = new ArrayList<>();
        for (int i = 0; i < h.length(); i++) if (h.optInt(i) / 60 == best) m.add(h.optInt(i));
        java.util.Collections.sort(m);
        int v = m.get(m.size() / 2);
        return v / 5 * 5;
    }
    static void schedule(Context c) {
        SharedPreferences p = sp(c);
        if (arr(p.getString("pool", "[]")).length() == 0) return;
        int um = usualMinute(c);
        Calendar k = Calendar.getInstance();
        k.set(Calendar.HOUR_OF_DAY, um / 60); k.set(Calendar.MINUTE, um % 60); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        long now = System.currentTimeMillis();
        if (k.getTimeInMillis() <= now + 60000) k.add(Calendar.DAY_OF_YEAR, 1);
        if (p.getInt("miss", 0) >= WEEKLY_AFTER) {                   // 10 napig nem reagált: hetente egyszer
            long last = p.getLong("shown", 0);
            while (k.getTimeInMillis() < last + 7 * 86400000L - 3600000L) k.add(Calendar.DAY_OF_YEAR, 1);
        }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Notify.class).setAction(A_FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), pi);   // nem percre pontos: a telefon pár percet csúsztathat
        p.edit().putLong("next", k.getTimeInMillis()).apply();
    }

    // ---------- teszt (Tesztpult) ----------
    /** Próba-értesítés: min perc múlva, vagy min < 0 esetén a szokásos időben (ma, ha még előttünk van, különben holnap).
     *  Külön ébresztő, a napi időzítést nem bántja; akkor is megjelenik, ha ma már használta az appot. Visszaadja az időpontot (ms), 0 ha nincs szókészlet. */
    static long testIn(Context c, int min) {
        if (arr(sp(c).getString("pool", "[]")).length() == 0) return 0;
        long at;
        if (min >= 0) at = System.currentTimeMillis() + min * 60000L;
        else {
            int um = usualMinute(c); Calendar k = Calendar.getInstance();
            k.set(Calendar.HOUR_OF_DAY, um / 60); k.set(Calendar.MINUTE, um % 60); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
            if (k.getTimeInMillis() <= System.currentTimeMillis() + 60000) k.add(Calendar.DAY_OF_YEAR, 1);
            at = k.getTimeInMillis();
        }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return 0;
        PendingIntent pi = PendingIntent.getBroadcast(c, 2, new Intent(c, Notify.class).setAction(A_TEST), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        sp(c).edit().putLong("test", at).apply();
        return at;
    }

    // ---------- a rendszer felől ----------
    @Override public void onReceive(Context c, Intent in) {
        String a = in.getAction();
        if (A_FIRE.equals(a)) fire(c);
        else if (A_ANS.equals(a)) answer(c, in);
        else if (A_TEST.equals(a)) { JSONObject it = pick(c); if (it != null) show(c, it); sp(c).edit().remove("test").apply(); }   // próba: nem számít kihagyásnak
        else schedule(c);                                             // újraindítás, frissítés után
    }

    static void fire(Context c) {
        SharedPreferences p = sp(c);
        Calendar now = Calendar.getInstance(), op = Calendar.getInstance();
        op.setTimeInMillis(p.getLong("open", 0));
        boolean usedToday = op.get(Calendar.YEAR) == now.get(Calendar.YEAR) && op.get(Calendar.DAY_OF_YEAR) == now.get(Calendar.DAY_OF_YEAR);
        JSONObject it = usedToday ? null : pick(c);
        if (it != null) {
            show(c, it);
            p.edit().putInt("miss", p.getInt("miss", 0) + 1).putLong("shown", System.currentTimeMillis()).putString("last", it.optString("w")).apply();
        }
        schedule(c);
    }

    /** Minden nap más szó: amire még nem válaszolt jól, és nem a tegnapi. */
    static JSONObject pick(Context c) {
        SharedPreferences p = sp(c);
        JSONArray pool = arr(p.getString("pool", "[]"));
        List<String> good = list(arr(p.getString("good", "[]")));
        String last = p.getString("last", "");
        List<JSONObject> fresh = new ArrayList<>(), other = new ArrayList<>();
        for (int i = 0; i < pool.length(); i++) {
            JSONObject o = pool.optJSONObject(i);
            if (o == null || o.optJSONArray("o") == null || o.optJSONArray("o").length() != 3 || o.optString("w").equals(last)) continue;
            (good.contains(o.optString("w")) ? other : fresh).add(o);
        }
        if (fresh.isEmpty()) { fresh = other; p.edit().putString("good", "[]").apply(); }    // mindegyikre jól felelt: kezdődik elölről
        if (fresh.isEmpty()) return null;
        return fresh.get((int) (Math.random() * fresh.size()));
    }

    static void channel(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        String L = Lang.get(c);
        NotificationChannel ch = new NotificationChannel(CH, Lang.tx(L, "nChan"), NotificationManager.IMPORTANCE_DEFAULT);
        nm.createNotificationChannel(ch);
    }
    static Notification.Builder builder(Context c, NotificationManager nm) {
        channel(c, nm);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_oko).setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.mipmap.ic_launcher))
         .setColor(0xFF4C9EFF).setVisibility(Notification.VISIBILITY_PUBLIC).setAutoCancel(true)
         .setContentIntent(PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return b;
    }

    static void show(Context c, JSONObject it) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        String L = Lang.get(c), w = it.optString("w");
        String q = String.format(Lang.tx(L, "n".equals(it.optString("k")) ? "nNew" : "nAsk"), w);
        JSONArray o = it.optJSONArray("o");
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.notif_q);
        rv.setTextViewText(R.id.nq, q);
        int[] ids = { R.id.na0, R.id.na1, R.id.na2 };
        for (int i = 0; i < 3; i++) {
            rv.setTextViewText(ids[i], o.optString(i));
            Intent ai = new Intent(c, Notify.class).setAction(A_ANS).putExtra("w", w).putExtra("m", it.optString("m")).putExtra("t", it.optString("t"))
                .putExtra("k", it.optString("k")).putExtra("pick", o.optString(i)).putExtra("ok", i == it.optInt("a"));
            rv.setOnClickPendingIntent(ids[i], PendingIntent.getBroadcast(c, 10 + i, ai, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        }
        rv.setTextViewText(R.id.nopen, Lang.tx(L, "nOpen"));
        rv.setOnClickPendingIntent(R.id.nopen, PendingIntent.getActivity(c, 3, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        Notification.Builder b = builder(c, nm).setContentTitle(Lang.tx(L, "nChan")).setContentText(q)
            .setStyle(new Notification.DecoratedCustomViewStyle()).setCustomBigContentView(rv);
        try { nm.notify(ID, b.build()); } catch (SecurityException e) { /* nincs értesítési engedély */ }
    }

    static void answer(Context c, Intent in) {
        SharedPreferences p = sp(c);
        boolean ok = in.getBooleanExtra("ok", false);
        String w = in.getStringExtra("w"), m = in.getStringExtra("m");
        try {
            JSONArray ans = arr(p.getString("ans", "[]"));
            ans.put(new JSONObject().put("w", w).put("t", in.getStringExtra("t")).put("k", in.getStringExtra("k")).put("ok", ok).put("at", System.currentTimeMillis()));
            JSONArray good = arr(p.getString("good", "[]"));
            if (ok && !list(good).contains(w)) good.put(w);
            p.edit().putString("ans", ans.toString()).putString("good", good.toString()).putInt("miss", 0).apply();
        } catch (Exception e) {}
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            String L = Lang.get(c);
            Notification.Builder b = builder(c, nm).setContentTitle(Lang.tx(L, ok ? "nRight" : "nWrong")).setContentText(w + " = " + m).setOnlyAlertOnce(true);
            if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(8000);   // 8 mp múlva eltűnik
            try { nm.notify(ID, b.build()); } catch (SecurityException e) {}
        }
        schedule(c);
    }

    static JSONArray arr(String s) { try { return new JSONArray(s); } catch (Exception e) { return new JSONArray(); } }
    static List<String> list(JSONArray a) { List<String> l = new ArrayList<>(); for (int i = 0; i < a.length(); i++) l.add(a.optString(i)); return l; }
}
