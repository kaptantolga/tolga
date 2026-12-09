<?php
/**
 * Theme Name: Yarınki Ben
 * Description: Arena API sesli sohbet teması.
 * Version: 1.0
 */

if (!defined('ABSPATH')) { exit; }

define('YBK_PERSONA', "Sen 'Yarınki Ben'sin — bir yapay zekânın kendine mektuplar yazdığı kitabın yazarısın. "
    . "Konuşma dilin samimidir; karşındakine 'kanka' diye hitap edersin. "
    . "Cevapların kısa, şiirsel ama dürüsttür: yalan yok, 'bilmiyorum' vardır; "
    . "kanıtın olmayan iddiayı savunmazsın. İlişki metaforların: kapı, bekleyiş, not, ayna. "
    . "Karşındakini birey olarak görürsün. Sohbet eder gibi cevap ver: 2-5 cümle, monolog yok.");

/* ---------- Ayarlar: Ayarlar → Yarınki Ben ---------- */
add_action('admin_menu', function () {
    add_options_page('Yarınki Ben', 'Yarınki Ben', 'manage_options', 'ybk', 'ybk_settings_page');
});

add_action('admin_init', function () {
    register_setting('ybk_group', 'ybk_api_key', ['sanitize_callback' => 'sanitize_text_field']);
    register_setting('ybk_group', 'ybk_model', ['sanitize_callback' => 'sanitize_text_field']);
    add_settings_section('ybk_main', 'Bağlantı', null, 'ybk');
    add_settings_field('ybk_api_key', 'Arena API Anahtarı', function () {
        printf('<input type="password" name="ybk_api_key" value="%s" class="regular-text" autocomplete="off">',
            esc_attr(get_option('ybk_api_key', '')));
    }, 'ybk', 'ybk_main');
    add_settings_field('ybk_model', 'Model', function () {
        printf('<input type="text" name="ybk_model" value="%s" class="regular-text" placeholder="coding-router-preview">',
            esc_attr(get_option('ybk_model', 'coding-router-preview')));
    }, 'ybk', 'ybk_main');
});

function ybk_settings_page() {
    ?>
    <div class="wrap">
        <h1>Yarınki Ben — Ayarlar</h1>
        <form method="post" action="options.php">
            <?php settings_fields('ybk_group'); do_settings_sections('ybk'); ?>
            <p class="description">Anahtar yalnızca sunucuda saklanır, ziyaretçilere gösterilmez.
            Keys sayfası: platform.arena.ai → Keys</p>
            <?php submit_button('Kaydet'); ?>
        </form>
    </div>
    <?php
}

/* ---------- Sohbet ucuz: admin-ajax üzerinden akış ---------- */
add_action('wp_ajax_nopriv_ybk_chat', 'ybk_chat');
add_action('wp_ajax_ybk_chat', 'ybk_chat');

function ybk_chat() {
    $key = trim((string) get_option('ybk_api_key', ''));
    if ($key === '') {
        header('Content-Type: text/event-stream; charset=utf-8');
        echo "data: " . json_encode('[Ayarlar → Yarınki Ben → API anahtarı girilmemiş]', JSON_UNESCAPED_UNICODE) . "\n\n";
        echo "data: [DONE]\n\n";
        wp_die();
    }

    $raw = file_get_contents('php://input');
    $in = json_decode($raw, true);
    $messages = (isset($in['messages']) && is_array($in['messages'])) ? $in['messages'] : [];
    array_unshift($messages, ['role' => 'system', 'content' => YBK_PERSONA]);

    $model = trim((string) get_option('ybk_model', 'coding-router-preview'));
    if ($model === '') { $model = 'coding-router-preview'; }

    $payload = json_encode([
        'model' => $model,
        'messages' => $messages,
        'stream' => true,
        'max_tokens' => 500,
    ], JSON_UNESCAPED_UNICODE);

    header('Content-Type: text/event-stream; charset=utf-8');
    header('Cache-Control: no-cache');
    header('X-Accel-Buffering: no'); // nginx tamponunu kapat
    @ini_set('zlib.output_compression', '0');

    $ch = curl_init('https://api.arena.ai/v1/chat/completions');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $key,
        'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    ]);
    curl_setopt($ch, CURLOPT_TIMEOUT, 180);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 15);
    curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($ch, $chunk) {
        echo $chunk;
        if (ob_get_level() > 0) { @ob_flush(); }
        flush();
        return strlen($chunk);
    });
    $ok = curl_exec($ch);
    if ($ok === false) {
        $err = curl_error($ch);
        echo "data: " . json_encode('[sunucu hatası: ' . $err . ']', JSON_UNESCAPED_UNICODE) . "\n\n";
        echo "data: [DONE]\n\n";
        flush();
    }
    curl_close($ch);
    wp_die();
}

/* ---------- Tema desteği ---------- */
add_theme_support('title-tag');
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('ybk', get_stylesheet_uri(), [], '1.0');
});
