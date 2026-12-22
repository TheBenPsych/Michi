package com.thebenpsych.kyohon;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.EOFException;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;

/**
 * The recorded voices live outside the app, so an update of the app stays small. They come in bundles
 * (scripts/voice-bundles.mjs); each is downloaded once and unpacked into one file per line.
 * The folder is one Android leaves out of its backup, which has a size limit the voices would break.
 */
@CapacitorPlugin(name = "Voices")
public class VoicesPlugin extends Plugin {
    private volatile boolean stop;

    private File dir() { return new File(getContext().getNoBackupFilesDir(), "voice"); }
    private File marks() { return new File(dir(), "done"); }

    /** The voice folder, the bundles already here and the free space. */
    @PluginMethod
    public void status(PluginCall call) {
        marks().mkdirs();
        JSArray done = new JSArray();
        String[] names = marks().list();
        if (names != null) for (String n : names) done.put(n);
        JSObject r = new JSObject();
        r.put("dir", dir().getAbsolutePath());
        r.put("done", done);
        r.put("free", dir().getUsableSpace());
        call.resolve(r);
    }

    /** Download the bundle at "url" and unpack it. Sends "progress" events; "size" must match. */
    @PluginMethod
    public void get(PluginCall call) {
        String url = call.getString("url", ""), name = call.getString("name", "");
        long size = call.getData().optLong("size");
        if (!url.startsWith("https://github.com/") || !name.matches("[\\w.-]+")) { call.reject("Bad bundle"); return; }
        stop = false;
        new Thread(() -> {
            HttpURLConnection con = null;
            try {
                marks().mkdirs();
                con = UpdaterPlugin.open(url);
                unpack(con.getInputStream(), name, size);
                if (!new File(marks(), name).createNewFile() && !new File(marks(), name).exists()) throw new IOException("Could not save");
                call.resolve();
            } catch (Exception e) {
                call.reject(stop ? "stopped" : e.getMessage() == null ? "Download failed" : e.getMessage());
            } finally {
                if (con != null) con.disconnect();
            }
        }).start();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stop = true;
        call.resolve();
    }

    private void unpack(InputStream raw, String name, long size) throws IOException {
        long done = 4, sent = 0;
        try (DataInputStream in = new DataInputStream(new BufferedInputStream(raw, 256 * 1024))) {
            if (in.readInt() != 0x53485631) throw new IOException("Not a voice bundle"); // "SHV1"
            byte[] buf = new byte[0];
            while (done < size) {
                if (stop) throw new IOException("stopped");
                byte[] id = new byte[in.readUnsignedShort()];
                in.readFully(id);
                int len = in.readInt();
                String line = new String(id, "UTF-8");
                if (!line.matches("[\\w-]+") || len < 0 || len > 32 * 1024 * 1024) throw new IOException("Broken voice bundle");
                if (buf.length < len) buf = new byte[len];
                in.readFully(buf, 0, len);
                // Written beside and renamed, so a lesson never reads half a file.
                File part = new File(dir(), line + ".part");
                try (OutputStream out = new FileOutputStream(part)) { out.write(buf, 0, len); }
                if (!part.renameTo(new File(dir(), line + ".pack"))) throw new IOException("Could not save");
                done += 6 + id.length + len;
                if (done - sent > 1024 * 1024 || done >= size) {
                    sent = done;
                    JSObject p = new JSObject();
                    p.put("name", name);
                    p.put("done", done);
                    notifyListeners("progress", p);
                }
            }
        } catch (EOFException e) {
            throw new IOException("The download stopped early");
        }
        if (done != size) throw new IOException("Broken voice bundle");
    }
}
