package pl.mojtrener.app;

import android.content.pm.PackageManager;
import android.health.connect.AggregateRecordsGroupedByPeriodResponse;
import android.health.connect.AggregateRecordsRequest;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.LocalTimeRangeFilter;
import android.health.connect.datatypes.StepsRecord;
import android.os.Build;
import android.os.OutcomeReceiver;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import org.json.JSONException;
import org.json.JSONObject;

/** Kroki z Health Connect (tu zapisuje je też Samsung Health). Wbudowane w system od Androida 14. */
final class Kroki {
    static final String ZGODA = "android.permission.health.READ_STEPS";
    private Kroki() { }

    static String stan(MainActivity a) {
        if (Build.VERSION.SDK_INT < 34 || a.getSystemService(HealthConnectManager.class) == null) return "brak";
        return a.checkSelfPermission(ZGODA) == PackageManager.PERMISSION_GRANTED ? "ok" : "pytaj";
    }

    static void czytaj(MainActivity a, int dni) {
        if (!"ok".equals(stan(a))) return;
        LocalDate dzis = LocalDate.now();
        AggregateRecordsRequest<Long> r = new AggregateRecordsRequest.Builder<Long>(new LocalTimeRangeFilter.Builder()
            .setStartTime(dzis.minusDays(Math.max(1, Math.min(30, dni)) - 1).atStartOfDay())
            .setEndTime(dzis.plusDays(1).atStartOfDay()).build())
            .addAggregationType(StepsRecord.STEPS_COUNT_TOTAL).build();
        a.getSystemService(HealthConnectManager.class).aggregateGroupByPeriod(r, Period.ofDays(1), a.getMainExecutor(),
            new OutcomeReceiver<List<AggregateRecordsGroupedByPeriodResponse<Long>>, HealthConnectException>() {
                @Override public void onResult(List<AggregateRecordsGroupedByPeriodResponse<Long>> l) {
                    JSONObject o = new JSONObject();
                    try {
                        for (AggregateRecordsGroupedByPeriodResponse<Long> d : l) {
                            Long n = d.get(StepsRecord.STEPS_COUNT_TOTAL);
                            if (n != null && n > 0) o.put(d.getStartTime().toLocalDate().toString(), n.longValue());
                        }
                    } catch (JSONException ignored) { }
                    a.js("window.onSteps&&window.onSteps(" + o + ")");
                }
                @Override public void onError(HealthConnectException e) { a.js("window.onSteps&&window.onSteps(null)"); }
            });
    }
}
