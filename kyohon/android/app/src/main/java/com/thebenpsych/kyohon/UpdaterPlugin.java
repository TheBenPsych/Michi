package com.thebenpsych.kyohon;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Installs a new Shirube APK over this one. Downloads it into the app's cache, then opens
 * Android's own "Update this app?" screen. The APK is signed with the same key, so progress stays.
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    /** True when Android lets Shirube install updates ("Allow from this source"). */
    @PluginMethod
    public void canInstall(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
        JSObject r = new JSObject();
        r.put("allowed", ok);
        call.resolve(r);
    }

    /** Opens the "Install unknown apps" setting for Shirube. */
    @PluginMethod
    public void openSetting(PluginCall call) {
        Context c = getContext();
        Intent i = Build.VERSION.SDK_INT >= 26
            ? new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()))
            : new Intent(Settings.ACTION_SECURITY_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        c.startActivity(i);
        call.resolve();
    }

    /** Downloads the APK at "url" (sending "progress" events) and opens the system installer. */
    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("https://")) {
            call.reject("No download link");
            return;
        }
        new Thread(() -> {
            try {
                Context c = getContext();
                File dir = new File(c.getCacheDir(), "update");
                if (!dir.exists() && !dir.mkdirs()) throw new Exception("Could not make the update folder");
                File apk = new File(dir, "Shirube.apk");
                download(url, apk);
                Uri uri = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "Download failed" : e.getMessage());
            }
        }).start();
    }

    /** An installed update leaves its download behind: remove it the next time Shirube opens. */
    @Override
    public void load() {
        File old = new File(new File(getContext().getCacheDir(), "update"), "Shirube.apk");
        if (old.exists() && System.currentTimeMillis() - old.lastModified() > 60 * 60 * 1000L) old.delete();
    }

    /** Open a download, following GitHub's redirect to its file servers. */
    static HttpURLConnection open(String from) throws IOException {
        HttpURLConnection con = null;
        URL url = new URL(from);
        // GitHub sends release downloads through a redirect to its file servers; follow up to 5.
        for (int hop = 0; hop < 5; hop++) {
            con = (HttpURLConnection) url.openConnection();
            con.setInstanceFollowRedirects(false);
            con.setConnectTimeout(20000);
            con.setReadTimeout(30000);
            int code = con.getResponseCode();
            if (code >= 300 && code < 400) {
                String next = con.getHeaderField("Location");
                con.disconnect();
                if (next == null) throw new IOException("Bad redirect");
                url = new URL(url, next);
                if (!"https".equals(url.getProtocol())) throw new IOException("Refused a download that is not https");
                continue;
            }
            if (code != 200) { con.disconnect(); throw new IOException("Download answered " + code); }
            return con;
        }
        throw new IOException("Download failed");
    }

    private void download(String from, File to) throws Exception {
        HttpURLConnection con = open(from);
        long total = con.getContentLengthLong(), done = 0, lastSent = 0;
        try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(to)) {
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                done += n;
                if (done - lastSent > 256 * 1024 || done == total) {
                    lastSent = done;
                    JSObject p = new JSObject();
                    p.put("done", done);
                    p.put("total", total);
                    notifyListeners("progress", p);
                }
            }
        } finally {
            con.disconnect();
        }
        if (total > 0 && done != total) throw new Exception("Download stopped early");
    }
}
