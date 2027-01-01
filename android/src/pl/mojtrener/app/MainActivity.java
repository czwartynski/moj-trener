package pl.mojtrener.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String HOST = "moj-trener.local", HOME = "https://" + HOST + "/";
    private static final int REQ_CAMERA = 1, REQ_FILE = 2, REQ_POWIADOM = 3, REQ_KROKI = 4, REQ_MIKROFON = 6, REQ_ZDROWIE = 7, REQ_TLO = 8;
    static final int REQ_KONTO = 5;
    static MainActivity current;

    boolean resumed;
    Updater updater;
    private Lektor lektor;
    private Google google;
    private Sluch sluch;
    private boolean nasluch; // strona chce komend głosowych
    private WebView web;
    private volatile String zadanie = ""; // start z widżetu albo plan z linku, strona odbiera je raz
    private PermissionRequest cameraRequest;
    private ValueCallback<Uri[]> fileCallback;
    private volatile boolean ownPage; // czy w głównej ramce jest nasza strona; most działa tylko wtedy

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        current = this;
        updater = new Updater(this);
        zapisujAwarie();
        lektor = new Lektor(this);
        google = new Google(this);
        sluch = new Sluch(this);
        Przypomnienia.pilnujWersji(this);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.tlo));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.tlo));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        applyInsets(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);

        // Service worker jest zbędny w APK: zasoby są na miejscu, a jego cache trzymałby starą wersję.
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) {
                return own(r.getUrl()) ? notFound() : null;
            }
        });
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        ownPage = true; // skrypty strony mogą zawołać most, zanim dotrze onPageStarted
        if (b == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) zadanie = zadanie(getIntent());
        web.loadUrl(HOME);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String z = zadanie(i);
        if (z.isEmpty()) return;
        zadanie = z;
        js("window.onTask&&window.onTask()");
    }

    /** Link może przyjść z dowolnej strony, więc przechodzi tylko kod planu; strona pokazuje go i pyta przed dodaniem. */
    private static String zadanie(Intent i) {
        if (i == null) return "";
        if (Widzet.START.equals(i.getAction())) return "start";
        Uri u = i.getData();
        if (!Intent.ACTION_VIEW.equals(i.getAction()) || u == null || !"mojtrener".equals(u.getScheme()) || !u.isHierarchical()) return "";
        String d = u.getQueryParameter("d");
        return d != null && d.matches("[\\w-]{8,30000}") ? "plan:" + d : "";
    }

    private void applyInsets(View root) {
        // Do Androida 10 system sam odsuwa treść od pasków i wycięć.
        if (Build.VERSION.SDK_INT < 30) return;
        getWindow().setDecorFitsSystemWindows(false);
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        getWindow().setAttributes(p);
        root.setOnApplyWindowInsetsListener((v, w) -> {
            Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    @Override protected void onResume() {
        if (nasluch && checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED) sluch.start();
        super.onResume();
        resumed = true;
        web.onResume();
        updater.onResume();
    }

    @Override protected void onPause() {
        sluch.stop();
        resumed = false;
        web.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        sluch.stop();
        if (current == this) current = null;
        ownPage = false;
        finishFile(null);
        lektor.close();
        ((FrameLayout) web.getParent()).removeView(web);
        web.destroy();
        web = null;
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.onAndroidBack&&window.onAndroidBack())", r -> {
            if ("true".equals(r) || web == null) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
        boolean ok = g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED;
        if (code == REQ_POWIADOM) js("window.onNotifyPerm&&window.onNotifyPerm(" + ok + ")");
        if (code == REQ_MIKROFON) { if (ok) sluch.start(); else js("window.onVoiceErr&&window.onVoiceErr('Brak zgody na mikrofon.')"); }
        if (code == REQ_ZDROWIE) js("window.onHealthPerm&&window.onHealthPerm()");
        if (code == REQ_TLO) { js("window.onStepsBg&&window.onStepsBg(" + ok + ")"); if (ok) sendBroadcast(new Intent(this, Widzet.class).setAction(android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, getSystemService(android.appwidget.AppWidgetManager.class).getAppWidgetIds(new android.content.ComponentName(this, Widzet.class)))); }
        if (code == REQ_KROKI) js("window.onStepsPerm&&window.onStepsPerm(" + ok + ")");
        if (code != REQ_CAMERA || cameraRequest == null) return;
        PermissionRequest r = cameraRequest;
        cameraRequest = null;
        if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) grantCamera(r); else r.deny();
    }

    @Override protected void onActivityResult(int code, int result, Intent d) {
        super.onActivityResult(code, result, d);
        if (code == REQ_KONTO) google.wybrano(result == RESULT_OK, d);
        if (code != REQ_FILE) return;
        List<Uri> out = new ArrayList<>();
        if (result == RESULT_OK && d != null) {
            if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++)
                addPicked(out, d.getClipData().getItemAt(i).getUri());
            else addPicked(out, d.getData());
        }
        finishFile(out.isEmpty() ? null : out.toArray(new Uri[0]));
    }

    /** Tylko content://, żeby obca aplikacja nie podsunęła ścieżki do naszych prywatnych plików. */
    private static void addPicked(List<Uri> out, Uri u) {
        if (u != null && "content".equals(u.getScheme())) out.add(u);
    }

    /** Każde wywołanie musi dostać odpowiedź, inaczej WebView zablokuje kolejne wybory. */
    private void finishFile(Uri[] r) {
        ValueCallback<Uri[]> c = fileCallback;
        fileCallback = null;
        if (c != null) c.onReceiveValue(r);
    }

    private static void grantCamera(PermissionRequest r) {
        r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
    }

    void js(String code) {
        runOnUiThread(() -> { if (web != null && ownPage) web.evaluateJavascript(code, null); });
    }

    void toast(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show()); }

    private PackageInfo info() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0); }
        catch (PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); }
    }

    @SuppressWarnings("deprecation")
    int versionCode() { return info().versionCode; }

    // ---- zasoby z assets/www ----

    private static boolean own(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPort() == -1;
    }

    private static final Map<String, String> MIME = new HashMap<>();
    static {
        String[] m = {"html", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css",
            "json", "application/json", "webmanifest", "application/manifest+json", "txt", "text/plain",
            "svg", "image/svg+xml", "png", "image/png", "jpg", "image/jpeg", "jpeg", "image/jpeg",
            "webp", "image/webp", "gif", "image/gif", "ico", "image/x-icon", "mp3", "audio/mpeg",
            "ogg", "audio/ogg", "opus", "audio/ogg", "m4a", "audio/mp4", "wav", "audio/wav", "mp4", "video/mp4",
            "webm", "video/webm", "woff", "font/woff", "woff2", "font/woff2", "ttf", "font/ttf",
            "wasm", "application/wasm", "task", "application/octet-stream", "tflite", "application/octet-stream",
            "glb", "model/gltf-binary"};
        for (int i = 0; i < m.length; i += 2) MIME.put(m[i], m[i + 1]);
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(),
            new ByteArrayInputStream(new byte[0]));
    }

    private WebResourceResponse asset(Uri u) {
        String p = u.getPath();
        p = p == null || p.isEmpty() ? "/" : p;
        if (p.endsWith("/")) p += "index.html";
        String mime = MIME.get(p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT));
        if (mime == null) mime = "application/octet-stream";
        boolean text = mime.startsWith("text/") || mime.contains("json") || mime.contains("svg");
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        // Obce ramki dostałyby most AndroidApp, więc ich nie wpuszczamy.
        if (mime.equals("text/html"))
            h.put("Content-Security-Policy", "frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
        try {
            return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", h, getAssets().open("www" + p));
        } catch (IOException e) { return notFound(); }
    }

    private final class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return own(r.getUrl()) ? asset(r.getUrl()) : null;
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (own(u)) return false;
            String s = String.valueOf(u.getScheme());
            if (r.isForMainFrame() && Arrays.asList("https", "http", "mailto", "tel").contains(s)) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
                catch (RuntimeException e) { toast("Brak aplikacji, która otworzy ten link."); }
            }
            return true;
        }

        @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
            ownPage = own(Uri.parse(url));
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            recreate(); // np. brak pamięci przy kamerze: wczytaj stronę od nowa zamiast zamykać aplikację
            return true;
        }
    }

    private final class Chrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            finishFile(null);
            fileCallback = cb;
            boolean images = true;
            for (String a : p.getAcceptTypes()) images &= a.trim().startsWith("image/");
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(images && p.getAcceptTypes().length > 0 ? "image/*" : "*/*")
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            try { startActivityForResult(i, REQ_FILE); }
            catch (RuntimeException e) {
                finishFile(null);
                toast("Brak aplikacji do wyboru zdjęć.");
            }
            return true;
        }

        @Override public void onPermissionRequest(PermissionRequest r) {
            if (!own(r.getOrigin()) || !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
                r.deny();
                return;
            }
            if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                grantCamera(r);
                return;
            }
            if (cameraRequest != null) cameraRequest.deny();
            cameraRequest = r;
            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
        }

        @Override public void onPermissionRequestCanceled(PermissionRequest r) {
            if (r == cameraRequest) cameraRequest = null;
        }
    }

    // ---- most window.AndroidApp (wołany z wątku JavaBridge) ----

    /** Ostatnia awaria trafia do logów, które można wysłać z Ustawień. */
    private void zapisujAwarie() {
        Thread.UncaughtExceptionHandler h = Thread.getDefaultUncaughtExceptionHandler();
        android.content.SharedPreferences p = getSharedPreferences("awaria", MODE_PRIVATE);
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            String s = new java.util.Date() + "\n" + android.util.Log.getStackTraceString(e);
            p.edit().putString("t", s.substring(0, Math.min(4000, s.length()))).commit();
            if (h != null) h.uncaughtException(t, e);
        });
    }

    private final class Bridge {
        @JavascriptInterface public String version() { return ownPage ? info().versionName : ""; }
        @JavascriptInterface public int code() { return ownPage ? versionCode() : 0; }
        @JavascriptInterface public String voices() { return ownPage ? lektor.voices() : "[]"; }

        @JavascriptInterface public void speak(String text, int voiceIndex, float rate, float pitch) {
            if (ownPage) lektor.speak(text, voiceIndex, rate, pitch);
        }

        @JavascriptInterface public void stopSpeak() { if (ownPage) lektor.stop(); }

        @JavascriptInterface public void keepAwake(boolean on) {
            if (!ownPage) return;
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** true, gdy powiadomienia są dozwolone; inaczej pyta i odpowiada przez onNotifyPerm. */
        @JavascriptInterface public boolean askNotify() {
            if (!ownPage) return false;
            if (getSystemService(android.app.NotificationManager.class).areNotificationsEnabled()) return true;
            if (Build.VERSION.SDK_INT >= 33)
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_POWIADOM));
            else js("window.onNotifyPerm&&window.onNotifyPerm(false)");
            return false;
        }

        @JavascriptInterface public void listen(boolean on) {
            if (!ownPage) return;
            runOnUiThread(() -> {
                nasluch = on;
                if (!on) sluch.stop();
                else if (checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED) sluch.start();
                else requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, REQ_MIKROFON);
            });
        }

        /** Otwiera ekran Health Connect w systemie. */
        @JavascriptInterface public void openHealth() {
            if (!ownPage) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent("android.health.connect.action.HEALTH_HOME_SETTINGS"));
                } catch (RuntimeException e) { js("window.onHealthMissing&&window.onHealthMissing()"); }
            });
        }

        /** Chowa paski systemowe na czas pracy kamery. */
        @JavascriptInterface public void fullscreen(boolean on) {
            if (!ownPage) return;
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 30) {
                    android.view.WindowInsetsController c = getWindow().getInsetsController();
                    if (c == null) return;
                    c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    if (on) c.hide(WindowInsets.Type.systemBars()); else c.show(WindowInsets.Type.systemBars());
                } else getWindow().getDecorView().setSystemUiVisibility(on
                    ? android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | android.view.View.SYSTEM_UI_FLAG_FULLSCREEN
                        | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION : 0);
            });
        }

        @JavascriptInterface public boolean notifyState() {
            return getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
        }

        @JavascriptInterface public String lastCrash() {
            return ownPage ? getSharedPreferences("awaria", MODE_PRIVATE).getString("t", "") : "";
        }

        @JavascriptInterface public void shareText(String t) {
            if (ownPage) runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, "Mój Trener: logi").putExtra(Intent.EXTRA_TEXT, t), "Wyślij logi")));
        }

        @JavascriptInterface public void setReminders(String json) {
            if (ownPage) Przypomnienia.ustaw(getApplicationContext(), json);
        }

        @JavascriptInterface public String stepsState() { return ownPage ? Kroki.stan(MainActivity.this) : "brak"; }

        @JavascriptInterface public void askSteps() {
            if (ownPage && Build.VERSION.SDK_INT >= 34)
                runOnUiThread(() -> requestPermissions(new String[]{Kroki.ZGODA}, REQ_KROKI));
        }

        @JavascriptInterface public void readSteps(int days) {
            if (ownPage && Build.VERSION.SDK_INT >= 34) runOnUiThread(() -> Kroki.czytaj(MainActivity.this, days));
        }

        @JavascriptInterface public String healthState() { return ownPage ? Zdrowie.stan(MainActivity.this) : ""; }

        @JavascriptInterface public void askHealth() {
            if (ownPage && Build.VERSION.SDK_INT >= 34)
                runOnUiThread(() -> requestPermissions(new String[]{Zdrowie.TETNO, Zdrowie.SEN}, REQ_ZDROWIE));
        }

        @JavascriptInterface public void readSleep(int days) {
            if (ownPage && Build.VERSION.SDK_INT >= 34) runOnUiThread(() -> Zdrowie.sen(MainActivity.this, days));
        }

        /** Czasy jako napisy, bo liczby z JavaScriptu nie mieszczą się w int, a long bywa zaokrąglany. */
        @JavascriptInterface public void readHeart(String id, String from, String to) {
            if (!ownPage || Build.VERSION.SDK_INT < 34) return;
            try {
                long od = Long.parseLong(from), doo = Long.parseLong(to);
                runOnUiThread(() -> Zdrowie.tetno(MainActivity.this, id, od, doo));
            } catch (NumberFormatException ignored) { }
        }

        @JavascriptInterface public void setWidget(String json) { if (ownPage) Widzet.zapisz(getApplicationContext(), json); }

        @JavascriptInterface public boolean addWidget() { return ownPage && Widzet.dodaj(MainActivity.this); }

        @JavascriptInterface public String stepsBg() { return ownPage ? Kroki.stanTla(MainActivity.this) : "brak"; }

        @JavascriptInterface public void askStepsBg() {
            if (ownPage) runOnUiThread(() -> requestPermissions(new String[]{Kroki.ZGODA_TLO}, REQ_TLO));
        }

        @JavascriptInterface public String task() {
            if (!ownPage) return "";
            String z = zadanie;
            zadanie = "";
            return z;
        }

        @JavascriptInterface public void share(String title, String t) {
            if (ownPage) runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TEXT, t), title)));
        }

        @JavascriptInterface public void googleLogin(String client, String stale) {
            if (ownPage && client != null) runOnUiThread(() -> google.zaloguj(client, stale));
        }

        @JavascriptInterface public void installUpdate(String url) {
            if (ownPage) runOnUiThread(() -> updater.start(url));
        }
    }
}
