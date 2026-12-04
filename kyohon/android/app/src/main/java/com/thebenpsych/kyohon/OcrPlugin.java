package com.thebenpsych.kyohon;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.japanese.JapaneseTextRecognizerOptions;

/** Camera reader: reads Japanese text in a photo on the phone itself (ML Kit, bundled model, works offline). */
@CapacitorPlugin(name = "Ocr")
public class OcrPlugin extends Plugin {
    private TextRecognizer rec;

    @PluginMethod
    public void read(PluginCall call) {
        String data = call.getString("image", "");
        int comma = data.indexOf(',');
        if (comma >= 0) data = data.substring(comma + 1);
        byte[] bytes;
        try { bytes = Base64.decode(data, Base64.DEFAULT); } catch (Exception e) { call.reject("Bad image"); return; }
        Bitmap bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
        if (bmp == null) { call.reject("Bad image"); return; }
        if (rec == null) rec = TextRecognition.getClient(new JapaneseTextRecognizerOptions.Builder().build());
        rec.process(InputImage.fromBitmap(bmp, call.getInt("rotation", 0)))
            .addOnSuccessListener((Text t) -> {
                StringBuilder sb = new StringBuilder();
                for (Text.TextBlock b : t.getTextBlocks()) { if (sb.length() > 0) sb.append('\n'); sb.append(b.getText()); }
                JSObject r = new JSObject();
                r.put("text", sb.toString());
                call.resolve(r);
            })
            .addOnFailureListener((Exception e) -> call.reject("Could not read the photo"));
    }
}
