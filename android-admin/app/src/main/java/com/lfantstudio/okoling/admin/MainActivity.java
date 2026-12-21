package com.lfantstudio.okoling.admin;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// Okoling Admin: az admin oldalt (GitHub Pages) nyitja meg egy WebView-ban. A jelszó a WebView saját tárolójában marad.
public class MainActivity extends Activity {
    static final String URL = "https://elefantistvan-creator.github.io/oko-lang/admin/";
    WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.parseColor("#0f1720"));
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0f1720"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);   // mindig a friss admin oldal
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(URL)) return false;
                startActivity(new Intent(Intent.ACTION_VIEW, u));   // minden más link a böngészőben nyílik
                return true;
            }
        });
        setContentView(web);
        if (b != null) web.restoreState(b); else web.loadUrl(URL);
    }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override public void onBackPressed() {
        // az admin oldal „←” gombját nyomja meg, ha van; különben kilép
        web.evaluateJavascript("(function(){var b=document.getElementById('back');if(b&&b.style.visibility!=='hidden'){b.click();return 1}return 0})()",
            v -> { if (!"1".equals(v)) finish(); });
    }
}
