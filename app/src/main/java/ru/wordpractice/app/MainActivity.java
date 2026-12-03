package ru.wordpractice.app;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import java.nio.charset.StandardCharsets;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.webkit.*;
import android.view.WindowInsets;
import java.io.*;
import java.util.concurrent.*;
import org.json.*;

public final class MainActivity extends Activity {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService updates = Executors.newSingleThreadExecutor();
    private boolean checkingUpdate;
    private android.widget.FrameLayout container;
    private WebView page;
    private SQLiteDatabase dictionary;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        container = new android.widget.FrameLayout(this);
        container.addView(page, new android.widget.FrameLayout.LayoutParams(-1, -1));
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            container.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(container);
        container.requestApplyInsets();
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowContentAccess(false);
        page.getSettings().setBlockNetworkLoads(true);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { return true; }
        });
        page.addJavascriptInterface(new Catalog(), "Catalog");
        page.loadUrl("file:///android_asset/index.html");
    }

    private synchronized SQLiteDatabase openDictionary() throws IOException {
        if (dictionary != null) return dictionary;
        File file = new File(getFilesDir(), "wikdict-v1.sqlite3");
        if (!file.exists()) {
            File tmp = new File(getFilesDir(), "dictionary.tmp");
            try (InputStream input = getAssets().open("en-ru.sqlite3");
                 OutputStream output = new FileOutputStream(tmp)) {
                byte[] buffer = new byte[65536];
                int n;
                while ((n = input.read(buffer)) != -1) output.write(buffer, 0, n);
            }
            if (!tmp.renameTo(file)) throw new IOException("copy");
        }
        dictionary = SQLiteDatabase.openDatabase(file.getPath(), null, SQLiteDatabase.OPEN_READONLY);
        return dictionary;
    }

    private static final int EXPORT = 31, IMPORT = 32;
    private static final int MAX_BYTES = 16 * 1024 * 1024;

    private void notifyPage(String function, String argument) {
        runOnUiThread(() -> { if (!isDestroyed()) page.evaluateJavascript(function + "(" + JSONObject.quote(argument) + ")", null); });
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if ((code != IMPORT && code != EXPORT) || result != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        worker.execute(() -> {
            try {
                if (code == EXPORT) {
                    try (InputStream input = new FileInputStream(new File(getCacheDir(), "export-buffer"));
                         OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                        if (output == null) throw new IOException();
                        transfer(input, output);
                    }
                    notifyPage("transferMessage", "Файл сохранён");
                } else {
                    try (InputStream input = getContentResolver().openInputStream(uri);
                         ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                        if (input == null) throw new IOException();
                        transfer(input, output);
                        notifyPage("previewBackup", output.toString("UTF-8"));
                    }
                }
            } catch (Exception ex) { notifyPage("transferMessage", "Не удалось прочитать или записать файл. Проверьте доступ и размер файла."); }
        });
    }

    private static void transfer(InputStream input, OutputStream output) throws IOException {
        byte[] buffer = new byte[16384];
        int total = 0, count;
        while ((count = input.read(buffer)) != -1) {
            total += count;
            if (total > MAX_BYTES) throw new IOException();
            output.write(buffer, 0, count);
        }
    }

    public final class Catalog {
        @JavascriptInterface public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (android.content.pm.PackageManager.NameNotFoundException e) {
                return "";
            }
        }

        @JavascriptInterface public void checkUpdates() {
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || checkingUpdate) return;
                checkingUpdate = true;
                updates.execute(() -> {
                    ReleaseCheck.Result release = null;
                    String message;
                    try {
                        String installed = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
                        release = ReleaseCheck.latest("Kotlink4/word-practice", installed);
                        message = release == null ? "Установлена актуальная версия." : "Доступна версия " + release.version + ".";
                    } catch (Exception e) {
                        message = "Не удалось проверить обновления. Проверь подключение и повтори позже.";
                    }
                    ReleaseCheck.Result result = release;
                    String status = message;
                    runOnUiThread(() -> showUpdate(status, result));
                });
            });
        }
        @JavascriptInterface public void answerHaptic() {
            runOnUiThread(() -> {
                if (!isDestroyed() && page.hasWindowFocus()) {
                    page.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK);
                }
            });
        }
        @JavascriptInterface public void setBarTheme(boolean dark, String background) {
            if (background == null || !background.matches("#[0-9a-fA-F]{6}")) return;
            runOnUiThread(() -> {
                int color = android.graphics.Color.parseColor(background);
                container.setBackgroundColor(color);
                if (android.os.Build.VERSION.SDK_INT >= 30) {
                    android.view.WindowInsetsController controller = getWindow().getInsetsController();
                    int flags = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    if (controller != null) controller.setSystemBarsAppearance(dark ? 0 : flags, flags);
                } else {
                    getWindow().setStatusBarColor(color);
                    getWindow().setNavigationBarColor(color);
                    getWindow().getDecorView().setSystemUiVisibility(dark ? 0 :
                        android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                }
            });
        }
        @JavascriptInterface public boolean systemDark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void exportFile(String type, String payload) {
            if (!type.equals("csv") && !type.equals("json")) return;
            worker.execute(() -> {
                byte[] bytes = payload.getBytes(StandardCharsets.UTF_8);
                try (OutputStream output = new FileOutputStream(new File(getCacheDir(), "export-buffer"))) {
                    if (bytes.length > MAX_BYTES) throw new IOException();
                    output.write(bytes);
                } catch (IOException ex) { notifyPage("transferMessage","Не удалось подготовить файл"); return; }
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType(type.equals("csv") ? "text/csv" : "application/json");
                    intent.putExtra(Intent.EXTRA_TITLE, "WordPractice." + type);
                    startActivityForResult(intent, EXPORT);
                });
            });
        }
        @JavascriptInterface public void importFile() {
            runOnUiThread(() -> startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT));
        }
        @JavascriptInterface public boolean hasWord(String word) {
            try (Cursor c = openDictionary().rawQuery("SELECT 1 FROM translation WHERE written_rep=? LIMIT 1", new String[]{word})) {
                return c.moveToFirst();
            } catch (IOException e) { throw new IllegalStateException(e); }
        }
        @JavascriptInterface public void search(String text, int request) {
            worker.execute(() -> {
                JSONArray rows = new JSONArray();
                boolean failed = false;
                String term = text.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_");
                String prefix = term + "%";
                String sql = "WITH matches AS (SELECT written_rep, max(importance) AS rank FROM translation WHERE written_rep LIKE ? ESCAPE '!' " +
                    "OR replace(trans_list,'́','') LIKE ? ESCAPE '!' GROUP BY written_rep ORDER BY CASE WHEN written_rep = ? COLLATE " +
                    "NOCASE THEN 0 ELSE 1 END, rank DESC, written_rep LIMIT 50) SELECT DISTINCT t.written_rep, t.trans_list, " +
                    "coalesce(t.sense,'') FROM matches m JOIN translation t ON t.written_rep=m.written_rep ORDER BY CASE WHEN " +
                    "m.written_rep = ? COLLATE NOCASE THEN 0 ELSE 1 END, m.rank DESC, t.written_rep, t.trans_list, coalesce(t.sense,'')";
                try (Cursor cursor = openDictionary().rawQuery(sql, new String[]{prefix, "%" + prefix, text.trim(), text.trim()})) {
                    while (cursor.moveToNext()) {
                        JSONArray row = new JSONArray();
                        for (int i = 0; i < 3; i++) row.put(cursor.getString(i));
                        rows.put(row);
                    }
                } catch (Exception e) { failed = true; }
                final String result = "showResults(" + request + "," + rows + "," + failed + ")";
                runOnUiThread(() -> { if (!isDestroyed()) page.evaluateJavascript(result, null); });
            });
        }
    }

    private void showUpdate(String message, ReleaseCheck.Result release) {
        checkingUpdate = false;
        if (isFinishing() || isDestroyed()) return;
        android.app.AlertDialog.Builder dialog = new android.app.AlertDialog.Builder(this)
            .setTitle("Обновления").setMessage(message);
        if (release == null) dialog.setPositiveButton("ОК", null);
        else dialog.setNegativeButton("Позже", null).setPositiveButton("Скачать APK", (view, which) -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(release.download)));
            } catch (android.content.ActivityNotFoundException e) {
                new android.app.AlertDialog.Builder(this).setMessage("Не удалось открыть ссылку на APK.")
                    .setPositiveButton("ОК", null).show();
            }
        });
        dialog.show();
    }

    @Override public void onBackPressed() {
        if (page.canGoBack()) page.goBack();
        else super.onBackPressed();
    }

    @Override public void onDestroy() {
        updates.shutdownNow();
        page.removeJavascriptInterface("Catalog");
        worker.execute(() -> { if (dictionary != null) dictionary.close(); });
        worker.shutdown();
        super.onDestroy();
    }
}

