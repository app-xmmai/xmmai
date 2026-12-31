package com.xmmai.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;

/* A WebView around the XMM AI web app, so it updates whenever the site does. */
public class MainActivity extends Activity {
    static final String HOME = "https://www.xmm-ai.com/login";
    private WebView web;
    private ValueCallback<Uri[]> files;
    private PermissionRequest mic;
    private GeolocationPermissions.Callback geo;
    private String geoOrigin;

    static boolean ours(String host) {
        return host != null && (host.equals("xmm-ai.com") || host.endsWith(".xmm-ai.com"));
    }

    private void external(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(26, 26, 26));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setGeolocationEnabled(true);
        s.setUserAgentString(s.getUserAgentString() + " XMMAndroid");
        CookieManager.getInstance().setAcceptCookie(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                String h = u.getHost();
                if ("https".equals(u.getScheme()) && ours(h) && "/login".equals(u.getPath()))
                    getPreferences(MODE_PRIVATE).edit().putBoolean("seen", true).apply();
                if ("https".equals(u.getScheme()) && (ours(h) || (h != null && (h.endsWith(".supabase.co")
                        || h.equals("github.com") || h.equals("accounts.google.com"))))) return false;
                external(u);
                return true;
            }
            @Override public void onReceivedError(WebView v, int code, String text, String url) {
                if (!url.equals(v.getUrl())) return;
                v.loadDataWithBaseURL(null, "<body style='background:#1a1a1a;color:#eee;font:18px sans-serif;text-align:center;padding-top:40vh'>"
                        + "No connection<br><br><a style='color:#8ab4f8' href='" + HOME + "'>Try again</a></body>", "text/html", "utf-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (files != null) files.onReceiveValue(null);
                files = cb;
                try { startActivityForResult(p.createIntent(), 1); }
                catch (Exception e) { files = null; return false; }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!ours(Uri.parse(origin).getHost())) { cb.invoke(origin, false, false); return; }
                if (checkSelfPermission("android.permission.ACCESS_FINE_LOCATION") == PackageManager.PERMISSION_GRANTED) { cb.invoke(origin, true, false); return; }
                geo = cb; geoOrigin = origin;
                requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION"}, 3);
            }
            @Override public void onPermissionRequest(final PermissionRequest r) {
                boolean audio = false;
                for (String x : r.getResources()) if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) audio = true;
                if (!audio || !ours(r.getOrigin().getHost())) { r.deny(); return; }
                mic = r;
                if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission("android.permission.RECORD_AUDIO") != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, 2);
                else grantMic();
            }
        });
        web.setDownloadListener(new DownloadListener() {
            @Override public void onDownloadStart(String url, String ua, String cd, String type, long size) {
                if (url.startsWith("http")) external(Uri.parse(url));
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(getPreferences(MODE_PRIVATE).getBoolean("seen", false) ? HOME : "file:///android_asset/welcome/index.html");
    }

    private void grantMic() {
        if (mic != null) mic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        mic = null;
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] result) {
        if (code == 3) {
            boolean ok = false;
            for (int r : result) if (r == PackageManager.PERMISSION_GRANTED) ok = true;
            if (geo != null) geo.invoke(geoOrigin, ok, false);
            geo = null;
            return;
        }
        if (result.length > 0 && result[0] == PackageManager.PERMISSION_GRANTED) grantMic();
        else if (mic != null) { mic.deny(); mic = null; }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (code == 1 && files != null) {
            files.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            files = null;
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
