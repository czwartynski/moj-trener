package pl.mojtrener.app;

import android.content.Context;
import android.content.pm.PackageManager;
import android.health.connect.AggregateRecordsGroupedByPeriodResponse;
import android.health.connect.AggregateRecordsRequest;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.LocalTimeRangeFilter;
import android.health.connect.datatypes.DataOrigin;
import android.health.connect.datatypes.StepsRecord;
import android.os.Build;
import android.os.OutcomeReceiver;
import java.time.LocalDate;
import java.time.Period;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;

/** Kroki z Health Connect (tu zapisuje je też Samsung Health). Wbudowane w system od Androida 14. */
final class Kroki {
    static final String ZGODA = "android.permission.health.READ_STEPS";
    static final String ZGODA_TLO = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND";
    private static final String SAMSUNG = "com.sec.android.app.shealth";
    private Kroki() { }

    static String stan(Context a) {
        if (Build.VERSION.SDK_INT < 34 || a.getSystemService(HealthConnectManager.class) == null) return "brak";
        return a.checkSelfPermission(ZGODA) == PackageManager.PERMISSION_GRANTED ? "ok" : "pytaj";
    }

    /** Osobna zgoda na odczyt przy zamkniętej aplikacji, potrzebna widżetowi; starsze systemy jej nie mają. */
    static String stanTla(Context a) {
        if (!"ok".equals(stan(a)) || Build.VERSION.SDK_INT < 35) return "brak";
        return a.checkSelfPermission(ZGODA_TLO) == PackageManager.PERMISSION_GRANTED ? "ok" : "pytaj";
    }

    /** Dzisiejsze kroki według tej samej zasady co na stronie: Samsung Health, a bez niego największe pojedyncze źródło. */
    static void dzis(Context a, Consumer<Long> wynik) {
        String d = LocalDate.now().toString();
        pytaj(a, 1, SAMSUNG, null, s -> {
            long n = s == null ? 0 : s.optLong(d);
            if (n > 0) { wynik.accept(n); return; }
            Set<String> zrodla = new LinkedHashSet<>();
            pytaj(a, 1, null, zrodla, suma -> {
                if (suma == null || zrodla.isEmpty()) { wynik.accept(0L); return; }
                long[] naj = {0};
                int[] czeka = {zrodla.size()};
                for (String p : zrodla.toArray(new String[0])) pytaj(a, 1, p, null, o -> {
                    if (o != null) naj[0] = Math.max(naj[0], o.optLong(d));
                    if (--czeka[0] == 0) wynik.accept(naj[0]);
                });
            });
        });
    }

    /** Suma z Health Connect oraz osobno każde źródło, bo suma zależy od kolejności źródeł ustawionej w telefonie. */
    static void czytaj(MainActivity a, int dni) {
        if (!"ok".equals(stan(a))) return;
        Set<String> zrodla = new LinkedHashSet<>();
        zrodla.add(SAMSUNG);
        pytaj(a, dni, null, zrodla, suma -> {
            if (suma == null) { a.js("window.onSteps&&window.onSteps(null)"); return; }
            JSONObject osobno = new JSONObject();
            int[] czeka = {zrodla.size()};
            for (String pakiet : zrodla.toArray(new String[0])) pytaj(a, dni, pakiet, null, o -> {
                try { if (o != null && o.length() > 0) osobno.put(pakiet, o); } catch (JSONException ignored) { }
                if (--czeka[0] == 0) a.js("window.onSteps&&window.onSteps(" + suma + "," + osobno + ")");
            });
        });
    }

    /** Wyniki wracają w wątku UI. null oznacza błąd odczytu. */
    private static void pytaj(Context a, int dni, String pakiet, Set<String> zrodla, Consumer<JSONObject> wynik) {
        LocalDate dzis = LocalDate.now();
        AggregateRecordsRequest.Builder<Long> b = new AggregateRecordsRequest.Builder<Long>(new LocalTimeRangeFilter.Builder()
            .setStartTime(dzis.minusDays(Math.max(1, Math.min(30, dni)) - 1).atStartOfDay())
            .setEndTime(dzis.plusDays(1).atStartOfDay()).build())
            .addAggregationType(StepsRecord.STEPS_COUNT_TOTAL);
        if (pakiet != null) b.addDataOriginsFilter(new DataOrigin.Builder().setPackageName(pakiet).build());
        try {
            a.getSystemService(HealthConnectManager.class).aggregateGroupByPeriod(b.build(), Period.ofDays(1), a.getMainExecutor(),
                new OutcomeReceiver<List<AggregateRecordsGroupedByPeriodResponse<Long>>, HealthConnectException>() {
                    @Override public void onResult(List<AggregateRecordsGroupedByPeriodResponse<Long>> l) {
                        JSONObject o = new JSONObject();
                        try {
                            for (AggregateRecordsGroupedByPeriodResponse<Long> d : l) {
                                Long n = d.get(StepsRecord.STEPS_COUNT_TOTAL);
                                if (n != null && n > 0) o.put(d.getStartTime().toLocalDate().toString(), n.longValue());
                                if (zrodla != null) for (DataOrigin z : d.getDataOrigins(StepsRecord.STEPS_COUNT_TOTAL))
                                    if (z.getPackageName() != null && zrodla.size() < 8) zrodla.add(z.getPackageName());
                            }
                        } catch (JSONException ignored) { }
                        wynik.accept(o);
                    }
                    @Override public void onError(HealthConnectException e) { wynik.accept(null); }
                });
        } catch (RuntimeException e) { wynik.accept(null); }
    }
}
