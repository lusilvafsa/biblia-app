package com.biblia.deestudo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.io.File;
import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import com.biblia.deestudo.audio.AndroidStudyCatalogDatabase;
import com.biblia.deestudo.audio.BibleAssetRepository;
import com.biblia.deestudo.audio.NativeStudyAudioItem;
import com.biblia.deestudo.audio.NativeStudyAudioRepository;
import com.biblia.deestudo.audio.StudyAudioSegment;
import com.biblia.deestudo.audio.StudyCatalogAssetInstaller;
import com.biblia.deestudo.audio.StudyCatalogRepository;

public class MediaNotificationService extends Service implements TextToSpeech.OnInitListener {

    public static final String ACTION_NEXT = "com.biblia.deestudo.MEDIA_NEXT";
    public static final String ACTION_SET_SLEEP_TIMER = "com.biblia.deestudo.MEDIA_SET_SLEEP_TIMER";
    public static final String EXTRA_SLEEP_MINUTES = "sleep_minutes";
    public static final String ACTION_PREV_CHAPTER = "com.biblia.deestudo.MEDIA_PREV_CHAPTER";
    public static final String ACTION_NEXT_CHAPTER = "com.biblia.deestudo.MEDIA_NEXT_CHAPTER";
    public static final String ACTION_PAUSE = "com.biblia.deestudo.MEDIA_PAUSE";
    public static final String ACTION_PLAY = "com.biblia.deestudo.MEDIA_PLAY";
    public static final String ACTION_PREV = "com.biblia.deestudo.MEDIA_PREV";
    public static final String ACTION_STOP = "com.biblia.deestudo.MEDIA_STOP";
    public static final String ACTION_CYCLE_SPEED = "com.biblia.deestudo.MEDIA_CYCLE_SPEED";
    public static final String EVENT_RATE_CHANGED = "com.biblia.deestudo.NARRATION_RATE_CHANGED";
    public static volatile boolean running = false;
    public static final String ACTION_UPDATE = "com.biblia.deestudo.MEDIA_UPDATE";
    public static final String ACTION_START_NARRATION = "com.biblia.deestudo.MEDIA_START_NARRATION";

    public static final String EVENT_VERSE_CHANGED = "com.biblia.deestudo.NARRATION_VERSE_CHANGED";
    public static final String EVENT_PLAYBACK_STATE = "com.biblia.deestudo.NARRATION_PLAYBACK_STATE";
    public static final String EVENT_CHAPTER_COMPLETE = "com.biblia.deestudo.NARRATION_CHAPTER_COMPLETE";
    public static final String EVENT_STUDY_SEGMENT_CHANGED = "com.biblia.deestudo.STUDY_SEGMENT_CHANGED";
    public static final String EVENT_STUDY_ITEM_CHANGED = "com.biblia.deestudo.STUDY_ITEM_CHANGED";
    public static final String EVENT_STUDY_ERROR = "com.biblia.deestudo.STUDY_ERROR";
    public static final String EVENT_STUDY_QUEUE_COMPLETE = "com.biblia.deestudo.STUDY_QUEUE_COMPLETE";
    public static final String EVENT_REQUEST_PREV_STUDY = "com.biblia.deestudo.STUDY_REQUEST_PREVIOUS";
    public static final String EVENT_REQUEST_NEXT_STUDY = "com.biblia.deestudo.STUDY_REQUEST_NEXT";
    public static final String EVENT_REQUEST_PLAY_STUDY = "com.biblia.deestudo.STUDY_REQUEST_PLAY";
    public static final String EVENT_STUDY_STOPPED = "com.biblia.deestudo.STUDY_STOPPED";
    public static final String EVENT_BOOK_COMPLETE = "com.biblia.deestudo.NARRATION_BOOK_COMPLETE";
    public static final String EVENT_REQUEST_PREV_CHAPTER = "com.biblia.deestudo.NARRATION_REQUEST_PREV_CHAPTER";
    public static final String EVENT_REQUEST_NEXT_CHAPTER = "com.biblia.deestudo.NARRATION_REQUEST_NEXT_CHAPTER";

    public static final String CHANNEL_ID = "biblia_media";
    public static final String EXTRA_ARTIST = "artist";
    public static final String EXTRA_PLAYING = "playing";
    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_VERSES = "verses";
    public static final String EXTRA_START_INDEX = "start_index";
    public static final String EXTRA_RATE = "rate";
    public static final String EXTRA_VOICE = "voice_name";
    public static final String EXTRA_VERSE_INDEX = "verse_index";
    public static final String EXTRA_QUEUE_TYPE = "queue_type";
    public static final String EXTRA_SESSION_ID = "session_id";
    public static final String EXTRA_STUDY_ORDINAL = "study_ordinal";
    public static final String EXTRA_STUDY_KEY = "study_key";
    public static final String EXTRA_VERSION_ID = "version_id";
    public static final String EXTRA_STUDY_TITLE = "study_title";
    public static final String EXTRA_STUDY_REFERENCE = "study_reference";
    public static final String EXTRA_SEGMENT_TEXT = "segment_text";
    public static final String EXTRA_SEGMENT_TARGET = "segment_target";
    public static final String EXTRA_ERROR_MESSAGE = "error_message";
    private static final String PREFS = "native_progressive_study_audio";
    public static final int NOTIFICATION_ID = 9001;

    private String title = "Bíblia de Estudo LS";
    private String artist = "Bíblia em Áudio";
    private boolean playing = false;
    private PowerManager.WakeLock wakeLock;

    private TextToSpeech tts;
    private boolean ttsPronto = false;
    private final ArrayList<String> verses = new ArrayList<>();
    private final ArrayList<StudyAudioSegment> studySegments = new ArrayList<>();
    private int currentIndex = 0;
    private String queueType = "bible";
    private String sessionId = "";
    private String baseTitle = "Bíblia de Estudo LS";
    private float rate = 1.0f;
    private String versionId = "acf";
    private String studyKey = "";
    private String studyReference = "";
    private String segmentTarget = "";
    private int studyOrdinal = -1;
    private boolean nativeStudyQueue = false;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private ExecutorService studyLoader;
    private NativeStudyAudioRepository nativeStudyRepository;
    private int loadGeneration = 0;

    private void atualizarEstudoAtual() {
        if (!"title-study".equals(queueType)) {
            title = baseTitle;
        }
    }
    private String vozDesejada = null;

    private void persistirFilaDeEstudos() {
        if (!nativeStudyQueue) return;
        getSharedPreferences(PREFS, MODE_PRIVATE).edit()
                .putBoolean("active", true)
                .putString("sessionId", sessionId)
                .putString("versionId", versionId)
                .putString("studyKey", studyKey)
                .putString("studyReference", studyReference)
                .putString("target", segmentTarget)
                .putString("title", title)
                .putInt("studyOrdinal", studyOrdinal)
                .putInt("segmentIndex", currentIndex)
                .putBoolean("playing", playing)
                .putFloat("rate", rate)
                .putString("voice", vozDesejada == null ? "" : vozDesejada)
                .apply();
    }

    private void limparFilaPersistida() {
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().clear().commit();
    }

    private boolean restaurarFilaPersistida() {
        android.content.SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (!p.getBoolean("active", false)) return false;
        nativeStudyQueue = true;
        queueType = "title-study";
        sessionId = p.getString("sessionId", "");
        versionId = p.getString("versionId", "acf");
        studyKey = p.getString("studyKey", "");
        studyReference = p.getString("studyReference", "");
        segmentTarget = p.getString("target", "");
        studyOrdinal = p.getInt("studyOrdinal", -1);
        currentIndex = Math.max(0, p.getInt("segmentIndex", 0));
        playing = p.getBoolean("playing", false);
        rate = p.getFloat("rate", 1.0f);
        vozDesejada = p.getString("voice", "");
        artist = "Bíblia de Estudo LS";
        title = p.getString("title", "Retomando estudo bíblico…");
        return studyOrdinal >= 0;
    }

    private void carregarEstudoNativo(final int ordinal, final String expectedKey, final int segmentIndex, final boolean continuar) {
        if (studyLoader == null || studyLoader.isShutdown()) {
            studyLoader = Executors.newSingleThreadExecutor();
        }
        final int generation = ++loadGeneration;
        final String requestedKey = expectedKey == null ? "" : expectedKey;
        nativeStudyQueue = true;
        queueType = "title-study";
        studyOrdinal = ordinal;
        studyKey = requestedKey;
        studyReference = "";
        segmentTarget = "";
        currentIndex = Math.max(0, segmentIndex);
        playing = continuar;
        verses.clear();
        title = "Carregando próximo estudo…";
        persistirFilaDeEstudos();
        atualizarNotificacao();
        studyLoader.execute(() -> {
            NativeStudyAudioItem item = null;
            Exception failure = null;
            try {
                if (nativeStudyRepository == null) {
                    File catalog = StudyCatalogAssetInstaller.install(MediaNotificationService.this);
                    StudyCatalogRepository repository = StudyCatalogRepository.open(
                            new AndroidStudyCatalogDatabase(catalog.getAbsolutePath()));
                    BibleAssetRepository bible = new BibleAssetRepository(
                            path -> getAssets().open(path));
                    nativeStudyRepository = new NativeStudyAudioRepository(repository, bible);
                }
                item = nativeStudyRepository.loadByOrdinal(versionId, ordinal);
                if (item == null) throw new IOException("O estudo solicitado não existe no catálogo.");
                if (!requestedKey.isEmpty() && !requestedKey.equals(item.study.getStudyKey())) {
                    throw new IOException("studyKey diverge do ordinal solicitado.");
                }
            } catch (Exception error) {
                failure = error;
            }
            final NativeStudyAudioItem loaded = item;
            final Exception error = failure;
            mainHandler.post(() -> {
                if (generation != loadGeneration || !nativeStudyQueue) return;
                if (error != null) {
                    playing = false;
                    updateWakeLock();
                    persistirFilaDeEstudos();
                    notificarEstadoReproducao();
                    notificarErroEstudo("Não foi possível carregar este estudo do catálogo local.");
                    Log.e("BIBLIA_MEDIA", "Falha ao carregar estudo nativo ordinal=" + ordinal, error);
                    atualizarNotificacao();
                    return;
                }
                studyOrdinal = loaded.study.getOrdinal();
                studyKey = loaded.study.getStudyKey();
                studyReference = loaded.study.getReference();
                title = loaded.study.getTitle();
                verses.clear();
                studySegments.clear();
                for (StudyAudioSegment segment : loaded.segments) {
                    verses.add(segment.text);
                    studySegments.add(segment);
                }
                if (currentIndex > verses.size()) {
                    playing = false;
                    updateWakeLock();
                    persistirFilaDeEstudos();
                    notificarErroEstudo("A posição salva está fora dos segmentos do estudo.");
                    atualizarNotificacao();
                    return;
                }
                if (currentIndex == verses.size()) {
                    avancarEstudoNativo();
                    return;
                }
                segmentTarget = studySegments.get(currentIndex).target == null
                        ? "" : studySegments.get(currentIndex).target;
                Intent changed = new Intent(EVENT_STUDY_ITEM_CHANGED);
                changed.setPackage(getPackageName());
                changed.putExtra(EXTRA_SESSION_ID, sessionId);
                changed.putExtra(EXTRA_STUDY_ORDINAL, studyOrdinal);
                changed.putExtra(EXTRA_STUDY_KEY, studyKey);
                changed.putExtra(EXTRA_STUDY_TITLE, title);
                changed.putExtra(EXTRA_STUDY_REFERENCE, studyReference);
                sendBroadcast(changed);
                persistirFilaDeEstudos();
                atualizarNotificacao();
                if (playing && ttsPronto) {
                    aplicarVoz();
                    aplicarVelocidade();
                    falarVersiculoAtual();
                } else {
                    notificarEstadoReproducao();
                }
            });
        });
    }

    private void avancarEstudoNativo() {
        if (studyOrdinal >= StudyCatalogRepository.EXPECTED_STUDY_COUNT - 1) {
            playing = false;
            verses.clear();
            limparFilaPersistida();
            updateWakeLock();
            notificarSemDado(EVENT_STUDY_QUEUE_COMPLETE);
            stopForeground(true);
            stopSelf();
            return;
        }
        carregarEstudoNativo(studyOrdinal + 1, "", 0, true);
    }

    private void notificarErroEstudo(String message) {
        if (!nativeStudyQueue) return;
        Intent event = new Intent(EVENT_STUDY_ERROR);
        event.setPackage(getPackageName());
        event.putExtra(EXTRA_SESSION_ID, sessionId);
        event.putExtra(EXTRA_ERROR_MESSAGE, message == null ? "Falha na narração." : message);
        sendBroadcast(event);
    }

    @Override
    public void onCreate() {
        running = true;
        super.onCreate();
        createChannel();

        PowerManager powerManager = (PowerManager) getSystemService(POWER_SERVICE);
        if (powerManager != null) {
            wakeLock = powerManager.newWakeLock(
                    PowerManager.PARTIAL_WAKE_LOCK,
                    "BibliaDeEstudo:NarracaoWakeLock"
            );
            wakeLock.setReferenceCounted(false);
        }

        studyLoader = Executors.newSingleThreadExecutor();

        tts = new TextToSpeech(this, this);

        Log.d("BIBLIA_MEDIA", "MediaNotificationService criado");
    }

    @Override
    public void onInit(int status) {
        ttsPronto = (status == TextToSpeech.SUCCESS);

        if (!ttsPronto) {
            Log.e("BIBLIA_MEDIA", "Falha ao iniciar o motor de voz nativo.");

            utteranceAtual = null;
            playing = false;
            persistirFilaDeEstudos();
            notificarErroEstudo("Não foi possível iniciar o mecanismo de voz.");
            MediaNotificationPlugin.isNarrating = false;
            updateWakeLock();
            notificarEstadoReproducao();
            atualizarNotificacao();
            return;
        }

        tts.setLanguage(new Locale("pt", "BR"));
        aplicarVoz();
        aplicarVelocidade();

        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                long agora = SystemClock.elapsedRealtime();
                falaIniciadaEm = agora;
                long latencia = falaSolicitadaEm > 0L ? agora - falaSolicitadaEm : -1L;
                long intervalo = ultimaConclusaoEm > 0L ? agora - ultimaConclusaoEm : -1L;
                Log.d("BIBLIA_AUDIO_GAP", "inicio id=" + utteranceId
                        + " latencia_ms=" + latencia
                        + " intervalo_desde_fim_anterior_ms=" + intervalo);
            }

            @Override
            public void onDone(String utteranceId) {
                if (!narracaoValida(utteranceId)) return;
                long agora = SystemClock.elapsedRealtime();
                long duracao = falaIniciadaEm > 0L ? agora - falaIniciadaEm : -1L;
                ultimaConclusaoEm = agora;
                Log.d("BIBLIA_AUDIO_GAP", "fim id=" + utteranceId
                        + " duracao_ms=" + duracao);
                avancarENarrar();
            }

            @Override
            public void onError(String utteranceId) {
                falhaNaFala(utteranceId, "O mecanismo de voz não conseguiu reproduzir o item.");
            }
        });

        Log.d("BIBLIA_MEDIA", "Motor de voz nativo pronto.");

        // Se a reprodução foi solicitada antes da inicialização do TTS,
        // inicia a fila agora. Uma pausa anterior mantém playing como false.
        if (playing && !verses.isEmpty()) {
            falarVersiculoAtual();
        }
    }

    private void aplicarVoz() {
        if (vozDesejada == null || vozDesejada.isEmpty()) return;
        try {
            Set<Voice> vozes = tts.getVoices();
            if (vozes == null) return;
            for (Voice v : vozes) {
                if (v.getName() != null && v.getName().equals(vozDesejada)) {
                    tts.setVoice(v);
                    break;
                }
            }
        } catch (Exception e) {
            Log.w("BIBLIA_MEDIA", "Não foi possível aplicar a voz desejada: " + e.getMessage());
        }
    }

    private void aplicarVelocidade() {
        try {
            tts.setSpeechRate(rate);
        } catch (Exception e) {
            Log.w("BIBLIA_MEDIA", "Não foi possível aplicar a velocidade: " + e.getMessage());
        }
    }

    private volatile String utteranceAtual = null;
    private volatile long falaSolicitadaEm = 0L;
    private volatile long falaIniciadaEm = 0L;
    private volatile long ultimaConclusaoEm = 0L;
    private int contadorFala = 0;

    private boolean narracaoValida(String utteranceId) {
        return utteranceId != null && utteranceId.equals(utteranceAtual) && playing;
    }

    private final android.os.Handler sleepHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable sleepRunnable = null;

    private void configurarSleepTimer(int minutos) {
        Log.d("BIBLIA_MEDIA", "SLEEP TIMER configurado: " + minutos + " min");
        if (sleepRunnable != null) {
            sleepHandler.removeCallbacks(sleepRunnable);
            sleepRunnable = null;
        }
        if (minutos <= 0) return;
        sleepRunnable = new Runnable() {
            @Override
            public void run() {
                sleepRunnable = null;
                encerrarPorTemporizador();
            }
        };
        sleepHandler.postDelayed(sleepRunnable, minutos * 60L * 1000L);
    }

    private void encerrarPorTemporizador() {
        Log.d("BIBLIA_MEDIA", "SLEEP TIMER disparou: encerrando a narração");
        if ("title-study".equals(queueType)) {
            notificarSemDado(EVENT_STUDY_STOPPED);
        }
        pararFala();
        playing = false;
        notificarEstadoReproducao();
        verses.clear();
        studySegments.clear();
        if (nativeStudyQueue) limparFilaPersistida();
        nativeStudyQueue = false;
        currentIndex = 0;
        updateWakeLock();
        if (!"title-study".equals(queueType)) notificarSemDado(ACTION_STOP);
        stopForeground(true);
        stopSelf();
    }

    private static final float[] VELOCIDADES = {0.75f, 1.0f, 1.25f, 1.5f};

    private void ciclarVelocidade() {
        float proxima = VELOCIDADES[0];
        for (float v : VELOCIDADES) {
            if (v > rate + 0.01f) { proxima = v; break; }
        }
        rate = proxima;
        aplicarVelocidade();
        notificarVelocidade(Math.round(rate * 100));
        if (playing) {
            falarVersiculoAtual();
        } else {
            persistirFilaDeEstudos();
            atualizarNotificacao();
        }
    }

    private void notificarVelocidade(int centesimos) {
        Intent intent = new Intent(EVENT_RATE_CHANGED);
        intent.setPackage(getPackageName());
        intent.putExtra(EXTRA_VERSE_INDEX, centesimos);
        sendBroadcast(intent);
    }

    private void pararFala() {
        utteranceAtual = null;
        falaSolicitadaEm = 0L;
        falaIniciadaEm = 0L;
        ultimaConclusaoEm = 0L;
        if (tts != null) tts.stop();
    }

    private void falhaNaFala(String utteranceId, String motivo) {
        if (!narracaoValida(utteranceId)) return;

        // Mantém currentIndex no item que falhou para permitir nova tentativa.
        utteranceAtual = null;
        playing = false;
        updateWakeLock();
        persistirFilaDeEstudos();
        notificarErroEstudo(motivo);
        notificarEstadoReproducao();
        Log.e("BIBLIA_MEDIA", motivo + " Índice: " + currentIndex);
        atualizarNotificacao();
    }

    private void avancarENarrar() {
        currentIndex++;
        segmentTarget = currentIndex >= 0 && currentIndex < studySegments.size() &&
                studySegments.get(currentIndex).target != null
                ? studySegments.get(currentIndex).target : "";
        if (currentIndex < verses.size()) {
            atualizarEstudoAtual();
            falarVersiculoAtual();
        } else if (nativeStudyQueue) {
            persistirFilaDeEstudos();
            avancarEstudoNativo();
        } else {
            playing = false;
            updateWakeLock();
            if ("title-study".equals(queueType)) {
                notificarSemDado(EVENT_STUDY_QUEUE_COMPLETE);
            } else {
                notificarSemDado(EVENT_CHAPTER_COMPLETE);
            }

            // A conclusão natural encerra a sessão e remove a notificação.
            stopForeground(true);
            stopSelf();
        }
    }

    private void falarVersiculoAtual() {
        if (tts == null || !ttsPronto) return;
        if (currentIndex < 0 || currentIndex >= verses.size()) return;

        String texto = verses.get(currentIndex);
        segmentTarget = currentIndex < studySegments.size() && studySegments.get(currentIndex).target != null
                ? studySegments.get(currentIndex).target : "";
        String utteranceId = "verso_" + currentIndex + "_" + (++contadorFala);
        utteranceAtual = utteranceId;
        falaSolicitadaEm = SystemClock.elapsedRealtime();
        falaIniciadaEm = 0L;

        playing = true;
        updateWakeLock();
        persistirFilaDeEstudos();
        notificarEstadoReproducao();

        int resultado = tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, utteranceId);

        if (resultado == TextToSpeech.ERROR) {
            falhaNaFala(utteranceId, "Falha ao iniciar a síntese de voz.");
            return;
        }

        notificarVersiculo(currentIndex);
        atualizarNotificacao();
    }

    private void notificarEstadoReproducao() {
        MediaNotificationPlugin.isNarrating = playing;
        Intent intent = new Intent(EVENT_PLAYBACK_STATE);
        intent.setPackage(getPackageName());
        intent.putExtra(EXTRA_PLAYING, playing);
        if ("title-study".equals(queueType)) intent.putExtra(EXTRA_SESSION_ID, sessionId);
        sendBroadcast(intent);
    }

    private void notificarVersiculo(int index) {
        boolean filaDeEstudos = "title-study".equals(queueType);
        Intent intent = new Intent(
                filaDeEstudos ? EVENT_STUDY_SEGMENT_CHANGED : EVENT_VERSE_CHANGED
        );
        intent.setPackage(getPackageName());
        intent.putExtra(EXTRA_VERSE_INDEX, index);
        if (filaDeEstudos) {
            intent.putExtra(EXTRA_SESSION_ID, sessionId);
            intent.putExtra(EXTRA_STUDY_ORDINAL, studyOrdinal);
            intent.putExtra(EXTRA_STUDY_KEY, studyKey);
            intent.putExtra(EXTRA_STUDY_TITLE, title);
            intent.putExtra(EXTRA_STUDY_REFERENCE, studyReference);
            intent.putExtra(EXTRA_SEGMENT_TEXT, verses.get(index));
            String target = index < studySegments.size() ? studySegments.get(index).target : null;
            if (target != null) intent.putExtra(EXTRA_SEGMENT_TARGET, target);
        }
        sendBroadcast(intent);
    }

    private void notificarSemDado(String acao) {
        Intent intent = new Intent(acao);
        intent.setPackage(getPackageName());
        if ("title-study".equals(queueType)) intent.putExtra(EXTRA_SESSION_ID, sessionId);
        sendBroadcast(intent);
    }

    private void updateWakeLock() {
        if (wakeLock == null) return;

        if (playing && !wakeLock.isHeld()) {
            wakeLock.acquire();
            Log.d("BIBLIA_MEDIA", "Wake lock adquirido (narração ativa).");
        } else if (!playing && wakeLock.isHeld()) {
            wakeLock.release();
            Log.d("BIBLIA_MEDIA", "Wake lock liberado (narração parada/pausada).");
        }
    }

    private void atualizarNotificacao() {
        startForeground(NOTIFICATION_ID, buildNotification());
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.d("BIBLIA_MEDIA", "SERVICE onStartCommand()");

        if (intent == null) {
            if (restaurarFilaPersistida()) {
                atualizarNotificacao();
                updateWakeLock();
                carregarEstudoNativo(studyOrdinal, studyKey, currentIndex, playing);
                return START_STICKY;
            }
            return START_NOT_STICKY;
        }
        String incomingAction = intent.getAction();
        if (!ACTION_START_NARRATION.equals(incomingAction) && !nativeStudyQueue &&
                getSharedPreferences(PREFS, MODE_PRIVATE).getBoolean("active", false) &&
                restaurarFilaPersistida()) {
            atualizarNotificacao();
            updateWakeLock();
        }
        {
            String action = intent.getAction();

            if (ACTION_START_NARRATION.equals(action)) {
                String newTitle = intent.getStringExtra(EXTRA_TITLE);
                String newArtist = intent.getStringExtra(EXTRA_ARTIST);
                ArrayList<String> novosVersiculos = intent.getStringArrayListExtra(EXTRA_VERSES);
                int startIndex = intent.getIntExtra(EXTRA_START_INDEX, 0);
                float novaVelocidade = intent.getFloatExtra(EXTRA_RATE, 1.0f);
                String novaVoz = intent.getStringExtra(EXTRA_VOICE);
                String novoTipoFila = intent.getStringExtra(EXTRA_QUEUE_TYPE);
                String tipoFilaRecebido = "title-study".equals(novoTipoFila)
                        ? "title-study" : "bible";

                if ("title-study".equals(tipoFilaRecebido) && intent.hasExtra(EXTRA_STUDY_ORDINAL)) {
                    pararFala();
                    String incomingSession = intent.getStringExtra(EXTRA_SESSION_ID);
                    if ("title-study".equals(queueType) && !sessionId.isEmpty() &&
                            !sessionId.equals(incomingSession)) notificarSemDado(EVENT_STUDY_STOPPED);
                    sessionId = incomingSession == null ? "" : incomingSession;
                    artist = newArtist == null ? "Bíblia de Estudo LS" : newArtist;
                    baseTitle = newTitle == null ? "Estudo bíblico" : newTitle;
                    rate = novaVelocidade;
                    vozDesejada = novaVoz;
                    versionId = intent.getStringExtra(EXTRA_VERSION_ID);
                    if (versionId == null) versionId = "acf";
                    studyKey = intent.getStringExtra(EXTRA_STUDY_KEY);
                    if (studyKey == null) studyKey = "";
                    nativeStudyQueue = true;
                    queueType = "title-study";
                    playing = true;
                    verses.clear();
                    studySegments.clear();
                    if (ttsPronto) { aplicarVoz(); aplicarVelocidade(); }
                    updateWakeLock();
                    carregarEstudoNativo(
                            intent.getIntExtra(EXTRA_STUDY_ORDINAL, -1),
                            studyKey,
                            intent.getIntExtra(EXTRA_START_INDEX, 0),
                            true
                    );
                    return START_STICKY;
                }

                // Invalida qualquer fala anterior antes de substituir a fila.
                pararFala();

                if ("title-study".equals(queueType) && "bible".equals(tipoFilaRecebido)) {
                    notificarSemDado(EVENT_STUDY_STOPPED);
                }
                sessionId = intent.getStringExtra(EXTRA_SESSION_ID);
                if (sessionId == null) sessionId = "";

                if (newTitle != null) {
                    baseTitle = newTitle;
                    title = newTitle;
                }
                if (newArtist != null) artist = newArtist;
                rate = novaVelocidade;
                vozDesejada = novaVoz;
                queueType = tipoFilaRecebido;
                nativeStudyQueue = false;

                verses.clear();
                studySegments.clear();
                if (novosVersiculos != null) verses.addAll(novosVersiculos);
                currentIndex = Math.max(0, Math.min(startIndex, verses.size() - 1));

                atualizarEstudoAtual();

                if (ttsPronto) {
                    aplicarVoz();
                    aplicarVelocidade();
                }

                playing = !verses.isEmpty();
                if (playing) {
                    falarVersiculoAtual();
                } else {
                    notificarEstadoReproducao();
                }

            } else if (ACTION_PLAY.equals(action)) {
                if (playing) return START_STICKY;
                if (nativeStudyQueue && (verses.isEmpty() || currentIndex >= verses.size())) {
                    playing = true;
                    updateWakeLock();
                    carregarEstudoNativo(studyOrdinal, studyKey, currentIndex, true);
                    return START_STICKY;
                }
                if ("title-study".equals(queueType) && currentIndex >= verses.size()) {
                    notificarSemDado(EVENT_REQUEST_PLAY_STUDY);
                    atualizarNotificacao();
                    return START_STICKY;
                }
                if (!verses.isEmpty()) {
                    playing = true;
                    falarVersiculoAtual();
                }

            } else if (ACTION_CYCLE_SPEED.equals(action)) {
                ciclarVelocidade();
                if (nativeStudyQueue && verses.isEmpty()) {
                    carregarEstudoNativo(studyOrdinal, studyKey, currentIndex, playing);
                }
            } else if (ACTION_SET_SLEEP_TIMER.equals(action)) {
                configurarSleepTimer(intent.getIntExtra(EXTRA_SLEEP_MINUTES, 0));
                if (nativeStudyQueue && verses.isEmpty() && playing) {
                    carregarEstudoNativo(studyOrdinal, studyKey, currentIndex, true);
                }
            } else if (ACTION_PAUSE.equals(action)) {
                pararFala();
                playing = false;
                updateWakeLock();
                persistirFilaDeEstudos();
                notificarEstadoReproducao();
                atualizarNotificacao();

            } else if (ACTION_NEXT.equals(action)) {
                boolean continuar = playing;
                if ("title-study".equals(queueType)) {
                    if (nativeStudyQueue) {
                        if (studyOrdinal < StudyCatalogRepository.EXPECTED_STUDY_COUNT - 1) {
                            pararFala();
                            carregarEstudoNativo(studyOrdinal + 1, "", 0, continuar);
                        }
                    } else notificarSemDado(EVENT_REQUEST_NEXT_STUDY);
                } else {
                    pararFala();
                    if (currentIndex < verses.size() - 1) {
                        currentIndex++;
                        if (continuar) {
                            falarVersiculoAtual();
                        } else {
                            playing = false;
                            updateWakeLock();
                            notificarVersiculo(currentIndex);
                        }
                    }
                }

            } else if (ACTION_PREV.equals(action)) {
                boolean continuar = playing;
                if ("title-study".equals(queueType)) {
                    if (nativeStudyQueue) {
                        pararFala();
                        carregarEstudoNativo(Math.max(0, studyOrdinal - 1), "", 0, continuar);
                    } else notificarSemDado(EVENT_REQUEST_PREV_STUDY);
                } else {
                    pararFala();
                    if (currentIndex > 0) {
                        currentIndex--;
                        if (continuar) {
                            falarVersiculoAtual();
                        } else {
                            playing = false;
                            updateWakeLock();
                            notificarVersiculo(currentIndex);
                        }
                    }
                }

            } else if (ACTION_PREV_CHAPTER.equals(action)) {
                if ("title-study".equals(queueType)) {
                    atualizarNotificacao();
                    return START_STICKY;
                }
                pararFala();
                playing = false;
                MediaNotificationPlugin.isNarrating = false;
                updateWakeLock();
                notificarSemDado(EVENT_REQUEST_PREV_CHAPTER);

            } else if (ACTION_NEXT_CHAPTER.equals(action)) {
                if ("title-study".equals(queueType)) {
                    atualizarNotificacao();
                    return START_STICKY;
                }
                pararFala();
                playing = false;
                MediaNotificationPlugin.isNarrating = false;
                updateWakeLock();
                notificarSemDado(EVENT_REQUEST_NEXT_CHAPTER);

            } else if (ACTION_STOP.equals(action)) {
                if ("title-study".equals(queueType)) {
                    notificarSemDado(EVENT_STUDY_STOPPED);
                }
                pararFala();
                MediaNotificationPlugin.isNarrating = false;
                playing = false;
                verses.clear();
                studySegments.clear();
                currentIndex = 0;
                nativeStudyQueue = false;
                loadGeneration++;
                limparFilaPersistida();
                updateWakeLock();
                stopForeground(true);
                stopSelf();
                return START_NOT_STICKY;
            }
        }

        atualizarNotificacao();

        return START_STICKY;
    }

    private Notification buildNotification() {
        Intent launchIntent = getPackageManager().getLaunchIntentForPackage(getPackageName());

        PendingIntent contentIntent = PendingIntent.getActivity(
                this, 100, launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String versiculo = null;
        if (currentIndex >= 0 && currentIndex < verses.size()) {
            versiculo = verses.get(currentIndex);
            if (versiculo != null) {
                versiculo = versiculo.replaceAll("\\s+", " ").trim();
                if (versiculo.length() > 140) {
                    versiculo = versiculo.substring(0, 137) + "…";
                }
                if (versiculo.isEmpty()) versiculo = null;
            }
        }

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentTitle(title)
                .setContentText(versiculo != null ? versiculo : artist)
                .setSubText(nativeStudyQueue && studyOrdinal >= 0
                        ? studyReference : artist)
                .setContentIntent(contentIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setPriority(NotificationCompat.PRIORITY_LOW);

        builder.setSubText(nativeStudyQueue && studyOrdinal >= 0
                ? String.format(java.util.Locale.US, "Estudo %d de %d · %.2fx",
                        studyOrdinal + 1, StudyCatalogRepository.EXPECTED_STUDY_COUNT, rate)
                : String.format(java.util.Locale.US, "%.2fx", rate));
        if (nativeStudyQueue && !verses.isEmpty()) {
            builder.setProgress(verses.size(), Math.min(currentIndex + 1, verses.size()), false);
        }

        builder.addAction(android.R.drawable.ic_media_previous, "Anterior",
                actionPendingIntent(ACTION_PREV, 201));

        if (!playing) {
            builder.addAction(android.R.drawable.ic_media_play, "Reproduzir",
                    actionPendingIntent(ACTION_PLAY, 203));
        } else {
            builder.addAction(android.R.drawable.ic_media_pause, "Pausar",
                    actionPendingIntent(ACTION_PAUSE, 202));
        }

        builder.addAction(android.R.drawable.ic_media_next, "Próxima",
                actionPendingIntent(ACTION_NEXT, 204));

        if (!"title-study".equals(queueType)) {
            builder.addAction(android.R.drawable.ic_media_ff, "Próximo capítulo",
                    actionPendingIntent(ACTION_NEXT_CHAPTER, 207));
        }

        builder.addAction(android.R.drawable.ic_menu_close_clear_cancel, "Parar",
                actionPendingIntent(ACTION_STOP, 205));

        builder.setStyle(
                new androidx.media.app.NotificationCompat.MediaStyle()
                        .setShowActionsInCompactView(0, 1, 2)
        );

        return builder.build();
    }

    private PendingIntent actionPendingIntent(String action, int requestCode) {
        Intent intent = new Intent(this, MediaNotificationService.class);
        intent.setAction(action);
        intent.setPackage(getPackageName());
        return PendingIntent.getService(
                this, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "Bíblia em Áudio", NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Controles da reprodução da Bíblia");
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);

            NotificationManager manager = (NotificationManager) getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        loadGeneration++;
        MediaNotificationPlugin.isNarrating = false;
        playing = false;
        verses.clear();
        studySegments.clear();
        sessionId = "";
        if (sleepRunnable != null) {
            sleepHandler.removeCallbacks(sleepRunnable);
            sleepRunnable = null;
        }
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (studyLoader != null) {
            NativeStudyAudioRepository closingRepository = nativeStudyRepository;
            nativeStudyRepository = null;
            if (closingRepository != null && !studyLoader.isShutdown()) {
                studyLoader.execute(() -> {
                    try { closingRepository.close(); }
                    catch (IOException error) { Log.w("BIBLIA_MEDIA", "Falha ao fechar catálogo nativo.", error); }
                });
            }
            studyLoader.shutdown();
        } else if (nativeStudyRepository != null) {
            try { nativeStudyRepository.close(); }
            catch (IOException error) { Log.w("BIBLIA_MEDIA", "Falha ao fechar catálogo nativo.", error); }
            nativeStudyRepository = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
