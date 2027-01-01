package pl.mojtrener.app;

import android.content.pm.PackageManager;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.HeartRateRecord;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.SleepSessionRecord;
import android.os.OutcomeReceiver;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Sen i tętno z Health Connect. Liczy je strona (logika.js); tu jest tylko odczyt. */
final class Zdrowie {
    static final String TETNO = "android.permission.health.READ_HEART_RATE", SEN = "android.permission.health.READ_SLEEP";
    private Zdrowie() { }

    static boolean zgoda(MainActivity a, String p) { return a.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    /** Pusty napis, gdy telefon nie ma Health Connect w systemie. */
    static String stan(MainActivity a) {
        if ("brak".equals(Kroki.stan(a))) return "";
        return "{\"tetno\":" + zgoda(a, TETNO) + ",\"sen\":" + zgoda(a, SEN) + "}";
    }

    static void sen(MainActivity a, int dni) {
        if (!zgoda(a, SEN)) return;
        Instant teraz = Instant.now();
        JSONArray out = new JSONArray();
        czytaj(a, SleepSessionRecord.class, teraz.minus(Duration.ofDays(Math.max(1, Math.min(29, dni)))), teraz, -1, r -> {
            long czuwanie = 0;
            for (SleepSessionRecord.Stage s : r.getStages()) {
                int t = s.getType();
                if (t == 1 || t == 3 || t == 7) czuwanie += s.getEndTime().toEpochMilli() - s.getStartTime().toEpochMilli();
            }
            try {
                out.put(new JSONObject().put("s", r.getStartTime().toEpochMilli()).put("e", r.getEndTime().toEpochMilli())
                    .put("w", czuwanie).put("p", zrodlo(r)));
            } catch (JSONException ignored) { }
        }, ok -> a.js("window.onSleep&&window.onSleep(" + (ok ? out : "null") + ")"));
    }

    /** Pomiary z czasu treningu, osobno dla każdego źródła. */
    static void tetno(MainActivity a, String id, long od, long doo) {
        if (!zgoda(a, TETNO) || id == null || !id.matches("[\\w-]{1,80}") || doo <= od || doo - od > 864e5) return;
        JSONObject out = new JSONObject();
        czytaj(a, HeartRateRecord.class, Instant.ofEpochMilli(od), Instant.ofEpochMilli(doo), -1, r -> {
            try {
                String p = zrodlo(r);
                JSONObject z = out.optJSONObject(p);
                if (z == null) out.put(p, z = new JSONObject().put("n", 0).put("sum", 0).put("max", 0));
                for (HeartRateRecord.HeartRateSample s : r.getSamples()) {
                    long t = s.getTime().toEpochMilli(), b = s.getBeatsPerMinute();
                    if (t < od || t > doo || b < 25 || b > 250) continue;
                    z.put("n", z.getLong("n") + 1).put("sum", z.getLong("sum") + b).put("max", Math.max(z.getLong("max"), b));
                }
            } catch (JSONException ignored) { }
        }, ok -> { if (ok) a.js("window.onHeart&&window.onHeart('" + id + "'," + out + ")"); });
    }

    private static String zrodlo(Record r) {
        String p = r.getMetadata().getDataOrigin().getPackageName();
        return p == null ? "" : p;
    }

    /** Czyta wszystkie strony wyników; koniec dostaje false przy błędzie. */
    private static <T extends Record> void czytaj(MainActivity a, Class<T> typ, Instant od, Instant doo, long strona,
            Consumer<T> kazdy, Consumer<Boolean> koniec) {
        try {
            ReadRecordsRequestUsingFilters.Builder<T> b = new ReadRecordsRequestUsingFilters.Builder<>(typ)
                .setTimeRangeFilter(new TimeInstantRangeFilter.Builder().setStartTime(od).setEndTime(doo).build()).setPageSize(1000);
            if (strona != -1) b.setPageToken(strona);
            a.getSystemService(HealthConnectManager.class).readRecords(b.build(), a.getMainExecutor(),
                new OutcomeReceiver<ReadRecordsResponse<T>, HealthConnectException>() {
                    @Override public void onResult(ReadRecordsResponse<T> w) {
                        for (T r : w.getRecords()) kazdy.accept(r);
                        long n = w.getNextPageToken();
                        if (n != -1 && n != strona && !w.getRecords().isEmpty()) czytaj(a, typ, od, doo, n, kazdy, koniec);
                        else koniec.accept(true);
                    }
                    @Override public void onError(HealthConnectException e) { koniec.accept(false); }
                });
        } catch (RuntimeException e) { koniec.accept(false); }
    }
}
