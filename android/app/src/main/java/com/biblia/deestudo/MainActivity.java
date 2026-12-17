package com.biblia.deestudo;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private final BroadcastReceiver mediaReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (intent == null) {
                return;
            }

            String action = intent.getAction();
            if (action == null) {
                return;
            }

            // Estado real da reprodução no serviço nativo.
            if (MediaNotificationService.EVENT_PLAYBACK_STATE.equals(action)) {
                boolean playing = intent.getBooleanExtra(MediaNotificationService.EXTRA_PLAYING, false);
                String sessionId = intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID);
                dispatchToWebWithPlaybackState("media-notification-playback-state", playing, sessionId);
                return;
            }

            // Avisos vindos do motor de narração nativo (rodando no serviço)
            if (MediaNotificationService.EVENT_VERSE_CHANGED.equals(action)) {
                int verseIndex = intent.getIntExtra(MediaNotificationService.EXTRA_VERSE_INDEX, 0);
                dispatchToWebWithVerse("media-notification-verse-changed", verseIndex);
                return;
            }

            if (MediaNotificationService.EVENT_STUDY_SEGMENT_CHANGED.equals(action)) {
                dispatchToWebWithStudySegment(intent);
                return;
            }

            if (MediaNotificationService.EVENT_STUDY_ITEM_CHANGED.equals(action)) {
                dispatchToWebWithStudyItem(intent);
                return;
            }

            if (MediaNotificationService.EVENT_STUDY_ERROR.equals(action)) {
                dispatchToWebWithStudyError(intent);
                return;
            }

            if (MediaNotificationService.EVENT_STUDY_QUEUE_COMPLETE.equals(action)) {
                dispatchToWebWithSessionId(
                        "media-notification-study-queue-complete",
                        intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID)
                );
                return;
            }

            if (MediaNotificationService.EVENT_REQUEST_PREV_STUDY.equals(action)) {
                dispatchToWebWithSessionId(
                        "media-notification-study-previous",
                        intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID)
                );
                return;
            }

            if (MediaNotificationService.EVENT_REQUEST_NEXT_STUDY.equals(action)) {
                dispatchToWebWithSessionId(
                        "media-notification-study-next",
                        intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID)
                );
                return;
            }

            if (MediaNotificationService.EVENT_REQUEST_PLAY_STUDY.equals(action)) {
                dispatchToWebWithSessionId(
                        "media-notification-study-play",
                        intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID)
                );
                return;
            }

            if (MediaNotificationService.EVENT_STUDY_STOPPED.equals(action)) {
                dispatchToWebWithSessionId(
                        "media-notification-study-stopped",
                        intent.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID)
                );
                return;
            }

            if (MediaNotificationService.EVENT_RATE_CHANGED.equals(action)) {
                int centesimos = intent.getIntExtra(MediaNotificationService.EXTRA_VERSE_INDEX, 0);
                dispatchToWebWithVerse("media-notification-rate-changed", centesimos);
                return;
            }

            if (MediaNotificationService.EVENT_CHAPTER_COMPLETE.equals(action)) {
                dispatchToWeb("media-notification-chapter-complete");
                return;
            }

            if (MediaNotificationService.EVENT_REQUEST_PREV_CHAPTER.equals(action)) {
                dispatchToWeb("media-notification-prev-chapter");
                return;
            }

            if (MediaNotificationService.EVENT_REQUEST_NEXT_CHAPTER.equals(action)) {
                dispatchToWeb("media-notification-next-chapter");
                return;
            }

            // Botões da notificação (mantidos para compatibilidade)
            if (MediaNotificationService.ACTION_PLAY.equals(action)) {
                dispatchToWeb("media-notification-play");
                return;
            }

            if (MediaNotificationService.ACTION_PAUSE.equals(action)) {
                dispatchToWeb("media-notification-pause");
                return;
            }

            if (MediaNotificationService.ACTION_PREV.equals(action)) {
                dispatchToWeb("media-notification-prev");
                return;
            }

            if (MediaNotificationService.ACTION_NEXT.equals(action)) {
                dispatchToWeb("media-notification-next");
                return;
            }

            if (MediaNotificationService.ACTION_STOP.equals(action)) {
                dispatchToWeb("media-notification-stop");
            }
        }
    };

    private void dispatchToWeb(final String eventName) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) {
                    Log.w("BIBLIA_MEDIA", "WebView indisponível para evento: " + eventName);
                    return;
                }

                String javascript =
                        "window.dispatchEvent(new CustomEvent('" + eventName + "'));";

                getBridge().getWebView().evaluateJavascript(javascript, null);
            }
        });
    }

    private void dispatchToWebWithVerse(final String eventName, final int verseIndex) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) {
                    return;
                }

                String javascript =
                        "window.dispatchEvent(new CustomEvent('" + eventName
                        + "', { detail: { verseIndex: " + verseIndex + " } }));";

                getBridge().getWebView().evaluateJavascript(javascript, null);
            }
        });
    }

    private void dispatchToWebWithStudySegment(
            final Intent data
    ) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) return;
                String javascript = "window.dispatchEvent(new CustomEvent('media-notification-study-segment-changed', { detail: {"
                        + "verseIndex:" + data.getIntExtra(MediaNotificationService.EXTRA_VERSE_INDEX, 0)
                        + ", itemIndex:" + data.getIntExtra(MediaNotificationService.EXTRA_STUDY_ORDINAL, -1)
                        + ", sessionId:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID))
                        + ", studyKey:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_KEY))
                        + ", title:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_TITLE))
                        + ", subtitle:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_REFERENCE))
                        + ", text:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_SEGMENT_TEXT))
                        + ", target:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_SEGMENT_TARGET))
                        + "} }));";
                getBridge().getWebView().evaluateJavascript(javascript, null);
            }
        });
    }

    private void dispatchToWebWithStudyItem(final Intent data) {
        runOnUiThread(() -> {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            String javascript = "window.dispatchEvent(new CustomEvent('media-notification-study-item-changed', { detail: {"
                    + "itemIndex:" + data.getIntExtra(MediaNotificationService.EXTRA_STUDY_ORDINAL, -1)
                    + ", sessionId:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID))
                    + ", studyKey:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_KEY))
                    + ", title:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_TITLE))
                    + ", subtitle:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_STUDY_REFERENCE))
                    + "} }));";
            getBridge().getWebView().evaluateJavascript(javascript, null);
        });
    }

    private void dispatchToWebWithStudyError(final Intent data) {
        runOnUiThread(() -> {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            String javascript = "window.dispatchEvent(new CustomEvent('media-notification-study-error', { detail: {"
                    + "sessionId:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_SESSION_ID))
                    + ", message:" + quote(data.getStringExtra(MediaNotificationService.EXTRA_ERROR_MESSAGE))
                    + "} }));";
            getBridge().getWebView().evaluateJavascript(javascript, null);
        });
    }

    private static String quote(String value) {
        return org.json.JSONObject.quote(value == null ? "" : value);
    }

    private void dispatchToWebWithSessionId(final String eventName, final String sessionId) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) return;
                String safeSessionId = org.json.JSONObject.quote(sessionId == null ? "" : sessionId);
                String javascript = "window.dispatchEvent(new CustomEvent('" + eventName
                        + "', { detail: { sessionId: " + safeSessionId + " } }));";
                getBridge().getWebView().evaluateJavascript(javascript, null);
            }
        });
    }

    private void dispatchToWebWithPlaybackState(
            final String eventName,
            final boolean playing,
            final String sessionId
    ) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) return;
                String safeSessionId = org.json.JSONObject.quote(sessionId == null ? "" : sessionId);
                String javascript = "window.dispatchEvent(new CustomEvent(\'" + eventName
                        + "\', { detail: { playing: " + playing
                        + ", sessionId: " + safeSessionId + " } }));";
                getBridge().getWebView().evaluateJavascript(javascript, null);
            }
        });
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MediaNotificationPlugin.class);
        registerPlugin(FileSaverPlugin.class);

        super.onCreate(savedInstanceState);

        // Android 13+: solicita permissão de notificações na primeira abertura.
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(
                        Manifest.permission.POST_NOTIFICATIONS
                ) != PackageManager.PERMISSION_GRANTED) {

            requestPermissions(
                    new String[]{
                            Manifest.permission.POST_NOTIFICATIONS
                    },
                    1001
            );
        }

        IntentFilter filter = new IntentFilter();
        filter.addAction(MediaNotificationService.ACTION_PLAY);
        filter.addAction(MediaNotificationService.ACTION_PAUSE);
        filter.addAction(MediaNotificationService.ACTION_PREV);
        filter.addAction(MediaNotificationService.ACTION_NEXT);
        filter.addAction(MediaNotificationService.ACTION_STOP);
        filter.addAction(MediaNotificationService.EVENT_VERSE_CHANGED);
        filter.addAction(MediaNotificationService.EVENT_STUDY_SEGMENT_CHANGED);
        filter.addAction(MediaNotificationService.EVENT_STUDY_ITEM_CHANGED);
        filter.addAction(MediaNotificationService.EVENT_STUDY_ERROR);
        filter.addAction(MediaNotificationService.EVENT_STUDY_QUEUE_COMPLETE);
        filter.addAction(MediaNotificationService.EVENT_REQUEST_PREV_STUDY);
        filter.addAction(MediaNotificationService.EVENT_REQUEST_NEXT_STUDY);
        filter.addAction(MediaNotificationService.EVENT_REQUEST_PLAY_STUDY);
        filter.addAction(MediaNotificationService.EVENT_STUDY_STOPPED);
        filter.addAction(MediaNotificationService.EVENT_PLAYBACK_STATE);
        filter.addAction(MediaNotificationService.EVENT_CHAPTER_COMPLETE);
        filter.addAction(MediaNotificationService.EVENT_RATE_CHANGED);
        filter.addAction(MediaNotificationService.EVENT_REQUEST_PREV_CHAPTER);
        filter.addAction(MediaNotificationService.EVENT_REQUEST_NEXT_CHAPTER);

        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(mediaReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(mediaReceiver, filter);
        }

        Log.d("BIBLIA_MEDIA", "MainActivity: receptor de mídia registrado");
    }

    @Override
    public void onDestroy() {
        try {
            unregisterReceiver(mediaReceiver);
        } catch (Exception e) {
            Log.w("BIBLIA_MEDIA", "Receptor de mídia já estava desregistrado");
        }

        super.onDestroy();
    }
}
