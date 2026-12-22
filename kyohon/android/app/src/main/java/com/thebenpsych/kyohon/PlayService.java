package com.thebenpsych.kyohon;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;

/**
 * Keeps Shirube talking when the screen is off or another app is open (Shirube radio, Walk and talk).
 * The sound itself still comes from the web page. This service only tells Android that something is playing,
 * keeps the phone awake enough to go on, and shows play, pause and skip on the lock screen.
 */
public class PlayService extends Service {
    /** Hears the lock-screen buttons, headphones being pulled out and phone calls: "play", "pause", "next" or "stop". */
    interface Listener { void on(String action); }

    static final String CHANNEL = "playing";
    static final int ID = 4301;
    static Listener listener;
    static String title = "Shirube", sub = "";
    static boolean playing;
    private static volatile PlayService me;
    private static volatile boolean quit;

    private MediaSession session;
    private PowerManager.WakeLock lock;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private long focusAt;
    private final AudioManager.OnAudioFocusChangeListener onFocus = (change) -> {
        // The web page may take the sound over from this service as it starts: that is still Shirube, not a phone call.
        if (SystemClock.elapsedRealtime() - focusAt < 3000) return;
        if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) tell("pause");
    };
    private final BroadcastReceiver unplugged = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) { tell("pause"); }
    };

    /** Start or refresh. Only the first call needs the app to be on screen. */
    static void show(Context c, String newTitle, String newSub, boolean isPlaying) {
        title = newTitle;
        sub = newSub;
        playing = isPlaying;
        quit = false;
        if (me != null) { me.refresh(); return; }
        Intent i = new Intent(c, PlayService.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }

    static void end(Context c) {
        playing = false;
        quit = true; // if it is still starting, it stops itself once Android has it running
        PlayService s = me;
        if (s != null) s.stopSelf();
    }

    private static void tell(String action) { if (listener != null) listener.on(action); }

    @Override
    public void onCreate() {
        super.onCreate();
        me = this;
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        lock = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "shirube:playing");
        lock.setReferenceCounted(false);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Listening", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Shown while Shirube radio or Walk and talk is playing");
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        }
        session = new MediaSession(this, "Shirube");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { tell("play"); }
            @Override public void onPause() { tell("pause"); }
            @Override public void onSkipToNext() { tell("next"); }
            @Override public void onStop() { tell("stop"); }
        });
        session.setActive(true);
        IntentFilter noisy = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(unplugged, noisy, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(unplugged, noisy);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        if (Build.VERSION.SDK_INT >= 29) startForeground(ID, note(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(ID, note());
        if (action != null) tell(action); else refresh();
        if (quit || "stop".equals(action)) stopSelf();
        return START_NOT_STICKY;
    }

    private void refresh() {
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, title).putString(MediaMetadata.METADATA_KEY_ARTIST, sub).build());
        session.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_STOP)
            .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build());
        if (playing) {
            lock.acquire(4 * 60 * 60 * 1000L); // at most four hours, renewed with every new item
            takeFocus();
        } else {
            focusAt = 0;
            if (lock.isHeld()) lock.release();
        }
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID, note());
    }

    private void takeFocus() {
        if (focusAt > 0) return; // already asked for since play was pressed
        focusAt = SystemClock.elapsedRealtime();
        if (Build.VERSION.SDK_INT >= 26) {
            if (focus == null) focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setOnAudioFocusChangeListener(onFocus).build();
            audio.requestAudioFocus(focus);
        } else audio.requestAudioFocus(onFocus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
    }

    private PendingIntent button(String action, int code) {
        return PendingIntent.getService(this, code, new Intent(this, PlayService.class).setAction(action), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private Notification note() {
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        return b.setContentTitle(title).setContentText(sub)
            .setSmallIcon(playing ? android.R.drawable.ic_media_play : android.R.drawable.ic_media_pause)
            .setContentIntent(open).setDeleteIntent(button("stop", 3))
            .setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(playing).setShowWhen(false)
            .addAction(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, playing ? "Pause" : "Play", button(playing ? "pause" : "play", 1))
            .addAction(android.R.drawable.ic_media_next, "Skip", button("next", 2))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1))
            .build();
    }

    /** Swiping Shirube away ends the sound too. */
    @Override
    public void onTaskRemoved(Intent root) { stopSelf(); }

    @Override
    public void onDestroy() {
        me = null;
        if (lock.isHeld()) lock.release();
        if (Build.VERSION.SDK_INT >= 26) { if (focus != null) audio.abandonAudioFocusRequest(focus); } else audio.abandonAudioFocus(onFocus);
        unregisterReceiver(unplugged);
        session.release();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
