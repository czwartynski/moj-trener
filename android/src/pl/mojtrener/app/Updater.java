package pl.mojtrener.app;

import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;

/** Pobiera APK wyłącznie z repozytorium aplikacji i oddaje je systemowemu instalatorowi. */
final class Updater {
    static final String REPO_PATH = "/czwartynski/moj-trener/";
    private final MainActivity act;
    private volatile boolean busy;
    private String waitingForPermission; // adres czekający na zgodę "Instaluj nieznane aplikacje"
    private Intent confirm;              // okno instalatora czekające na powrót aplikacji na ekran

    Updater(MainActivity a) { act = a; }

    static boolean allowed(String s) {
        try {
            URI u = new URI(s);
            return "https".equals(u.getScheme()) && "github.com".equals(u.getHost())
                && u.getRawUserInfo() == null && u.getPort() == -1
                && u.getRawPath().startsWith(REPO_PATH)
                && !u.getRawPath().contains("%") && u.normalize().getRawPath().equals(u.getRawPath());
        } catch (Exception e) { return false; }
    }

    /** GitHub przekierowuje pliki wydań na własne serwery *.githubusercontent.com. */
    private static boolean allowedRedirect(URL u) {
        return allowed(u.toString())
            || ("https".equals(u.getProtocol()) && u.getPort() == -1 && u.getUserInfo() == null
                && u.getHost().endsWith(".githubusercontent.com"));
    }

    // Wątek UI
    void start(String url) {
        if (!allowed(url)) { fail("Niedozwolony adres aktualizacji."); return; }
        if (busy) return;
        if (!act.getPackageManager().canRequestPackageInstalls()) {
            waitingForPermission = url;
            act.toast("Zezwól aplikacji Mój Trener na instalowanie aktualizacji i wróć.");
            try {
                act.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + act.getPackageName())));
            } catch (Exception e) {
                waitingForPermission = null;
                fail("Nie udało się otworzyć ustawień instalacji.");
            }
            return;
        }
        busy = true;
        new Thread(() -> {
            File f = new File(act.getCacheDir(), "update.apk");
            try {
                download(url, f);
                check(f);
                install(f);
            } catch (Exception e) {
                fail(e instanceof Problem ? e.getMessage() : "Nie udało się pobrać aktualizacji. Sprawdź internet.");
            } finally {
                f.delete();
                busy = false;
            }
        }, "aktualizacja").start();
    }

    // Wątek UI
    void onResume() {
        if (waitingForPermission != null) {
            String u = waitingForPermission;
            waitingForPermission = null;
            if (act.getPackageManager().canRequestPackageInstalls()) start(u);
            else fail("Brak zgody na instalowanie aktualizacji.");
        } else if (confirm != null) showConfirm();
    }

    private void download(String url, File out) throws IOException {
        URL u = new URL(url);
        HttpURLConnection c = null;
        for (int hop = 0; ; hop++) {
            c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(false); // każdy skok sprawdzamy sami
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            int code = c.getResponseCode();
            if (code == 200) break;
            String loc = c.getHeaderField("Location");
            c.disconnect();
            if (code == 404) throw new Problem("Nowa wersja nie jest jeszcze gotowa do pobrania.");
            if (code / 100 != 3 || loc == null || hop >= 5) throw new IOException("HTTP " + code);
            u = new URL(u, loc);
            if (!allowedRedirect(u)) throw new Problem("Niedozwolone przekierowanie aktualizacji.");
        }
        long total = c.getContentLengthLong(), done = 0;
        int last = -1;
        try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) {
                o.write(b, 0, n);
                done += n;
                int p = total > 0 ? (int) Math.min(99, done * 100 / total) : 0;
                if (p != last) act.js("window.onUpdateProgress&&window.onUpdateProgress(" + (last = p) + ")");
            }
        } finally { c.disconnect(); }
        if (total > 0 && done != total) throw new IOException("urwane pobieranie");
        act.js("window.onUpdateProgress&&window.onUpdateProgress(100)");
    }

    @SuppressWarnings("deprecation")
    private void check(File f) throws Exception {
        PackageInfo n = act.getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        if (n == null || !act.getPackageName().equals(n.packageName))
            throw new Problem("Pobrany plik nie jest aplikacją Mój Trener.");
        if (n.versionCode <= act.versionCode())
            throw new Problem("Nowa wersja nie jest jeszcze gotowa do pobrania.");
        // Zgodność podpisu z zainstalowaną aplikacją wymusza system.
    }

    private void install(File f) throws IOException {
        PackageInstaller pi = act.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp =
            new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(act.getPackageName());
        sp.setSize(f.length());
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("app", 0, f.length())) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                s.fsync(o);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT
                | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(act, id, new Intent(act, InstallReceiver.class), flags).getIntentSender());
        } catch (IOException | RuntimeException e) {
            try { pi.abandonSession(id); } catch (RuntimeException ignored) { }
            throw e;
        }
    }

    // Wątek UI (onReceive)
    @SuppressWarnings("deprecation")
    void onStatus(Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            confirm = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (act.resumed) showConfirm();
        } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) fail("Anulowano instalację aktualizacji.");
        else if (st == PackageInstaller.STATUS_FAILURE_CONFLICT)
            fail("Zainstalowana aplikacja ma inny podpis. Odinstaluj ją i zainstaluj nową wersję.");
        else if (st == PackageInstaller.STATUS_FAILURE_STORAGE) fail("Za mało miejsca na aktualizację.");
        else if (st != PackageInstaller.STATUS_SUCCESS) fail("Nie udało się zainstalować aktualizacji.");
    }

    private void showConfirm() {
        Intent c = confirm;
        confirm = null;
        try { if (c != null) act.startActivity(c); }
        catch (Exception e) { fail("Nie udało się otworzyć instalatora."); }
    }

    private void fail(String msg) {
        act.toast(msg);
        act.js("window.onUpdateError&&window.onUpdateError(" + org.json.JSONObject.quote(msg) + ")");
    }

    private static final class Problem extends IOException {
        Problem(String m) { super(m); }
    }
}
