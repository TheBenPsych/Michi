package com.thebenpsych.kyohon;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Our own small plugins: app updates (UpdaterPlugin.java) and text shared into Shirube (ShareInPlugin.java), camera reader (OcrPlugin.java), playing with the screen off (PlayingPlugin.java), the voice downloads (VoicesPlugin.java), listening to the learner (MicPlugin.java).
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(ShareInPlugin.class);
        registerPlugin(OcrPlugin.class);
        registerPlugin(PlayingPlugin.class);
        registerPlugin(VoicesPlugin.class);
        registerPlugin(MicPlugin.class);
        super.onCreate(savedInstanceState);
        keepShared(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        keepShared(intent);
    }

    /** Text sent with Android's Share button waits here until the app asks for it. */
    private void keepShared(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String t = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (t != null && !t.trim().isEmpty()) ShareInPlugin.pending = t;
    }
}
