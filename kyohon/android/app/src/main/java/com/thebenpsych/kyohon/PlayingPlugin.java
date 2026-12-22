package com.thebenpsych.kyohon;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web page keep playing with the screen off. See PlayService.java. */
@CapacitorPlugin(name = "Playing")
public class PlayingPlugin extends Plugin {
    @Override
    public void load() {
        PlayService.listener = (action) -> {
            JSObject r = new JSObject();
            r.put("action", action);
            notifyListeners("action", r);
        };
    }

    /** Start, or change what the lock screen shows. */
    @PluginMethod
    public void set(PluginCall call) {
        try {
            PlayService.show(getContext(), call.getString("title", "Shirube"), call.getString("sub", ""), Boolean.TRUE.equals(call.getBoolean("playing", true)));
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not keep playing in the background"); // Android refused; the sound still plays while the app is open
        }
    }

    @PluginMethod
    public void end(PluginCall call) {
        PlayService.end(getContext());
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() { PlayService.end(getContext()); }
}
