package com.dune.sand;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** 沙丘 · 积沙成塔资产管理 —— 离线 WebView 壳。
 *  网页内嵌 assets/dune.html，完全离线可用；数据存 WebView localStorage（本机私有目录）。
 *  联网仅用于：金价行情接口 / 用户自配置的大模型轨道（拍照记账、AI 第二意见）。 */
public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private static final int REQ_FILE = 4701;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B0E17);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);              // localStorage：加密账本落盘
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false); // 声效：首次点击即触发（手势要求由页面处理）
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.addJavascriptInterface(new DuneBridge(), "DuneBridge"); // 行情壳桥：K 线走势直拉新浪
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                // 外部链接（无大模型/备份文档等）交给系统浏览器
                if (url != null && url.startsWith("file://")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                startActivityForResult(Intent.createChooser(i, "选择图片"), REQ_FILE);
                return true;
            }
        });
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String disposition, String mime, long len) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/dune.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE && fileCallback != null) {
            Uri[] out = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) out = new Uri[]{ data.getData() };
            fileCallback.onReceiveValue(out);
            fileCallback = null;
        } else super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) { web.goBack(); return true; }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /** JS 壳桥：网页同步拉取新浪行情文本（Java 端无 CORS 限制）。
     *  仅放行行情域名白名单（与本地代理一致），避免被当作通用抓取代理。
     *  JavascriptInterface 方法运行于 WebView 的 JavaBridge 线程，可同步联网。 */
    private static class DuneBridge {
        private static final String[] ALLOW_HOSTS = {"stock2.finance.sina.com.cn", "hq.sinajs.cn"};

        @JavascriptInterface
        public String fetchUrl(String url) {
            if (url == null || url.isEmpty()) return "";
            String host;
            try { host = Uri.parse(url).getHost(); } catch (Exception e) { host = null; }
            boolean ok = false;
            if (host != null) for (String h : ALLOW_HOSTS) if (h.equals(host)) { ok = true; break; }
            if (!ok) return "";
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(12000);
                c.setReadTimeout(12000);
                c.setRequestMethod("GET");
                c.setRequestProperty("Referer", "https://finance.sina.com.cn");
                c.setRequestProperty("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
                BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "utf-8"));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = r.readLine()) != null) sb.append(line).append('\n');
                r.close();
                return sb.toString();
            } catch (Exception e) {
                return "";
            } finally {
                if (c != null) c.disconnect();
            }
        }
    }
}
