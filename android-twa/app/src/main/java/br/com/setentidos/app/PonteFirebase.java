package br.com.setentidos.app;

import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.browser.customtabs.CustomTabsService;
import androidx.browser.customtabs.CustomTabsSession;

import com.google.androidbrowserhelper.trusted.QualityEnforcer;
import com.google.androidbrowserhelper.trusted.TwaLauncher;
import com.google.firebase.analytics.FirebaseAnalytics;

import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * 03/12 · Ponte entre o site (dentro do app) e o Firebase Analytics.
 *
 * O app e uma "casca" (TWA) que abre 7entidos.com.br/app/ no Chrome. A casca nao ve o que acontece
 * na pagina, entao a pagina avisa por postMessage (Chrome 115 ou mais novo) e a casca registra o
 * evento no Firebase, para o Google Ads saber quem abre o app e avanca na Fase 1.
 *
 * LGPD: so passam os NOMES da lista abaixo, sem nenhum dado junto (nada de nome, respostas,
 * sentimentos, e-mail ou texto digitado). Qualquer outra mensagem e ignorada.
 *
 * Herda do QualityEnforcer, que e o callback padrao do LauncherActivity, para nao perder o que ele faz.
 */
class PonteFirebase extends QualityEnforcer {
    private static final String TAG = "7e-ponte";
    private static final Uri ORIGEM = Uri.parse("https://7entidos.com.br");
    static final String OLA = "7e-ponte";
    private static final Set<String> EVENTOS =
            new HashSet<>(Arrays.asList("fase1_iniciada", "fase1_concluida",
                    /* 05/12: onde as pessoas desistem e quem volta (so o nome do evento) */
                    "compartilhou_resultado", "aviso_aceito", "aviso_recusado", "abriu_dia_2"));
    /* 05/12: uma tela da Fase 1 por evento: fase1_tela_1, fase1_tela_2, ... (so numeros, nada da pessoa) */
    private static final java.util.regex.Pattern TELA_F1 = java.util.regex.Pattern.compile("^fase1_tela_[0-9]{1,2}$");

    private final Context mContexto;
    private TwaLauncher mLauncher;
    private boolean mValidado = false;
    private boolean mPediuValidacao = false;

    PonteFirebase(Context contexto) {
        mContexto = contexto.getApplicationContext();
    }

    void usarLauncher(TwaLauncher launcher) {
        mLauncher = launcher;
    }

    /** A sessao fica guardada dentro do TwaLauncher (campo privado). Procura pelo TIPO, porque o
     *  nome do campo muda quando o app e compactado (R8). Se nao achar, a ponte so nao liga. */
    @Nullable
    private CustomTabsSession sessao() {
        if (mLauncher == null) return null;
        try {
            for (Field f : TwaLauncher.class.getDeclaredFields()) {
                if (CustomTabsSession.class.isAssignableFrom(f.getType())) {
                    f.setAccessible(true);
                    return (CustomTabsSession) f.get(mLauncher);
                }
            }
        } catch (Throwable e) {
            Log.w(TAG, "Sem sessao", e);
        }
        return null;
    }

    private void pedeCanal() {
        CustomTabsSession s = sessao();
        if (s == null) return;
        try {
            s.requestPostMessageChannel(ORIGEM, ORIGEM, new Bundle());
        } catch (Throwable e) {
            Log.w(TAG, "Canal recusado", e);
        }
    }

    @Override
    public void onNavigationEvent(int navigationEvent, @Nullable Bundle extras) {
        super.onNavigationEvent(navigationEvent, extras);
        if (navigationEvent != NAVIGATION_FINISHED) return;
        if (mValidado) { pedeCanal(); return; }
        if (mPediuValidacao) return;
        CustomTabsSession s = sessao();
        if (s == null) return;
        mPediuValidacao = true;
        try {
            s.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, ORIGEM, null);
        } catch (Throwable e) {
            Log.w(TAG, "Validacao falhou", e);
        }
    }

    @Override
    public void onRelationshipValidationResult(int relation, @NonNull Uri requestedOrigin,
                                               boolean result, @Nullable Bundle extras) {
        super.onRelationshipValidationResult(relation, requestedOrigin, result, extras);
        mValidado = result;
        Log.d(TAG, "Validacao: " + result);
        if (result) pedeCanal();
    }

    @Override
    public void onMessageChannelReady(@Nullable Bundle extras) {
        super.onMessageChannelReady(extras);
        CustomTabsSession s = sessao();
        if (s == null) return;
        try {
            s.postMessage(OLA, null);   /* a pagina recebe a "porta" junto com esta mensagem */
        } catch (Throwable e) {
            Log.w(TAG, "postMessage falhou", e);
        }
    }

    @Override
    public void onPostMessage(@NonNull String message, @Nullable Bundle extras) {
        super.onPostMessage(message, extras);
        if (!EVENTOS.contains(message) && !TELA_F1.matcher(message).matches()) return;   /* so os nomes da lista, nada mais */
        try {
            FirebaseAnalytics.getInstance(mContexto).logEvent(message, null);
            Log.d(TAG, "Evento: " + message);
        } catch (Throwable e) {
            Log.w(TAG, "Firebase indisponivel", e);   /* app montado sem o google-services.json */
        }
    }
}
