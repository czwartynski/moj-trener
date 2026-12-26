package pl.mojtrener.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Lista przypomnień [{at,title,text}] przychodzi ze strony; budzimy się tylko na najbliższe. */
public final class Przypomnienia extends BroadcastReceiver {
    static final String KANAL = "trening", KANAL_AKT = "aktualizacje";

    @Override public void onReceive(Context c, Intent i) { // własny alarm, start telefonu, aktualizacja, zmiana czasu
        pokazZalegle(c);
        zaplanuj(c);
        pilnujWersji(c);
    }

    private static SharedPreferences pamiec(Context c) { return c.getSharedPreferences("przypomnienia", Context.MODE_PRIVATE); }

    private static JSONArray lista(Context c) {
        try { return new JSONArray(pamiec(c).getString("lista", "[]")); } catch (JSONException e) { return new JSONArray(); }
    }

    static synchronized void ustaw(Context c, String json) {
        try {
            JSONArray in = new JSONArray(json), out = new JSONArray();
            for (int i = 0; i < Math.min(200, in.length()); i++) {
                JSONObject o = in.getJSONObject(i);
                if (o.getLong("at") > System.currentTimeMillis()) out.put(o);
            }
            pamiec(c).edit().putString("lista", out.toString()).commit();
        } catch (JSONException e) { return; }
        zaplanuj(c);
    }

    private static synchronized void pokazZalegle(Context c) {
        long t = System.currentTimeMillis();
        JSONArray l = lista(c), out = new JSONArray();
        for (int i = 0; i < l.length(); i++) {
            JSONObject o = l.optJSONObject(i);
            if (o == null) continue;
            long at = o.optLong("at");
            if (at > t + 30000) out.put(o);
            else if (at > t - 3 * 3600000L) pokaz(c, KANAL, o.optString("title").hashCode(), o.optString("title"), o.optString("text"));
        }
        pamiec(c).edit().putString("lista", out.toString()).commit();
    }

    private static void zaplanuj(Context c) {
        JSONArray l = lista(c);
        long next = Long.MAX_VALUE;
        for (int i = 0; i < l.length(); i++) next = Math.min(next, l.optJSONObject(i).optLong("at", Long.MAX_VALUE));
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Przypomnienia.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        a.cancel(p);
        if (next != Long.MAX_VALUE) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, p);
    }

    static void pokaz(Context c, String kanal, int id, String tytul, String tekst) {
        NotificationManager n = c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel(kanal, kanal.equals(KANAL) ? "Przypomnienia" : "Nowe wersje",
            NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent p = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
        n.notify(id, new Notification.Builder(c, kanal).setSmallIcon(R.drawable.ic_mono).setColor(0xffff5a36)
            .setContentTitle(tytul).setContentText(tekst).setStyle(new Notification.BigTextStyle().bigText(tekst))
            .setContentIntent(p).setAutoCancel(true).build());
    }

    static void pilnujWersji(Context c) {
        JobScheduler s = c.getSystemService(JobScheduler.class);
        if (s.getPendingJob(7) == null)
            s.schedule(new JobInfo.Builder(7, new ComponentName(c, NowaWersja.class)).setPersisted(true)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(12 * 3600000L).build());
    }
}
