<?php
/*
 * Progresso salvo por código (O Corre 3.17). Sem conta, sem e-mail e sem serviço de fora: o próprio servidor do site
 * guarda o progresso de quem cria um código no mapa. Quem tem o código lê e grava aquele progresso.
 *
 *   POST progresso.php?acao=salvar   {"codigo":"K7QM4XPA9RTD2HWE","dados":{...}}  →  {"ok":true,"salvo_em":"..."}
 *   POST progresso.php?acao=ler      {"codigo":"..."}                              →  {"dados":{...},"salvo_em":"..."}  (404 se não existe)
 *   POST progresso.php?acao=apagar   {"codigo":"..."}                              →  {"ok":true}
 *
 * O código tem 16 letras e números (sem 0, O, 1, I e L). Ele não fica salvo: o arquivo leva o nome do resumo (sha256)
 * do código, em progresso-dados/. Só vai o progresso (achados, notas, marcadores, troféus, atalhos): nada sobre a pessoa.
 * Contra abuso: no máximo 300 KB por progresso, 120 pedidos por hora do mesmo endereço (contado por um resumo do IP
 * que troca a cada hora e é jogado fora) e um teto de arquivos. A pasta é criada sozinha e fechada para a web.
 * Funciona em PHP 7.0 ou mais novo. Ao subir uma versão nova, não apague a pasta progresso-dados.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$MAX_BYTES = 300 * 1024;   // tamanho máximo de um progresso
$POR_HORA = 120;           // pedidos por hora do mesmo endereço
$MAX_ARQUIVOS = 50000;     // teto de códigos guardados (não deixa o disco encher)

function responder($status, $corpo) { http_response_code($status); echo json_encode($corpo); exit; }

$metodo = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
if ($metodo !== 'POST') responder(405, array('erro' => 'metodo'));
$acao = isset($_GET['acao']) ? (string) $_GET['acao'] : '';
if ($acao !== 'salvar' && $acao !== 'ler' && $acao !== 'apagar') responder(400, array('erro' => 'acao'));

$pasta = __DIR__ . '/progresso-dados';
if (!is_dir($pasta)) {
  @mkdir($pasta, 0755, true);
  // a pasta não precisa ser lida pela web
  @file_put_contents($pasta . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
  @file_put_contents($pasta . '/index.html', '');
}
if (!is_dir($pasta) || !is_writable($pasta)) responder(503, array('erro' => 'sem-permissao-de-escrita'));

// limite de pedidos: resumo do IP que troca a cada hora (o IP não fica guardado)
$hora = gmdate('YmdH');
$ip = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
$quem = hash('sha256', $ip . '|' . $hora . '|' . __DIR__);
$fl = @fopen($pasta . '/limite.json', 'c+');
if ($fl) {
  flock($fl, LOCK_EX);
  $lim = json_decode(stream_get_contents($fl), true);
  if (!is_array($lim) || !isset($lim['hora']) || $lim['hora'] !== $hora) $lim = array('hora' => $hora, 'n' => array());
  $n = isset($lim['n'][$quem]) ? (int) $lim['n'][$quem] : 0;
  $passou = $n >= $POR_HORA;
  if (!$passou) $lim['n'][$quem] = $n + 1;
  ftruncate($fl, 0); rewind($fl); fwrite($fl, json_encode($lim)); fflush($fl);
  flock($fl, LOCK_UN); fclose($fl);
  if ($passou) responder(429, array('erro' => 'muitos'));
}

$bruto = (string) file_get_contents('php://input', false, null, 0, $MAX_BYTES + 4096);
if (strlen($bruto) > $MAX_BYTES + 2048) responder(413, array('erro' => 'grande'));
$corpo = json_decode($bruto, true);
if (!is_array($corpo)) responder(400, array('erro' => 'json'));
$codigo = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', isset($corpo['codigo']) ? (string) $corpo['codigo'] : ''));
if (!preg_match('/^[2-9A-HJKMNP-Z]{16}$/', $codigo)) responder(400, array('erro' => 'codigo'));
$arquivo = $pasta . '/' . hash('sha256', 'o-corre|' . $codigo) . '.json';

if ($acao === 'ler') {
  if (!is_file($arquivo)) responder(404, array('erro' => 'nao-achei'));
  $salvo = json_decode((string) @file_get_contents($arquivo), true);
  if (!is_array($salvo) || !isset($salvo['dados'])) responder(404, array('erro' => 'nao-achei'));
  @touch($arquivo); // usado agora (para um dia limpar o que ninguém abre há muito tempo)
  responder(200, array('dados' => $salvo['dados'], 'salvo_em' => isset($salvo['salvo_em']) ? $salvo['salvo_em'] : null));
}

if ($acao === 'apagar') {
  if (is_file($arquivo)) @unlink($arquivo);
  responder(200, array('ok' => true));
}

// salvar: só o formato do progresso, nada além
$d = isset($corpo['dados']) && is_array($corpo['dados']) ? $corpo['dados'] : null;
if ($d === null) responder(400, array('erro' => 'dados'));
$lista = function ($v, $max) {
  $out = array();
  if (is_array($v)) foreach ($v as $x) if (is_string($x) && $x !== '' && strlen($x) <= 120 && count($out) < $max) $out[] = $x;
  return $out;
};
$notas = array();
if (isset($d['notes']) && is_array($d['notes'])) foreach ($d['notes'] as $k => $v) {
  if (is_string($k) && strlen($k) <= 120 && is_string($v) && count($notas) < 3000) $notas[$k] = preg_match('/^.{0,2000}/su', $v, $mm) ? $mm[0] : '';
}
$marcadores = array();
if (isset($d['customMarkers']) && is_array($d['customMarkers'])) foreach ($d['customMarkers'] as $m) {
  if (is_array($m) && count($marcadores) < 1000) $marcadores[] = $m;
}
$limpo = array(
  'completed' => $lista(isset($d['completed']) ? $d['completed'] : null, 40000),
  'notes' => (object) $notas,
  'customMarkers' => $marcadores,
  'manualTrophies' => $lista(isset($d['manualTrophies']) ? $d['manualTrophies'] : null, 2000),
  'favSubs' => $lista(isset($d['favSubs']) ? $d['favSubs'] : null, 500),
);
$agora = gmdate('c');
$json = json_encode(array('salvo_em' => $agora, 'dados' => $limpo), JSON_UNESCAPED_UNICODE);
if ($json === false || strlen($json) > $MAX_BYTES) responder(413, array('erro' => 'grande'));
if (!is_file($arquivo)) {
  $g = glob($pasta . '/*.json');
  $total = (is_array($g) ? count($g) : 0) - (is_file($pasta . '/limite.json') ? 1 : 0);
  if ($total >= $MAX_ARQUIVOS) responder(507, array('erro' => 'cheio'));
}
// grava num temporário e troca de uma vez: nunca fica um arquivo pela metade
$tmp = $arquivo . '.' . bin2hex(function_exists('random_bytes') ? random_bytes(4) : openssl_random_pseudo_bytes(4)) . '.tmp';
if (@file_put_contents($tmp, $json, LOCK_EX) === false || !@rename($tmp, $arquivo)) { @unlink($tmp); responder(503, array('erro' => 'sem-permissao-de-escrita')); }
responder(200, array('ok' => true, 'salvo_em' => $agora));
