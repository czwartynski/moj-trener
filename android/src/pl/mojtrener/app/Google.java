package pl.mojtrener.app;

import android.accounts.Account;
import android.accounts.AccountManager;
import android.accounts.AccountManagerCallback;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONObject;

/** Token do ukrytego folderu tej aplikacji na Dysku Google. Hasło i konto obsługuje system. */
final class Google {
    private static final String ZAKRES = "oauth2:https://www.googleapis.com/auth/drive.appdata";
    private final MainActivity act;
    private final AccountManager am;

    Google(MainActivity a) { act = a; am = AccountManager.get(a); }

    private SharedPreferences pamiec() { return act.getSharedPreferences("google", MainActivity.MODE_PRIVATE); }

    // Wątek UI
    void token(boolean pytaj, String stary) {
        if (stary != null && !stary.isEmpty()) am.invalidateAuthToken("com.google", stary);
        String k = pamiec().getString("konto", null);
        if (k != null) { pobierz(k, pytaj); return; }
        if (!pytaj) { oddaj(null, "brak"); return; }
        try {
            act.startActivityForResult(AccountManager.newChooseAccountIntent(null, null, new String[]{"com.google"},
                null, null, null, null), MainActivity.REQ_KONTO);
        } catch (RuntimeException e) { oddaj(null, "Ten telefon nie ma konta Google."); }
    }

    void wybrano(boolean ok, Intent d) {
        String k = ok && d != null ? d.getStringExtra(AccountManager.KEY_ACCOUNT_NAME) : null;
        if (k == null) { oddaj(null, "Nie wybrano konta."); return; }
        pamiec().edit().putString("konto", k).apply();
        pobierz(k, true);
    }

    void zapomnij() { pamiec().edit().clear().apply(); }

    private void pobierz(String konto, boolean pytaj) {
        AccountManagerCallback<Bundle> cb = f -> {
            try {
                String t = f.getResult().getString(AccountManager.KEY_AUTHTOKEN);
                oddaj(t, t == null ? "zgoda" : null);
            } catch (Exception e) { oddaj(null, "Google odmówił logowania. Spróbuj ponownie."); }
        };
        Handler h = new Handler(Looper.getMainLooper());
        Account a = new Account(konto, "com.google");
        try {
            if (pytaj) am.getAuthToken(a, ZAKRES, null, act, cb, h);
            else am.getAuthToken(a, ZAKRES, null, false, cb, h);
        } catch (RuntimeException e) { oddaj(null, "Brak dostępu do konta Google."); }
    }

    private void oddaj(String t, String blad) {
        act.js("window.onGoogleToken&&window.onGoogleToken(" + (t == null ? "null" : JSONObject.quote(t)) + ","
            + (blad == null ? "null" : JSONObject.quote(blad)) + ")");
    }
}
