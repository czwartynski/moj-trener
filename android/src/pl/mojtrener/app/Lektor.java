package pl.mojtrener.app;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** Polski lektor na natywnym TextToSpeech. */
final class Lektor {
    private static final String MESKIE = ".*(bmg|jmk|smtm|[-_#]male|marek|adam).*", ZENSKIE = ".*(oda|afb|zfg|smtf|female|zofia|ewa).*";
    private final MainActivity act;
    private final TextToSpeech tts;
    private int state; // 0 startuje, 1 gotowy, -1 niedostępny
    private Runnable pending;
    private int seq;
    private String currentId;

    Lektor(MainActivity a) {
        act = a;
        tts = new TextToSpeech(a, s -> a.runOnUiThread(() -> init(s)));
    }

    private synchronized void init(int s) {
        state = -1;
        if (s == TextToSpeech.SUCCESS) {
            int r = tts.setLanguage(new Locale("pl", "PL"));
            if (r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED) state = 1;
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { ended(id); }
                @Override public void onError(String id) { ended(id); }
                @Override public void onError(String id, int code) { ended(id); }
            });
        }
        Runnable p = pending;
        pending = null;
        if (p != null) p.run();
        act.js("window.onVoicesReady&&window.onVoicesReady()");
    }

    /** Wypowiedź przerwana przez stop() lub następną nie zgłasza końca. */
    private synchronized void ended(String id) {
        if (!id.equals(currentId)) return;
        currentId = null;
        act.js("window.onSpeakEnd&&window.onSpeakEnd()");
    }

    private List<Voice> polish() {
        List<Voice> out = new ArrayList<>();
        try {
            Set<Voice> all = state == 1 ? tts.getVoices() : null;
            if (all != null) for (Voice v : all)
                if (v != null && v.getLocale().getLanguage().matches("pl|pol")
                    && !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) out.add(v);
        } catch (RuntimeException ignored) { } // część silników rzuca wyjątkiem zamiast zwrócić pustą listę
        // Najpierw głosy działające bez internetu, potem lepsza jakość; nazwa daje stałą kolejność.
        out.sort((a, b) -> {
            if (a.isNetworkConnectionRequired() != b.isNetworkConnectionRequired())
                return a.isNetworkConnectionRequired() ? 1 : -1;
            int q = Integer.compare(b.getQuality(), a.getQuality());
            return q != 0 ? q : a.getName().compareTo(b.getName());
        });
        return out;
    }

    synchronized String voices() {
        JSONArray a = new JSONArray();
        try {
            int i = 0;
            for (Voice v : polish()) a.put(new JSONObject().put("index", i++).put("name", v.getName())
                .put("online", v.isNetworkConnectionRequired()).put("quality", v.getQuality()));
        } catch (org.json.JSONException ignored) { }
        return a.toString();
    }

    synchronized void speak(String text, int voice, float rate, float pitch) {
        if (state == 0) { pending = () -> speak(text, voice, rate, pitch); return; }
        String id = currentId = "w" + (++seq);
        if (state < 0 || text == null || text.trim().isEmpty()) { ended(id); return; }
        List<Voice> vs = polish();
        // 1 = Ola, pozostali to mężczyźni. Gdy telefon nie ma męskiego głosu, obniżamy ton.
        boolean meski = voice != 1;
        List<Voice> plec = new ArrayList<>();
        for (Voice v : vs) if (v.getName().toLowerCase(Locale.ROOT).matches(meski ? MESKIE : ZENSKIE)) plec.add(v);
        if (!plec.isEmpty()) tts.setVoice(plec.get(Math.floorMod(voice / 2, plec.size())));
        else if (!vs.isEmpty()) tts.setVoice(vs.get(0));
        float ton = meski && plec.isEmpty() ? pitch * .6f : pitch;
        tts.setSpeechRate(clamp(rate));
        tts.setPitch(clamp(ton));
        String t = text.length() > 3900 ? text.substring(0, 3900) : text;
        if (tts.speak(t, TextToSpeech.QUEUE_FLUSH, new Bundle(), id) != TextToSpeech.SUCCESS) ended(id);
    }

    private static float clamp(float f) { return f > 0 ? Math.max(.3f, Math.min(3f, f)) : 1f; }

    synchronized void stop() {
        pending = null;
        currentId = null;
        tts.stop();
    }

    synchronized void close() { stop(); tts.shutdown(); }
}
