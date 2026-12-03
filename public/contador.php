<?php
/*
 * Contador de acessos do O Corre (3.11). Sem serviço de fora, sem cookie e sem guardar dado pessoal.
 *
 *   GET  contador.php?acao=ler          devolve {"total": N}
 *   POST contador.php?acao=somar        soma 1 acesso e devolve {"total": N}
 *   GET  contador.php?acao=dias&n=90    (3.16) acessos por dia, horário de Brasília: {"total": N, "dias": {"2026-11-29": 12, ...}}
 *                                       É o que a página estatisticas.html mostra. Só números do dia, nada sobre quem acessou.
 *
 * Começa em 200. Desde a 3.22.2, toda vez que o mapa abre conta: F5, outra aba e voltar logo depois, tudo soma.
 * Só para segurar robô martelando o contador, o mesmo aparelho não soma duas vezes no mesmo segundo nem mais
 * de 120 vezes por hora. Para isso a chave é um resumo (hash) do IP + navegador com um sal sorteado que troca
 * todo dia, apagado depois de 1 hora. Não dá para voltar ao IP a partir dela.
 *
 * O número fica em contador-dados/visitas.json, criado sozinho na primeira visita. Essa pasta não vem no
 * zip do site: subir uma versão nova por cima não zera o contador (só não apague a pasta contador-dados).
 * Funciona em PHP 7.0 ou mais novo (o comum em hospedagem compartilhada).
 *
 * 3.29: depois de responder, chama a limpeza automática (limpeza.php), que deixa a pasta igual ao zip da versão nova.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$BASE = 200;          // de onde o contador começa
$HORA = 3600;         // a chave de cada aparelho dura 1 hora
$MAX_POR_HORA = 120;  // 3.22.2: o mesmo aparelho soma até 120 vezes por hora (F5 de gente conta; robô martelando, não)
$MAX_VISTOS = 20000;  // limite da lista de chaves recentes (não deixa o arquivo crescer sem fim)
$MAX_DIAS = 400;      // guarda pouco mais de um ano de acessos por dia

$pasta = __DIR__ . '/contador-dados';
if (!is_dir($pasta)) {
  @mkdir($pasta, 0755, true);
  // a pasta não precisa ser lida pela web
  @file_put_contents($pasta . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
  @file_put_contents($pasta . '/index.html', '');
}
$arquivo = $pasta . '/visitas.json';
$acao = isset($_GET['acao']) ? (string) $_GET['acao'] : 'ler';
$metodo = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
$somar = ($acao === 'somar' && $metodo === 'POST');
if ($acao !== 'ler' && $acao !== 'somar' && $acao !== 'dias') { http_response_code(400); echo json_encode(array('erro' => 'acao')); exit; }

$fp = @fopen($arquivo, 'c+');
if (!$fp) { http_response_code(503); echo json_encode(array('erro' => 'sem-permissao-de-escrita')); exit; }
flock($fp, LOCK_EX); // um acesso de cada vez: nenhuma soma se perde
$dados = json_decode(stream_get_contents($fp), true);
$novo = !is_array($dados) || !isset($dados['total']) || !is_numeric($dados['total']);
if ($novo) $dados = array('total' => $BASE, 'desde' => date('c'), 'vistos' => array());
if (!isset($dados['vistos']) || !is_array($dados['vistos'])) $dados['vistos'] = array();
if (!isset($dados['dias']) || !is_array($dados['dias'])) $dados['dias'] = array(); // 3.16: quem já tinha o contador começa a contar os dias agora

if ($somar) {
  $agora = time();
  $hoje = gmdate('Y-m-d');
  if (!isset($dados['sal']) || !isset($dados['dia']) || $dados['dia'] !== $hoje) {
    $dados['sal'] = bin2hex(function_exists('random_bytes') ? random_bytes(16) : openssl_random_pseudo_bytes(16));
    $dados['dia'] = $hoje;
  }
  // cada chave guarda [começo da hora, quantas somou nessa hora, último pedido]; a regra antiga (30 min) guardava só um número
  foreach ($dados['vistos'] as $k => $v) if (!is_array($v) || count($v) !== 3 || $agora - (int) $v[0] >= $HORA) unset($dados['vistos'][$k]);
  $ip = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
  $nav = isset($_SERVER['HTTP_USER_AGENT']) ? substr((string) $_SERVER['HTTP_USER_AGENT'], 0, 200) : '';
  $chave = substr(hash('sha256', $dados['sal'] . '|' . $ip . '|' . $nav), 0, 16);
  $v = isset($dados['vistos'][$chave]) ? $dados['vistos'][$chave] : array($agora, 0, 0);
  if ($agora - (int) $v[2] >= 1 && (int) $v[1] < $MAX_POR_HORA) { // todo acesso soma, menos o repetido no mesmo segundo
    $v[1] = (int) $v[1] + 1;
    $dados['total'] = (int) $dados['total'] + 1;
    $diaBr = new DateTime('now', new DateTimeZone('America/Sao_Paulo'));
    $d = $diaBr->format('Y-m-d');
    $dados['dias'][$d] = (isset($dados['dias'][$d]) ? (int) $dados['dias'][$d] : 0) + 1;
    if (count($dados['dias']) > $MAX_DIAS) { ksort($dados['dias']); $dados['dias'] = array_slice($dados['dias'], -$MAX_DIAS, null, true); }
  }
  $v[2] = $agora;
  $dados['vistos'][$chave] = array((int) $v[0], (int) $v[1], (int) $v[2]);
  if (count($dados['vistos']) > $MAX_VISTOS) $dados['vistos'] = array_slice($dados['vistos'], -$MAX_VISTOS, null, true);
}
if ($somar || $novo) {
  ftruncate($fp, 0);
  rewind($fp);
  fwrite($fp, json_encode($dados));
  fflush($fp);
}
flock($fp, LOCK_UN);
fclose($fp);
if ($acao === 'dias') {
  $n = isset($_GET['n']) ? max(1, min($MAX_DIAS, (int) $_GET['n'])) : 90;
  $dias = $dados['dias'];
  ksort($dias);
  $dias = array_slice($dias, -$n, null, true);
  $saida = array();
  foreach ($dias as $k => $v) if (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $k)) $saida[(string) $k] = (int) $v;
  echo json_encode(array('total' => max($BASE, (int) $dados['total']), 'desde' => isset($dados['desde']) ? $dados['desde'] : null,
    'fuso' => 'America/Sao_Paulo', 'dias' => (object) $saida));
  exit;
}
echo json_encode(array('total' => max($BASE, (int) $dados['total'])));

// 3.29: depois de responder, arruma a pasta do site se uma versão nova acabou de subir (roda uma vez por versão).
// Erro aqui nunca atrapalha o contador.
if (is_file(__DIR__ . '/limpeza.php')) {
  try {
    if (function_exists('fastcgi_finish_request')) @fastcgi_finish_request();
    @ignore_user_abort(true);
    @set_time_limit(120);
    require_once __DIR__ . '/limpeza.php';
    if (function_exists('o_corre_limpar')) o_corre_limpar();
  } catch (Throwable $e) { /* segue a vida */ }
}
