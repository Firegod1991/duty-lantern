package io.github.firegod1991.dutylantern;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "firegod1991.github.io";
    private static final String SCOPE = "/duty-lantern/";
    private static final String HOME = "https://" + HOST + SCOPE;
    private static final int PAPER = Color.rgb(247, 245, 237);
    private WebView browser;
    private LinearLayout banner;
    private volatile boolean bundled;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setBackgroundColor(PAPER);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            layout.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets system = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                int bottom = Math.max(system.bottom, insets.getInsets(WindowInsets.Type.ime()).bottom);
                view.setPadding(system.left, system.top, system.right, bottom);
                return insets;
            });
        } else {
            getWindow().setStatusBarColor(PAPER);
            getWindow().setNavigationBarColor(PAPER);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        banner = new LinearLayout(this);
        banner.setGravity(Gravity.CENTER_VERTICAL);
        banner.setPadding(12, 0, 12, 0);
        TextView offline = new TextView(this);
        offline.setText("Offline copy");
        banner.addView(offline, new LinearLayout.LayoutParams(0, -2, 1));
        Button retry = new Button(this);
        retry.setText("Check online");
        retry.setOnClickListener(view -> loadOnline());
        banner.addView(retry);
        banner.setVisibility(View.GONE);
        layout.addView(banner);

        browser = new WebView(this);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isAppUrl(url)) return false;
                if (request.isForMainFrame() && request.hasGesture()) openExternal(url);
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return bundled && "GET".equals(request.getMethod()) ? readBundled(request.getUrl()) : null;
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) loadBundled();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame() && error.getStatusCode() >= 500) loadBundled();
            }
        });
        layout.addView(browser, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(layout);
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController system = getWindow().getInsetsController();
            int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (system != null) system.setSystemBarsAppearance(light, light);
        }
        layout.requestApplyInsets();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        if (state == null || browser.restoreState(state) == null) loadOnline();
    }

    private void loadOnline() {
        bundled = false;
        banner.setVisibility(View.GONE);
        browser.loadUrl(HOME);
    }

    private void loadBundled() {
        if (bundled) return;
        bundled = true;
        banner.setVisibility(View.VISIBLE);
        browser.post(() -> browser.loadUrl(HOME));
    }

    private static boolean isAppUrl(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equalsIgnoreCase(uri.getHost()) &&
            (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null &&
            uri.getPath() != null && uri.getPath().startsWith(SCOPE);
    }

    private static String mime(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".woff2")) return "font/woff2";
        return null;
    }

    private WebResourceResponse readBundled(Uri url) {
        if (!isAppUrl(url)) return null;
        String name = url.getPath().substring(SCOPE.length());
        if (name.isEmpty()) name = "index.html";
        if (name.equals("sw.js") || !name.matches("[a-zA-Z0-9_.-]+(/[a-zA-Z0-9_.-]+)*")) return null;
        for (String part : name.split("/")) if (part.equals(".") || part.equals("..")) return null;
        String type = mime(name);
        if (type == null) return null;
        String encoding = type.startsWith("image/") || type.startsWith("font/") ? null : "UTF-8";
        try {
            return new WebResourceResponse(type, encoding, 200, "OK", Collections.singletonMap("Cache-Control", "no-store"),
                getAssets().open("site/" + name, AssetManager.ACCESS_STREAMING));
        } catch (IOException error) {
            return null;
        }
    }

    private void openExternal(Uri url) {
        if (!"https".equals(url.getScheme()) && !"tel".equals(url.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
        catch (ActivityNotFoundException error) { Toast.makeText(this, "Android couldn’t open this link.", Toast.LENGTH_SHORT).show(); }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        browser.saveState(state);
    }

    @Override public void onBackPressed() {
        navigateBack();
    }

    private void navigateBack() {
        if (browser.canGoBack()) browser.goBack();
        else finish();
    }
}
