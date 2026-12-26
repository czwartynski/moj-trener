package pl.mojtrener.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Odbiera wynik PackageInstaller. Nieeksportowany, więc obca aplikacja nie podstawi własnego Intent. */
public class InstallReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        MainActivity a = MainActivity.current;
        if (a != null) a.updater.onStatus(i);
    }
}
