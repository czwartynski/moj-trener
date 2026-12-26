package pl.mojtrener.app;

import android.accounts.Account;
import android.accounts.AccountManager;
import android.accounts.AccountManagerCallback;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONObject;

/** Zwykłe logowanie Google: system pokazuje konta i daje jednorazowe potwierdzenie tożsamości dla naszego serwera. */
final class Google {
    private final MainActivity act;
    private final AccountManager am;
    private String klient = "", stary = "";

    Google(MainActivity a) { act = a; am = AccountManager.get(a); }

    // Wątek UI
    void zaloguj(String klientWeb, String zuzyty) {
        if (!klientWeb.matches("[\\w-]+\\.apps\\.googleusercontent\\.com")) { oddaj(null, "Logowanie Google nie jest jeszcze włączone."); return; }
        klient = klientWeb;
        stary = zuzyty == null ? "" : zuzyty;
        try {
            act.startActivityForResult(AccountManager.newChooseAccountIntent(null, null, new String[]{"com.google"},
                null, null, null, null), MainActivity.REQ_KONTO);
        } catch (RuntimeException e) { oddaj(null, "Ten telefon nie obsługuje kont Google."); }
    }

    void wybrano(boolean ok, Intent d) {
        String k = ok && d != null ? d.getStringExtra(AccountManager.KEY_ACCOUNT_NAME) : null;
        if (k == null) { oddaj(null, "Nie wybrano konta."); return; }
        AccountManagerCallback<Bundle> cb = f -> {
            try {
                String t = f.getResult().getString(AccountManager.KEY_AUTHTOKEN);
                oddaj(t, t == null ? "Google nie potwierdził logowania." : null);
            } catch (Exception e) {
                oddaj(null, "Google odmówił logowania. Sprawdź nazwę pakietu i odcisk SHA-1 w kliencie Android.");
            }
        };
        try {
            if (!stary.isEmpty()) am.invalidateAuthToken("com.google", stary);
            am.getAuthToken(new Account(k, "com.google"), "audience:server:client_id:" + klient, null, act, cb,
                new Handler(Looper.getMainLooper()));
        } catch (RuntimeException e) { oddaj(null, "Brak dostępu do konta Google."); }
    }

    private void oddaj(String t, String blad) {
        act.js("window.onGoogleToken&&window.onGoogleToken(" + (t == null ? "null" : JSONObject.quote(t)) + ","
            + (blad == null ? "null" : JSONObject.quote(blad)) + ")");
    }
}
