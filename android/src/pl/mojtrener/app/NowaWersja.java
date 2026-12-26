package pl.mojtrener.app;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;

/** Dwa razy na dobę sprawdza version.json na GitHubie i powiadamia raz o każdej nowej wersji. */
public final class NowaWersja extends JobService {
    private static final String ADRES = "https://raw.githubusercontent.com/czwartynski/moj-trener/main/version.json";

    @SuppressWarnings("deprecation")
    @Override public boolean onStartJob(JobParameters p) {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(ADRES).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(15000);
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) {
                    byte[] b = new byte[4096];
                    for (int n; (n = in.read(b)) > 0 && o.size() < 65536; ) o.write(b, 0, n);
                }
                JSONObject v = new JSONObject(o.toString("UTF-8"));
                int nowa = v.getInt("code"), mam = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
                SharedPreferences s = getSharedPreferences("wersja", MODE_PRIVATE);
                if (nowa > mam && s.getInt("zgloszona", 0) < nowa) {
                    Przypomnienia.pokaz(this, Przypomnienia.KANAL_AKT, 7, "Mój Trener " + v.optString("version") + " do pobrania",
                        v.optString("notes") + " Otwórz aplikację, aby zaktualizować.");
                    s.edit().putInt("zgloszona", nowa).apply();
                }
            } catch (Exception ignored) { } // brak internetu: spróbujemy za kilka godzin
            jobFinished(p, false);
        }, "nowa-wersja").start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return false; }
}
