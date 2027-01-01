package pl.mojtrener.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Widżet: kroki, dzisiejszy trening i przycisk „Zacznij”. Dane zapisuje strona przy każdej zmianie. */
public class Widzet extends AppWidgetProvider {
    static final String START = "pl.mojtrener.app.START";

    private static SharedPreferences pamiec(Context c) { return c.getSharedPreferences("widzet", Context.MODE_PRIVATE); }

    static void zapisz(Context c, String json) {
        if (json == null || json.length() > 20000) return;
        pamiec(c).edit().putString("d", json).apply();
        rysuj(c, 0);
    }

    static boolean dodaj(Context c) {
        AppWidgetManager m = c.getSystemService(AppWidgetManager.class);
        return m != null && m.isRequestPinAppWidgetSupported()
            && m.requestPinAppWidget(new ComponentName(c, Widzet.class), null, null);
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        rysuj(c, 0);
        if (!"ok".equals(Kroki.stanTla(c))) return;
        PendingResult w = goAsync();
        try {
            Kroki.dzis(c, n -> {
                try { if (n > 0) rysuj(c, n); } finally { w.finish(); }
            });
        } catch (RuntimeException e) { w.finish(); }
    }

    /** kroki: świeży odczyt w tle albo 0; liczy się większa liczba, także wpisana ręcznie w aplikacji. */
    private static void rysuj(Context c, long kroki) {
        AppWidgetManager m = c.getSystemService(AppWidgetManager.class);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, Widzet.class));
        if (ids.length == 0) return;
        String dzis = LocalDate.now().toString(), plan = "";
        long cel = 8000;
        boolean zrobione = false;
        try {
            JSONObject d = new JSONObject(pamiec(c).getString("d", "{}"));
            if (dzis.equals(d.optString("day"))) kroki = Math.max(kroki, d.optLong("steps"));
            cel = Math.max(1, d.optLong("goal", cel));
            JSONObject p = d.optJSONObject("plan");
            if (p != null) plan = p.optString(dzis, "");
            JSONArray z = d.optJSONArray("done");
            for (int i = 0; z != null && i < z.length(); i++) zrobione |= dzis.equals(z.optString(i));
        } catch (JSONException ignored) { }
        NumberFormat f = NumberFormat.getIntegerInstance(new Locale("pl", "PL"));
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widzet);
        v.setTextViewText(R.id.kroki, kroki > 0 ? f.format(kroki) : "–");
        v.setTextViewText(R.id.cel, "z " + f.format(cel) + " kroków");
        v.setProgressBar(R.id.pasek, 100, (int) Math.min(100, kroki * 100 / cel), false);
        v.setTextViewText(R.id.trening, zrobione ? "Trening zrobiony" : plan.isEmpty() ? "Dziś bez treningu" : plan);
        v.setViewVisibility(R.id.start, zrobione || plan.isEmpty() ? View.GONE : View.VISIBLE);
        v.setOnClickPendingIntent(R.id.tlo, otworz(c, Intent.ACTION_MAIN, 1));
        v.setOnClickPendingIntent(R.id.start, otworz(c, START, 2));
        m.updateAppWidget(ids, v);
    }

    private static PendingIntent otworz(Context c, String akcja, int nr) {
        Intent i = new Intent(akcja).setClass(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, nr, i, PendingIntent.FLAG_UPDATE_CURRENT
            | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }
}
