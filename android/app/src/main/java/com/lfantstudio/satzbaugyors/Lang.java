package com.lfantstudio.satzbaugyors;

import android.content.Context;
import android.content.SharedPreferences;

import com.google.mlkit.nl.translate.TranslateLanguage;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * A tanuló nyelve (amiről/amire a német fordul). Alapból a telefon nyelve; ha a weboldal Beállításaiban
 * másikat választ, a webes rész a hídon (OkoApp.setLang) elmenti ide, így a Gyors fordító is azt használja.
 * Új nyelv: CODES + ML Kit nyelv + beszédkód + a TX tábla egy oszlopa.
 */
final class Lang {
    static final String[] CODES = { "hu", "ro" };

    static String get(Context c) {
        String saved = c.getSharedPreferences("sg", Context.MODE_PRIVATE).getString("lang", null);
        if (saved != null && supported(saved)) return saved;
        String phone = Locale.getDefault().getLanguage();
        return supported(phone) ? phone : "hu";
    }
    static void set(Context c, String code) {
        if (!supported(code)) return;
        SharedPreferences p = c.getSharedPreferences("sg", Context.MODE_PRIVATE);
        p.edit().putString("lang", code).apply();
    }
    static boolean supported(String code) { for (String s : CODES) if (s.equals(code)) return true; return false; }

    /** ML Kit nyelvkód (a fordítóhoz). */
    static String mlkit(String code) {
        switch (code) {
            case "ro": return TranslateLanguage.ROMANIAN;
            case "de": return TranslateLanguage.GERMAN;
            default:   return TranslateLanguage.HUNGARIAN;
        }
    }
    /** Beszédfelismerés / felolvasás nyelve. */
    static String speech(String code) {
        switch (code) {
            case "ro": return "ro-RO";
            case "de": return "de-DE";
            default:   return "hu-HU";
        }
    }
    static Locale locale(String code) {
        switch (code) {
            case "ro": return new Locale("ro", "RO");
            case "de": return Locale.GERMAN;
            default:   return new Locale("hu", "HU");
        }
    }
    static String upper(String code) { return code.toUpperCase(Locale.ROOT); }

    // ---------- felület szövegei: kulcs -> { magyar, román } ----------
    private static final Map<String, String[]> TX = new HashMap<>();
    private static void t(String k, String hu, String ro) { TX.put(k, new String[]{ hu, ro }); }
    static {
        t("title", "Gyors fordító", "Traducător rapid");
        t("say", "🎤  Mondd", "🎤  Spune");
        t("listening", "⏹  Figyelek…", "⏹  Ascult…");
        t("go", "Fordít", "Tradu");
        t("read", "🔊 Felolvas", "🔊 Citește");
        t("copy", "📋 Másol", "📋 Copiază");
        t("hist", "Előzmények", "Istoric");
        t("practice", "🧩 Gyakorlás az appban", "🧩 Exersează în aplicație");
        t("hint", "Mondd vagy írd magyarul…", "Spune sau scrie în română…");
        t("speakNow", "Mondd magyarul…", "Spune în română…");
        t("prep", "Fordító előkészítése… (első indításkor letölti a nyelvi csomagot, kb. 30 MB)", "Se pregătește traducătorul… (la prima pornire descarcă pachetul de limbă, cca. 30 MB)");
        t("prepFail", "A fordító csomag nem töltődött le. Internet kell az első indításhoz.", "Pachetul de traducere nu s-a descărcat. E nevoie de internet la prima pornire.");
        t("ready", "Kész. Mostantól internet nélkül is fordít.", "Gata. De acum traduce și fără internet.");
        t("working", "Fordítás…", "Traducere…");
        t("fail", "Nem sikerült. Első használatkor internet kell a nyelvi csomaghoz.", "Nu a reușit. La prima folosire e nevoie de internet pentru pachetul de limbă.");
        t("micLocked", "A mikrofonhoz egyszer engedély kell: oldd fel a telefont, és nyisd meg az appot.", "Pentru microfon e nevoie o dată de permisiune: deblochează telefonul și deschide aplicația.");
        t("noRecog", "A telefonon nincs beszédfelismerő. Írd be a szöveget.", "Telefonul nu are recunoaștere vocală. Scrie textul.");
        t("processing", "Feldolgozás…", "Procesare…");
        t("noMatch", "Nem értettem. Nyomd meg újra a 🎤 gombot.", "Nu am înțeles. Apasă din nou 🎤.");
        t("needNet", "A beszédfelismeréshez most internet kell.", "Pentru recunoașterea vocală e nevoie acum de internet.");
        t("noPerm", "Nincs mikrofon engedély.", "Nu există permisiune pentru microfon.");
        t("recogErr", "A beszédfelismerés hibát jelzett (%d). Próbáld újra.", "Recunoașterea vocală a dat eroare (%d). Încearcă din nou.");
        t("typeOnly", "Mikrofon nélkül csak gépelni lehet.", "Fără microfon poți doar să scrii.");
        t("copied", "Kimásolva", "Copiat");
        t("empty", "Még nincs fordítás.", "Încă nicio traducere.");
        t("histTip", "Koppintás: előhozza (🔊 gombbal felolvasható) · Hosszan nyomva: másolás (%s = német)", "Atinge: îl readuce (se poate citi cu 🔊) · Apăsare lungă: copiere (%s = germană)");
        t("langName", "magyar", "română");
        t("offlineNote", "Offline fordítás (gyengébb) – a Claude most nem volt elérhető.", "Traducere offline (mai slabă) – Claude nu a fost disponibil acum.");
    }
    static String tx(String code, String key) {
        String[] v = TX.get(key); if (v == null) return key;
        return "ro".equals(code) ? v[1] : v[0];
    }
}
