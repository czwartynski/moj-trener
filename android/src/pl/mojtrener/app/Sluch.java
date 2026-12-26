package pl.mojtrener.app;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;
import org.json.JSONObject;

/** Krótkie komendy głosowe w czasie ćwiczenia. Mowę rozpoznaje system telefonu; nic nie jest nagrywane. */
final class Sluch implements RecognitionListener {
    private final MainActivity act;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable znowu = this::sluchaj;
    private SpeechRecognizer r;
    private boolean on;
    private int bledy;

    Sluch(MainActivity a) { act = a; }

    // Wątek UI
    void start() {
        if (on) return;
        if (!SpeechRecognizer.isRecognitionAvailable(act)) { blad("Ten telefon nie ma rozpoznawania mowy. Zainstaluj aplikację Google."); return; }
        on = true;
        bledy = 0;
        sluchaj();
    }

    void stop() {
        on = false;
        h.removeCallbacks(znowu);
        if (r != null) { r.destroy(); r = null; }
    }

    private void sluchaj() {
        if (!on) return;
        if (r == null) { r = SpeechRecognizer.createSpeechRecognizer(act); r.setRecognitionListener(this); }
        r.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL")
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, bledy < 3)
            .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, act.getPackageName()));
    }

    private void ponow(long ms) { h.removeCallbacks(znowu); if (on) h.postDelayed(znowu, ms); }

    private void blad(String t) { act.js("window.onVoiceErr&&window.onVoiceErr(" + JSONObject.quote(t) + ")"); }

    private void oddaj(Bundle b) {
        ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (l != null && !l.isEmpty() && !l.get(0).isEmpty()) {
            bledy = 0;
            act.js("window.onHeard&&window.onHeard(" + JSONObject.quote(String.join(" | ", l)) + ")");
        }
    }

    @Override public void onPartialResults(Bundle b) { oddaj(b); }
    @Override public void onResults(Bundle b) { oddaj(b); ponow(150); }
    @Override public void onError(int e) {
        if (!on) return;
        if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) { stop(); blad("Brak zgody na mikrofon."); return; }
        if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) { ponow(150); return; }
        if (++bledy > 8) { stop(); blad("Telefon nie może teraz rozpoznawać mowy (kod " + e + ")."); return; }
        if (r != null) { r.destroy(); r = null; }
        ponow(700);
    }
    @Override public void onReadyForSpeech(Bundle b) { }
    @Override public void onBeginningOfSpeech() { }
    @Override public void onRmsChanged(float v) { }
    @Override public void onBufferReceived(byte[] b) { }
    @Override public void onEndOfSpeech() { }
    @Override public void onEvent(int t, Bundle b) { }
}
