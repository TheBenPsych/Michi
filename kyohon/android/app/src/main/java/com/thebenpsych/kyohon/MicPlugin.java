package com.thebenpsych.kyohon;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import java.util.ArrayList;

/**
 * Listens once with the phone's own speech recognizer, and tells the page how loud the voice is while it listens.
 *
 * Rule: every method answers its call, whatever happens. The page waits for that answer, so a call that is never
 * answered would leave the screen on "Listening" for good.
 *
 * listen() resolves with { matches: [best guess first], why?: "quiet" | "network" | "language" | "blocked" | "failed" | "left", code? }.
 * "mic" events: { state: "ready" | "level" | "end", db? }.
 */
@CapacitorPlugin(name = "Mic", permissions = @Permission(alias = "mic", strings = { Manifest.permission.RECORD_AUDIO }))
public class MicPlugin extends Plugin {
    private static final int LONGEST = 12000;
    // Named in newer Android versions than the oldest one Shirube runs on.
    private static final int LANGUAGE_NOT_SUPPORTED = 12, LANGUAGE_UNAVAILABLE = 13;

    private final Handler main = new Handler(Looper.getMainLooper());
    private SpeechRecognizer rec;
    private PluginCall call;
    private String partial = "";
    private int session;
    private boolean retried;
    private long startedAt;

    @PluginMethod
    public void available(PluginCall c) {
        JSObject r = new JSObject();
        r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
        c.resolve(r);
    }

    @PluginMethod
    public void listen(PluginCall c) {
        main.post(() -> {
            finish(new ArrayList<>(), "left", 0); // an earlier listen still open gives way to this one
            call = c;
            retried = false;
            if (getPermissionState("mic") != PermissionState.GRANTED) { finish(new ArrayList<>(), "blocked", 0); return; }
            open();
        });
    }

    /** Stop now and answer with what was heard so far. */
    @PluginMethod
    public void stop(PluginCall c) {
        main.post(() -> {
            if (rec != null && call != null) {
                try { rec.stopListening(); } catch (Exception e) { finish(heard(null), "failed", 0); }
                int mine = session;
                main.postDelayed(() -> { if (mine == session) finish(heard(null), "quiet", 0); }, 2500);
            }
            c.resolve();
        });
    }

    /** Stop now and throw away what was heard: the learner has left the page. */
    @PluginMethod
    public void cancel(PluginCall c) {
        main.post(() -> { finish(new ArrayList<>(), "left", 0); c.resolve(); });
    }

    private void open() {
        close();
        partial = "";
        int mine = ++session;
        startedAt = SystemClock.elapsedRealtime();
        try {
            rec = SpeechRecognizer.createSpeechRecognizer(getActivity());
            rec.setRecognitionListener(new Ears(mine));
            rec.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("lang", "ja-JP"))
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName())
                // Short words sometimes only come through as a partial result, so those are kept as a spare.
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true));
        } catch (Exception e) {
            finish(new ArrayList<>(), "failed", 0);
            return;
        }
        main.postDelayed(() -> { if (mine == session && rec != null) try { rec.stopListening(); } catch (Exception e) { /* the next line ends it */ } }, LONGEST);
        main.postDelayed(() -> { if (mine == session) finish(heard(null), "quiet", 0); }, LONGEST + 2500);
    }

    private void close() {
        session++; // anything the old recognizer still says is ignored
        if (rec == null) return;
        try { rec.cancel(); rec.destroy(); } catch (Exception e) { /* it was already gone */ }
        rec = null;
    }

    /** The guesses, or the last partial result when there are none. */
    private ArrayList<String> heard(Bundle b) {
        ArrayList<String> out = new ArrayList<>(), all = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (all != null) for (String s : all) if (s != null && !s.trim().isEmpty()) out.add(s);
        if (out.isEmpty() && !partial.isEmpty()) out.add(partial);
        return out;
    }

    private void finish(ArrayList<String> matches, String why, int code) {
        close();
        PluginCall c = call;
        call = null;
        if (c == null) return;
        JSObject r = new JSObject();
        r.put("matches", new JSArray(matches));
        if (matches.isEmpty()) { r.put("why", why); r.put("code", code); }
        c.resolve(r);
    }

    private void tell(String state, Float db) {
        JSObject r = new JSObject();
        r.put("state", state);
        if (db != null) r.put("db", (double) db);
        notifyListeners("mic", r);
    }

    private class Ears implements RecognitionListener {
        private final int mine;

        Ears(int mine) { this.mine = mine; }

        private boolean old() { return mine != session; }

        @Override public void onReadyForSpeech(Bundle b) { if (!old()) tell("ready", null); }
        @Override public void onBeginningOfSpeech() {}
        @Override public void onRmsChanged(float db) { if (!old()) tell("level", db); }
        @Override public void onBufferReceived(byte[] b) {}
        @Override public void onEndOfSpeech() { if (!old()) tell("end", null); }
        @Override public void onEvent(int type, Bundle b) {}

        @Override
        public void onPartialResults(Bundle b) {
            if (old()) return;
            ArrayList<String> all = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (all != null && !all.isEmpty() && all.get(0) != null && !all.get(0).trim().isEmpty()) partial = all.get(0);
        }

        @Override public void onResults(Bundle b) { if (!old()) finish(heard(b), "quiet", 0); }

        @Override
        public void onError(int code) {
            if (old()) return;
            ArrayList<String> got = heard(null);
            if (!got.isEmpty()) { finish(got, "", code); return; }
            boolean quiet = code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT;
            boolean language = code == LANGUAGE_NOT_SUPPORTED || code == LANGUAGE_UNAVAILABLE;
            boolean blocked = code == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS;
            // A recognizer that was still busy, or gave up before anyone could speak, gets one more go.
            if (!retried && !language && !blocked && (!quiet || SystemClock.elapsedRealtime() - startedAt < 700)) {
                retried = true;
                close();
                int now = session;
                main.postDelayed(() -> { if (now == session && call != null) open(); }, 350);
                return;
            }
            boolean network = code == SpeechRecognizer.ERROR_NETWORK || code == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || code == SpeechRecognizer.ERROR_SERVER;
            finish(got, quiet ? "quiet" : language ? "language" : blocked ? "blocked" : network ? "network" : "failed", code);
        }
    }

    /** Leaving the app lets go of the microphone. */
    @Override
    protected void handleOnStop() { finish(new ArrayList<>(), "left", 0); }

    @Override
    protected void handleOnDestroy() { finish(new ArrayList<>(), "left", 0); }
}
