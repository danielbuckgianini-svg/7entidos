/*
 * Copyright 2020 Google Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package br.com.setentidos.app;

import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.os.Handler;
import android.os.Looper;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;



public class LauncherActivity
        extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    

    

    // 14/12 · etiqueta de origem (utm) da Google Play. Na 1a abertura depois de instalar, o app pergunta
    // a Play de qual link a pessoa veio (Install Referrer: o "&referrer=utm_source=...&utm_medium=...&utm_campaign=..."
    // que a pagina /baixar coloca no link da loja), guarda so essas 3 etiquetas e passa no endereco do app
    // (/app/?utm_source=...). Nada da pessoa: so a etiqueta. Espera a Play no maximo 2 s; sem resposta, abre sem etiqueta.
    private static final String PREFS = "7e_origem";
    private static final long ESPERA_PLAY_MS = 2000;
    private boolean mAbriu = false;

    private SharedPreferences prefs() { return getSharedPreferences(PREFS, MODE_PRIVATE); }

    @Override
    protected boolean shouldLaunchImmediately() {
        // ja perguntou a Play antes: abre na hora
        return prefs().getBoolean("perguntou", false);
    }

    private void abreUmaVez() {
        if (mAbriu || isFinishing()) return;
        mAbriu = true;
        launchTwa();
    }

    private void perguntaAPlay() {
        final Handler h = new Handler(Looper.getMainLooper());
        h.postDelayed(new Runnable() { public void run() {
            prefs().edit().putBoolean("perguntou", true).apply();
            abreUmaVez();
        } }, ESPERA_PLAY_MS);
        try {
            final com.android.installreferrer.api.InstallReferrerClient cliente =
                    com.android.installreferrer.api.InstallReferrerClient.newBuilder(this).build();
            cliente.startConnection(new com.android.installreferrer.api.InstallReferrerStateListener() {
                @Override
                public void onInstallReferrerSetupFinished(int codigo) {
                    String ref = "";
                    if (codigo == com.android.installreferrer.api.InstallReferrerClient.InstallReferrerResponse.OK) {
                        try { ref = cliente.getInstallReferrer().getInstallReferrer(); } catch (Exception e) { ref = ""; }
                    }
                    try { cliente.endConnection(); } catch (Exception e) { }
                    prefs().edit().putString("ref", ref == null ? "" : ref).putBoolean("perguntou", true).apply();
                    h.post(new Runnable() { public void run() { abreUmaVez(); } });
                }
                @Override
                public void onInstallReferrerServiceDisconnected() { }
            });
        } catch (Exception e) {
            prefs().edit().putBoolean("perguntou", true).apply();
            abreUmaVez();
        }
    }

    // so letras, numeros, "-", "_" e ".", no maximo 60 caracteres (igual a /baixar)
    private static String limpa(String v) {
        if (v == null) return "";
        String r = v.replaceAll("[^A-Za-z0-9_.-]+", "-").replaceAll("^-+|-+$", "");
        return r.length() > 60 ? r.substring(0, 60) : r;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!isFinishing() && !prefs().getBoolean("perguntou", false)) perguntaAPlay();
        // Setting an orientation crashes the app due to the transparent background on Android 8.0
        // Oreo and below. We only set the orientation on Oreo and above. This only affects the
        // splash screen and Chrome will still respect the orientation.
        // See https://github.com/GoogleChromeLabs/bubblewrap/issues/496 for details.
        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.O) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
        } else {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        }
    }

    // 03/12 · ponte site -> Firebase Analytics (fase1_iniciada / fase1_concluida). Ver PonteFirebase.java
    private PonteFirebase mPonte;

    private PonteFirebase ponte() {
        if (mPonte == null) mPonte = new PonteFirebase(this);
        return mPonte;
    }

    @Override
    protected androidx.browser.customtabs.CustomTabsCallback getCustomTabsCallback() {
        return ponte();
    }

    @Override
    protected com.google.androidbrowserhelper.trusted.TwaLauncher createTwaLauncher() {
        com.google.androidbrowserhelper.trusted.TwaLauncher l = super.createTwaLauncher();
        ponte().usarLauncher(l);
        return l;
    }

    @Override
    protected Uri getLaunchingUrl() {
        // Get the original launch Url.
        Uri uri = super.getLaunchingUrl();

        // 14/12 · passa a etiqueta da Play (se houver) para o app web, sem trocar uma etiqueta que ja venha no link
        try {
            String ref = prefs().getString("ref", "");
            if (uri != null && ref != null && ref.length() > 0 && uri.getQueryParameter("utm_source") == null) {
                Uri r = Uri.parse("https://x/?" + ref);
                Uri.Builder b = uri.buildUpon();
                boolean algum = false;
                for (String k : new String[] {"utm_source", "utm_medium", "utm_campaign"}) {
                    String v = limpa(r.getQueryParameter(k));
                    if (v.length() > 0) { b.appendQueryParameter(k, v); algum = true; }
                }
                if (algum) uri = b.build();
            }
        } catch (Exception e) { }

        return uri;
    }
}
