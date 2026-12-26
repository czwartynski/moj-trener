<?php
/* Mój Trener: logowanie Google i kopia danych na tym serwerze. Bez bazy: jeden plik na konto.
   Identyfikator klienta i limit kont są w google.json. Wymaga PHP 7.4+ i prawa zapisu do katalogu. */
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Vary: Origin');
if (($_SERVER['HTTP_ORIGIN'] ?? '') === 'https://moj-trener.local') header('Access-Control-Allow-Origin: https://moj-trener.local'); // aplikacja na Androida

function koniec(int $kod, array $o): void { http_response_code($kod); echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') koniec(405, ['blad' => 'metoda']);
$tresc = (string)file_get_contents('php://input', false, null, 0, 6000001);
if (strlen($tresc) > 6000000) koniec(413, ['blad' => 'Za dużo danych.']);
$q = json_decode($tresc, true, 64);
if (!is_array($q) || !is_string($q['a'] ?? null)) koniec(400, ['blad' => 'zapytanie']);
$cfg = json_decode((string)@file_get_contents(__DIR__ . '/google.json'), true) ?: [];
$klient = (string)(getenv('TRENER_CLIENT') ?: ($cfg['client'] ?? ''));
if ($klient === '') koniec(503, ['blad' => 'Logowanie Google nie jest jeszcze włączone.']);

/* Dane najlepiej obok katalogu strony; gdy hosting nie pozwala, w podkatalogu. Pliki .php z exit nie pokażą treści. */
$dir = null;
foreach ([dirname(__DIR__) . '/moj-trener-dane', __DIR__ . '/dane'] as $d) if (is_dir($d) && is_writable($d)) { $dir = $d; break; }
if (!$dir) foreach ([dirname(__DIR__) . '/moj-trener-dane', __DIR__ . '/dane'] as $d) if (@mkdir($d, 0700)) { $dir = $d; break; }
if (!$dir) koniec(500, ['blad' => 'Serwer nie może zapisać danych. Nadaj katalogowi strony prawo zapisu.']);
if (!is_file("$dir/.htaccess")) @file_put_contents("$dir/.htaccess", "Require all denied\n");
const START = "<?php exit; ?>\n";

/** Otwiera plik konta z blokadą, oddaje treść funkcji i zapisuje to, co zwróci (null = bez zmian). */
function konto(string $dir, string $id, bool $nowe, callable $f) {
    $p = "$dir/$id.php";
    if (!$nowe && !is_file($p)) return false;
    $h = @fopen($p, 'c+b');
    if (!$h || !flock($h, LOCK_EX)) koniec(500, ['blad' => 'Zapis na serwerze nie działa.']);
    $s = (string)stream_get_contents($h);
    $k = json_decode(substr($s, strlen(START)), true) ?: ['rev' => 0, 'dane' => null, 'sesje' => []];
    [$wynik, $n] = $f($k);
    if ($n !== null) {
        $s = START . json_encode($n, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        rewind($h); ftruncate($h, 0);
        if (fwrite($h, $s) !== strlen($s)) { flock($h, LOCK_UN); koniec(507, ['blad' => 'Na serwerze brakuje miejsca.']); }
        fflush($h);
    }
    flock($h, LOCK_UN); fclose($h);
    return $wynik;
}

function google(string $idt, string $klient): ?array {
    if (strlen($idt) > 5000 || !preg_match('/^[\w-]+\.[\w-]+\.[\w-]+$/', $idt)) return null;
    $u = (getenv('TRENER_TOKENINFO') ?: 'https://oauth2.googleapis.com/tokeninfo') . '?id_token=' . $idt;
    if (function_exists('curl_init')) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
        $r = curl_exec($c); $kod = curl_getinfo($c, CURLINFO_HTTP_CODE);
        if ($r === false) koniec(502, ['blad' => 'Serwer nie może połączyć się z Google.']);
        if ($kod !== 200) return null;
    } else $r = @file_get_contents($u, false, stream_context_create(['http' => ['timeout' => 10]]));
    $t = json_decode((string)$r, true);
    $ok = is_array($t) && ($t['aud'] ?? '') === $klient && in_array($t['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'], true)
        && (int)($t['exp'] ?? 0) > time() && preg_match('/^\d{5,40}$/', (string)($t['sub'] ?? ''));
    return $ok ? $t : null;
}

if ($q['a'] === 'login') {
    $t = google((string)($q['idt'] ?? ''), $klient);
    if (!$t) koniec(401, ['blad' => 'Google nie potwierdził logowania.']);
    $id = hash('sha256', 'moj-trener|' . $t['sub']);
    $z = fopen("$dir/.zamek", 'c'); flock($z, LOCK_EX); // limit kont liczony po kolei
    if (!is_file("$dir/$id.php") && count(glob("$dir/*.php") ?: []) >= (int)($cfg['max'] ?? 5)) koniec(403, ['blad' => 'Ten serwer ma już komplet kont.']);
    $los = bin2hex(random_bytes(32));
    konto($dir, $id, true, function ($k) use ($los) {
        $k['sesje'][hash('sha256', $los)] = time();
        arsort($k['sesje']); $k['sesje'] = array_slice($k['sesje'], 0, 10, true); // najwyżej 10 urządzeń
        return [true, $k];
    });
    flock($z, LOCK_UN);
    koniec(200, ['t' => "$id.$los", 'kto' => (string)($t['email'] ?? ''), 'imie' => (string)($t['given_name'] ?? '')]);
}

if (!preg_match('/^([0-9a-f]{64})\.([0-9a-f]{64})$/', (string)($q['t'] ?? ''), $m)) koniec(401, ['blad' => 'sesja']);
$ses = hash('sha256', $m[2]);
$r = konto($dir, $m[1], false, function ($k) use ($q, $ses) {
    if (!isset($k['sesje'][$ses])) return [[401, ['blad' => 'sesja']], null];
    switch ($q['a']) {
        case 'get': return [[200, ['rev' => $k['rev'], 'dane' => $k['dane']]], null];
        case 'put':
            if (!is_string($q['dane'] ?? null) || !is_array(json_decode($q['dane'], true))) return [[400, ['blad' => 'dane']], null];
            if (($q['rev'] ?? null) !== $k['rev']) return [[409, ['blad' => 'nowsze']], null];
            $k['rev']++; $k['dane'] = $q['dane'];
            return [[200, ['rev' => $k['rev']]], $k];
        case 'logout': unset($k['sesje'][$ses]); return [[200, []], $k];
        case 'delete': return [[200, []], ['rev' => $k['rev'] + 1, 'dane' => null, 'sesje' => []]];
    }
    return [[400, ['blad' => 'zapytanie']], null];
});
if ($r === false) koniec(401, ['blad' => 'sesja']);
koniec($r[0], $r[1]);
