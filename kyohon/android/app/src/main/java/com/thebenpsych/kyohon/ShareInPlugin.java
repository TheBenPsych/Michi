package com.thebenpsych.kyohon;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Hands text shared into Shirube (Android's Share button, "Shirube" as the target) to the web app, once. */
@CapacitorPlugin(name = "ShareIn")
public class ShareInPlugin extends Plugin {
    static String pending = null;

    @PluginMethod
    public void take(PluginCall call) {
        JSObject r = new JSObject();
        r.put("text", pending == null ? "" : pending);
        pending = null;
        call.resolve(r);
    }
}
