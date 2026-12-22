package com.lfantstudio.okoling;

import android.content.Context;
import android.content.SharedPreferences;

import com.google.mlkit.nl.translate.TranslateLanguage;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * A tanuló nyelve (amiről/amire a német fordul). Alapból a telefon nyelve; ha a weboldal Beállításaiban
 * másikat választ, a webes rész a hídon (OkoApp.setLang) elmenti ide, így a Gyors fordító is azt használja.
 * Új nyelv: CODES (a sorrend = a TX oszlopai) + ML Kit nyelv + beszédkód + a TX tábla egy oszlopa.
 */
final class Lang {
    static final String[] CODES = { "hu", "ro", "en", "de", "uk", "ar", "es", "it", "fr", "pl" };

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
    /** A tanult nyelv (alapból német; nem lehet azonos az anyanyelvvel). A weboldal a hídon (OkoApp.setTarget) menti. */
    static String target(Context c) {
        String t = c.getSharedPreferences("sg", Context.MODE_PRIVATE).getString("tgt", "de");
        if (!supported(t)) t = "de";
        if (t.equals(get(c))) t = "de".equals(t) ? "en" : "de";
        return t;
    }
    static void setTarget(Context c, String code) {
        if (!supported(code)) return;
        c.getSharedPreferences("sg", Context.MODE_PRIVATE).edit().putString("tgt", code).apply();
    }
    static boolean supported(String code) { for (String s : CODES) if (s.equals(code)) return true; return false; }

    /** ML Kit nyelvkód (a fordítóhoz). */
    static String mlkit(String code) {
        switch (code) {
            case "ro": return TranslateLanguage.ROMANIAN;
            case "en": return TranslateLanguage.ENGLISH;
            case "de": return TranslateLanguage.GERMAN;
            case "uk": return TranslateLanguage.UKRAINIAN;
            case "ar": return TranslateLanguage.ARABIC;
            case "es": return TranslateLanguage.SPANISH;
            case "it": return TranslateLanguage.ITALIAN;
            case "fr": return TranslateLanguage.FRENCH;
            case "pl": return TranslateLanguage.POLISH;
            default:   return TranslateLanguage.HUNGARIAN;
        }
    }
    /** Beszédfelismerés / felolvasás nyelve. */
    static String speech(String code) {
        switch (code) {
            case "ro": return "ro-RO";
            case "en": return "en-GB";
            case "de": return "de-DE";
            case "uk": return "uk-UA";
            case "ar": return "ar-SA";
            case "es": return "es-ES";
            case "it": return "it-IT";
            case "fr": return "fr-FR";
            case "pl": return "pl-PL";
            default:   return "hu-HU";
        }
    }
    static Locale locale(String code) {
        switch (code) {
            case "ro": return new Locale("ro", "RO");
            case "en": return new Locale("en", "GB");
            case "de": return Locale.GERMAN;
            case "uk": return new Locale("uk", "UA");
            case "ar": return new Locale("ar");
            case "es": return new Locale("es", "ES");
            case "it": return Locale.ITALIAN;
            case "fr": return Locale.FRENCH;
            case "pl": return new Locale("pl", "PL");
            default:   return new Locale("hu", "HU");
        }
    }
    /** A tanuló nyelvének angol neve (a Claude-nak szóló kérésekhez). */
    static String english(String code) {
        switch (code) {
            case "ro": return "Romanian"; case "en": return "English"; case "de": return "German"; case "uk": return "Ukrainian";
            case "ar": return "Arabic"; case "es": return "Spanish"; case "it": return "Italian"; case "fr": return "French"; case "pl": return "Polish";
            default: return "Hungarian";
        }
    }
    /** "Mondd ezen a nyelven…" – magán a tanult nyelven (a fordított irány súgója). */
    static String sayIn(String code) {
        switch (code) {
            case "de": return "Sag es auf Deutsch…"; case "en": return "Say it in English…"; case "hu": return "Mondd magyarul…";
            case "ro": return "Spune în română…"; case "uk": return "Скажи українською…"; case "ar": return "قلها بالعربية…";
            case "es": return "Dilo en español…"; case "it": return "Dillo in italiano…"; case "fr": return "Dis-le en français…"; case "pl": return "Powiedz to po polsku…";
            default: return "…";
        }
    }
    static String upper(String code) { return code.toUpperCase(Locale.ROOT); }

    // ---------- felület szövegei: kulcs -> { magyar, román, angol } ----------
    private static final Map<String, String[]> TX = new HashMap<>();
    private static void t(String k, String hu, String ro, String en) { TX.put(k, new String[]{ hu, ro, en, null, null, null, null, null, null, null }); }
    /** a további anyanyelvek oszlopai: de, uk, ar, es, it, fr (ami hiányzik, angolul marad) */
    private static void x(String k, String de, String uk, String ar, String es, String it, String fr) { String[] v = TX.get(k); if (v == null) return; v[3] = de; v[4] = uk; v[5] = ar; v[6] = es; v[7] = it; v[8] = fr; }
    /** lengyel oszlop */
    private static void y(String k, String pl) { String[] v = TX.get(k); if (v != null) v[9] = pl; }
    static {
        t("title", "Gyors fordító", "Traducător rapid", "Quick translator");
        t("say", "🎤  Mondd", "🎤  Spune", "🎤  Speak");
        t("listening", "⏹  Figyelek…", "⏹  Ascult…", "⏹  Listening…");
        t("go", "Fordít", "Tradu", "Translate");
        t("read", "🔊 Felolvas", "🔊 Citește", "🔊 Read aloud");
        t("copy", "📋 Másol", "📋 Copiază", "📋 Copy");
        t("hist", "Előzmények", "Istoric", "History");
        t("practice", "🧩 Gyakorlás az appban", "🧩 Exersează în aplicație", "🧩 Practise in the app");
        t("hint", "Mondd vagy írd magyarul…", "Spune sau scrie în română…", "Say or type in English…");
        t("speakNow", "Mondd magyarul…", "Spune în română…", "Speak in English…");
        t("prep", "Fordító előkészítése… (első indításkor letölti a nyelvi csomagot, kb. 30 MB)", "Se pregătește traducătorul… (la prima pornire descarcă pachetul de limbă, cca. 30 MB)", "Preparing the translator… (on first start it downloads the language pack, about 30 MB)");
        t("prepFail", "A fordító csomag nem töltődött le. Internet kell az első indításhoz.", "Pachetul de traducere nu s-a descărcat. E nevoie de internet la prima pornire.", "The translation pack did not download. The first start needs internet.");
        t("ready", "Kész. Mostantól internet nélkül is fordít.", "Gata. De acum traduce și fără internet.", "Done. From now on it translates without internet too.");
        t("working", "Fordítás…", "Traducere…", "Translating…");
        t("fail", "Nem sikerült. Első használatkor internet kell a nyelvi csomaghoz.", "Nu a reușit. La prima folosire e nevoie de internet pentru pachetul de limbă.", "That didn't work. The first use needs internet for the language pack.");
        t("micLocked", "A mikrofonhoz egyszer engedély kell: oldd fel a telefont, és nyisd meg az appot.", "Pentru microfon e nevoie o dată de permisiune: deblochează telefonul și deschide aplicația.", "The microphone needs permission once: unlock the phone and open the app.");
        t("noRecog", "A telefonon nincs beszédfelismerő. Írd be a szöveget.", "Telefonul nu are recunoaștere vocală. Scrie textul.", "This phone has no speech recognition. Type the text.");
        t("processing", "Feldolgozás…", "Procesare…", "Processing…");
        t("noMatch", "Nem értettem. Nyomd meg újra a 🎤 gombot.", "Nu am înțeles. Apasă din nou 🎤.", "I didn't catch that. Press 🎤 again.");
        t("needNet", "A beszédfelismeréshez most internet kell.", "Pentru recunoașterea vocală e nevoie acum de internet.", "Speech recognition needs internet right now.");
        t("noPerm", "Nincs mikrofon engedély.", "Nu există permisiune pentru microfon.", "No microphone permission.");
        t("recogErr", "A beszédfelismerés hibát jelzett (%d). Próbáld újra.", "Recunoașterea vocală a dat eroare (%d). Încearcă din nou.", "Speech recognition reported an error (%d). Try again.");
        t("typeOnly", "Mikrofon nélkül csak gépelni lehet.", "Fără microfon poți doar să scrii.", "Without a microphone you can only type.");
        t("copied", "Kimásolva", "Copiat", "Copied");
        t("empty", "Még nincs fordítás.", "Încă nicio traducere.", "No translations yet.");
        t("histTip", "Koppintás: előhozza (🔊 gombbal felolvasható) · Hosszan nyomva: másolás (%s)", "Atinge: îl readuce (se poate citi cu 🔊) · Apăsare lungă: copiere (%s)", "Tap: brings it back (read aloud with 🔊) · Long press: copy (%s)");
        t("langName", "magyar", "română", "English");
        t("offlineNote", "Offline fordítás (gyengébb) – a Claude most nem volt elérhető.", "Traducere offline (mai slabă) – Claude nu a fost disponibil acum.", "Offline translation (weaker) – Claude was not available just now.");

        x("title", "Schnellübersetzer", "Швидкий перекладач", "المترجم السريع", "Traductor rápido", "Traduttore veloce", "Traducteur rapide");
        x("say", "🎤  Sprich", "🎤  Скажи", "🎤  تكلّم", "🎤  Habla", "🎤  Parla", "🎤  Parle");
        x("listening", "⏹  Ich höre…", "⏹  Слухаю…", "⏹  أستمع…", "⏹  Escuchando…", "⏹  Ascolto…", "⏹  J'écoute…");
        x("go", "Übersetzen", "Перекласти", "ترجم", "Traducir", "Traduci", "Traduire");
        x("read", "🔊 Vorlesen", "🔊 Прочитати", "🔊 اقرأ", "🔊 Leer", "🔊 Leggi", "🔊 Lire");
        x("copy", "📋 Kopieren", "📋 Копіювати", "📋 نسخ", "📋 Copiar", "📋 Copia", "📋 Copier");
        x("hist", "Verlauf", "Історія", "السجل", "Historial", "Cronologia", "Historique");
        x("practice", "🧩 In der App üben", "🧩 Вправи в застосунку", "🧩 تمرّن في التطبيق", "🧩 Practicar en la app", "🧩 Esercitati nell'app", "🧩 S'entraîner dans l'appli");
        x("hint", "Sprich oder schreib auf Deutsch…", "Скажи або напиши українською…", "تكلّم أو اكتب بالعربية…", "Habla o escribe en español…", "Parla o scrivi in italiano…", "Parle ou écris en français…");
        x("speakNow", "Sprich auf Deutsch…", "Говори українською…", "تكلّم بالعربية…", "Habla en español…", "Parla in italiano…", "Parle en français…");
        x("prep", "Übersetzer wird vorbereitet… (beim ersten Start wird das Sprachpaket geladen, ca. 30 MB)", "Готую перекладач… (під час першого запуску завантажується мовний пакет, близько 30 МБ)", "جارٍ تجهيز المترجم… (في أول تشغيل تُنزَّل حزمة اللغة، نحو 30 ميغابايت)", "Preparando el traductor… (en el primer inicio descarga el paquete de idioma, unos 30 MB)", "Preparo il traduttore… (al primo avvio scarica il pacchetto lingua, circa 30 MB)", "Préparation du traducteur… (au premier lancement, il télécharge le pack de langue, environ 30 Mo)");
        x("prepFail", "Das Übersetzungspaket wurde nicht geladen. Beim ersten Start braucht es Internet.", "Пакет перекладу не завантажився. Для першого запуску потрібен інтернет.", "لم تُنزَّل حزمة الترجمة. يلزم الإنترنت في أول تشغيل.", "El paquete de traducción no se descargó. El primer inicio necesita internet.", "Il pacchetto di traduzione non è stato scaricato. Al primo avvio serve internet.", "Le pack de traduction ne s'est pas téléchargé. Le premier lancement a besoin d'internet.");
        x("ready", "Fertig. Ab jetzt übersetzt er auch ohne Internet.", "Готово. Тепер перекладає і без інтернету.", "جاهز. من الآن يترجم دون إنترنت أيضًا.", "Listo. Desde ahora traduce también sin internet.", "Pronto. Da ora traduce anche senza internet.", "Prêt. Désormais il traduit aussi sans internet.");
        x("working", "Übersetze…", "Перекладаю…", "جارٍ الترجمة…", "Traduciendo…", "Traduzione…", "Traduction…");
        x("fail", "Hat nicht geklappt. Beim ersten Mal braucht das Sprachpaket Internet.", "Не вдалося. Уперше для мовного пакета потрібен інтернет.", "لم ينجح. في أول استخدام تحتاج حزمة اللغة إلى الإنترنت.", "No funcionó. La primera vez el paquete de idioma necesita internet.", "Non ha funzionato. La prima volta il pacchetto lingua ha bisogno di internet.", "Ça n'a pas marché. La première fois, le pack de langue a besoin d'internet.");
        x("micLocked", "Das Mikrofon braucht einmal eine Erlaubnis: Telefon entsperren und die App öffnen.", "Мікрофону один раз потрібен дозвіл: розблокуй телефон і відкрий застосунок.", "يحتاج الميكروفون إلى إذن مرة واحدة: افتح قفل الهاتف وافتح التطبيق.", "El micrófono necesita permiso una vez: desbloquea el teléfono y abre la app.", "Il microfono ha bisogno del permesso una volta: sblocca il telefono e apri l'app.", "Le micro a besoin d'une autorisation une fois : déverrouille le téléphone et ouvre l'appli.");
        x("noRecog", "Das Telefon hat keine Spracherkennung. Tipp den Text ein.", "На телефоні немає розпізнавання мовлення. Введи текст.", "لا يوجد على الهاتف تعرّف على الكلام. اكتب النص.", "El teléfono no tiene reconocimiento de voz. Escribe el texto.", "Il telefono non ha il riconoscimento vocale. Scrivi il testo.", "Le téléphone n'a pas de reconnaissance vocale. Tape le texte.");
        x("processing", "Verarbeite…", "Обробка…", "جارٍ المعالجة…", "Procesando…", "Elaborazione…", "Traitement…");
        x("noMatch", "Nicht verstanden. Drück nochmal 🎤.", "Не зрозумів. Натисни 🎤 ще раз.", "لم أفهم. اضغط 🎤 مرة أخرى.", "No te entendí. Pulsa 🎤 otra vez.", "Non ho capito. Premi di nuovo 🎤.", "Je n'ai pas compris. Appuie encore sur 🎤.");
        x("needNet", "Die Spracherkennung braucht gerade Internet.", "Для розпізнавання мовлення зараз потрібен інтернет.", "التعرّف على الكلام يحتاج إلى الإنترنت الآن.", "El reconocimiento de voz necesita internet ahora.", "Il riconoscimento vocale ora ha bisogno di internet.", "La reconnaissance vocale a besoin d'internet maintenant.");
        x("noPerm", "Keine Mikrofon-Erlaubnis.", "Немає дозволу на мікрофон.", "لا يوجد إذن للميكروفون.", "No hay permiso de micrófono.", "Nessun permesso per il microfono.", "Pas d'autorisation pour le micro.");
        x("recogErr", "Die Spracherkennung meldete einen Fehler (%d). Versuch es nochmal.", "Розпізнавання мовлення повідомило про помилку (%d). Спробуй ще раз.", "أبلغ التعرّف على الكلام عن خطأ (%d). حاول مجددًا.", "El reconocimiento de voz dio un error (%d). Inténtalo de nuevo.", "Il riconoscimento vocale ha segnalato un errore (%d). Riprova.", "La reconnaissance vocale a signalé une erreur (%d). Réessaie.");
        x("typeOnly", "Ohne Mikrofon kannst du nur tippen.", "Без мікрофона можна лише друкувати.", "بدون ميكروفون يمكنك الكتابة فقط.", "Sin micrófono solo puedes escribir.", "Senza microfono puoi solo scrivere.", "Sans micro, tu peux seulement taper.");
        x("copied", "Kopiert", "Скопійовано", "تم النسخ", "Copiado", "Copiato", "Copié");
        x("empty", "Noch keine Übersetzung.", "Ще немає перекладів.", "لا توجد ترجمة بعد.", "Todavía no hay traducciones.", "Ancora nessuna traduzione.", "Pas encore de traduction.");
        x("histTip", "Tippen: holt es zurück (mit 🔊 vorlesbar) · Lange drücken: kopieren (%s)", "Дотик: повертає (можна прочитати 🔊) · Довге натискання: копіювати (%s)", "لمسة: يعيده (يمكن قراءته بـ 🔊) · ضغطة طويلة: نسخ (%s)", "Toca: lo recupera (se lee con 🔊) · Pulsación larga: copiar (%s)", "Tocca: lo riprende (leggibile con 🔊) · Pressione lunga: copia (%s)", "Toucher : le rappelle (lisible avec 🔊) · Appui long : copier (%s)");
        x("langName", "Deutsch", "українська", "العربية", "español", "italiano", "français");
        x("offlineNote", "Offline-Übersetzung (schwächer) – Claude war gerade nicht erreichbar.", "Офлайн-переклад (слабший) – Claude зараз був недоступний.", "ترجمة دون اتصال (أضعف) – لم يكن Claude متاحًا الآن.", "Traducción sin conexión (más débil): Claude no estaba disponible ahora.", "Traduzione offline (più debole) – Claude ora non era disponibile.", "Traduction hors ligne (plus faible) – Claude n'était pas disponible à l'instant.");
        y("title", "Szybki tłumacz");
        y("say", "🎤  Mów");
        y("listening", "⏹  Słucham…");
        y("go", "Przetłumacz");
        y("read", "🔊 Czytaj");
        y("copy", "📋 Kopiuj");
        y("hist", "Historia");
        y("practice", "🧩 Ćwicz w aplikacji");
        y("hint", "Powiedz lub napisz po polsku…");
        y("speakNow", "Mów po polsku…");
        y("prep", "Przygotowuję tłumacza… (przy pierwszym uruchomieniu pobiera pakiet językowy, ok. 30 MB)");
        y("prepFail", "Pakiet tłumaczenia się nie pobrał. Przy pierwszym uruchomieniu potrzebny jest internet.");
        y("ready", "Gotowe. Od teraz tłumaczy też bez internetu.");
        y("working", "Tłumaczę…");
        y("fail", "Nie udało się. Za pierwszym razem pakiet językowy potrzebuje internetu.");
        y("micLocked", "Mikrofon raz potrzebuje zgody: odblokuj telefon i otwórz aplikację.");
        y("noRecog", "Telefon nie ma rozpoznawania mowy. Wpisz tekst.");
        y("processing", "Przetwarzam…");
        y("noMatch", "Nie zrozumiałem. Naciśnij jeszcze raz 🎤.");
        y("needNet", "Rozpoznawanie mowy potrzebuje teraz internetu.");
        y("noPerm", "Brak zgody na mikrofon.");
        y("recogErr", "Rozpoznawanie mowy zgłosiło błąd (%d). Spróbuj ponownie.");
        y("typeOnly", "Bez mikrofonu możesz tylko pisać.");
        y("copied", "Skopiowano");
        y("empty", "Jeszcze nie ma tłumaczeń.");
        y("histTip", "Dotknij: przywraca (można przeczytać 🔊) · Długie naciśnięcie: kopiuj (%s)");
        y("langName", "polski");
        y("offlineNote", "Tłumaczenie offline (słabsze) – Claude nie był teraz dostępny.");
        t("netFail", "Most nem sikerült. Van internet? Próbáld újra.", "Acum nu a reușit. Ai internet? Încearcă din nou.", "That didn't work just now. Are you online? Try again.");
        x("netFail", "Hat gerade nicht geklappt. Bist du online? Versuch es noch mal.", "Зараз не вдалося. Є інтернет? Спробуй ще раз.", "لم ينجح الآن. هل أنت متصل بالإنترنت؟ حاول مرة أخرى.", "Ahora no ha funcionado. ¿Tienes internet? Inténtalo de nuevo.", "Ora non ha funzionato. Sei online? Riprova.", "Ça n'a pas marché. Tu es connecté ? Réessaie.");
        y("netFail", "Teraz się nie udało. Masz internet? Spróbuj ponownie.");
        t("capOut", "Mára elfogyott a napi fordítás. Holnap újra mehet – a keretet az app Fordító lapján látod.", "Traducerile de azi s-au terminat. Mâine poți din nou – limita o vezi în aplicație, la Traducător.", "Today's translations are used up. Tomorrow you can go again – you can see the limit in the app's Translator.");
        x("capOut", "Die Übersetzungen für heute sind aufgebraucht. Morgen geht es wieder – das Limit siehst du in der App beim Übersetzer.", "Переклади на сьогодні вичерпано. Завтра знову можна – ліміт видно в застосунку, у Перекладачі.", "انتهت ترجمات اليوم. غدًا يمكنك من جديد – ترى الحد في التطبيق، في المترجم.", "Las traducciones de hoy se han agotado. Mañana podrás de nuevo: el límite lo ves en la app, en el Traductor.", "Le traduzioni di oggi sono finite. Domani si riparte: il limite lo vedi nell'app, nel Traduttore.", "Les traductions du jour sont épuisées. Demain ça repart – la limite est visible dans l'appli, dans le Traducteur.");
        y("capOut", "Dzisiejsze tłumaczenia się skończyły. Jutro znowu można – limit widać w aplikacji, w Tłumaczu.");

        // Oko kérdése (értesítés)
        t("nChan", "Oko kérdése", "Întrebarea lui Oko", "Oko's question");
        x("nChan", "Okos Frage", "Питання Око", "سؤال أوكو", "La pregunta de Oko", "La domanda di Oko", "La question d'Oko");
        y("nChan", "Pytanie Oko");
        t("nAsk", "Mit jelent: %s?", "Ce înseamnă: %s?", "What does %s mean?");
        x("nAsk", "Was heißt %s?", "Що означає %s?", "ما معنى %s؟", "¿Qué significa %s?", "Che cosa significa %s?", "Que veut dire %s ?");
        y("nAsk", "Co znaczy %s?");
        t("nNew", "Új szó! Mit jelenthet: %s?", "Cuvânt nou! Ce poate însemna: %s?", "New word! What might %s mean?");
        x("nNew", "Neues Wort! Was könnte %s heißen?", "Нове слово! Що може означати %s?", "كلمة جديدة! ماذا قد تعني %s؟", "¡Palabra nueva! ¿Qué puede significar %s?", "Parola nuova! Che cosa può significare %s?", "Nouveau mot ! Que peut vouloir dire %s ?");
        y("nNew", "Nowe słowo! Co może znaczyć %s?");
        t("nOpen", "Okoling megnyitása", "Deschide Okoling", "Open Okoling");
        x("nOpen", "Okoling öffnen", "Відкрити Okoling", "افتح Okoling", "Abrir Okoling", "Apri Okoling", "Ouvrir Okoling");
        y("nOpen", "Otwórz Okoling");
        t("nRight", "✓ Helyes!", "✓ Corect!", "✓ Correct!");
        x("nRight", "✓ Richtig!", "✓ Правильно!", "✓ صحيح!", "✓ ¡Correcto!", "✓ Giusto!", "✓ Exact !");
        y("nRight", "✓ Dobrze!");
        t("nWrong", "✗ Nem ez", "✗ Nu e asta", "✗ Not quite");
        x("nWrong", "✗ Nicht ganz", "✗ Не зовсім", "✗ ليس تمامًا", "✗ No exactamente", "✗ Non proprio", "✗ Pas tout à fait");
        y("nWrong", "✗ Nie całkiem");
    }
    static String tx(String code, String key) {
        String[] v = TX.get(key); if (v == null) return key;
        int i = 0; for (int j = 0; j < CODES.length; j++) if (CODES[j].equals(code)) i = j;
        return v[i] != null ? v[i] : v[2];
    }
}
