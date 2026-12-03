package com.thebenpsych.kyohon;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Our own small plugin that installs app updates (see UpdaterPlugin.java).
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
