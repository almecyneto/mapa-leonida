<?php
/*
 * Limpeza automática da pasta do site (3.29). Você só extrai o zip por cima; o site se arruma sozinho.
 *
 * Extrair um zip no cPanel não apaga nada: o que saiu de uma versão (código antigo em assets/, páginas do guia que
 * mudaram de endereço, arquivos de outro site extraídos aqui por engano, o próprio zip enviado) ficava para trás.
 * Agora o zip traz a lista dos seus arquivos (arquivos-do-site.json, gerada no fim da montagem do site) e, na primeira
 * vez que o mapa abre depois de subir uma versão, o contador.php chama esta limpeza, que apaga desta pasta o que não
 * está na lista. Roda uma vez por versão; nas outras visitas só lê um arquivinho e para.
 *
 * NUNCA mexe em:
 *   contador-dados/ e progresso-dados/  (os acessos e o progresso salvo dos jogadores) e ia-dados/ (limites e cache da IA)
 *   .well-known/, cgi-bin/, error_log, .user.ini, php.ini e arquivos de verificação do Google (googleXXXX.html)
 *   atalhos (links) e o que estiver fora desta pasta
 *   arquivo mexido nos últimos 10 minutos (pode ser um envio ou uma extração em andamento): fica para a próxima visita
 * E desiste sem apagar nada se a lista vier estranha (sem index.html, curta demais) ou se for apagar mais da metade
 * da pasta.
 *
 * O resultado fica em .limpeza-feita (o que apagou e quando). O .htaccess não deixa ninguém abrir esse arquivo.
 * Funciona em PHP 7.0 ou mais novo.
 */
if (isset($_SERVER['SCRIPT_FILENAME']) && realpath((string) $_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) { http_response_code(404); exit; }

if (!function_exists('o_corre_limpar')) {
  function o_corre_limpar() {
    $raiz = realpath(__DIR__);
    if ($raiz === false) return;
    $lista = $raiz . '/arquivos-do-site.json';
    $marca = $raiz . '/.limpeza-feita';
    if (!is_file($lista)) return;
    $m = json_decode((string) @file_get_contents($lista), true);
    if (!is_array($m) || empty($m['versao']) || !isset($m['arquivos']) || !is_array($m['arquivos'])) return;
    $assinatura = (string) $m['versao'] . ' ' . (isset($m['gerado']) ? (string) $m['gerado'] : '');
    $antes = is_file($marca) ? json_decode((string) @file_get_contents($marca), true) : null;
    if (is_array($antes) && isset($antes['assinatura']) && $antes['assinatura'] === $assinatura) return; // esta versão já foi limpa
    if (is_array($antes) && isset($antes['tentativa']) && time() - (int) $antes['tentativa'] < 60) return; // tentou há menos de 1 minuto

    // uma limpeza de cada vez
    $trava = @fopen($raiz . '/.limpeza-trava', 'c');
    if (!$trava || !flock($trava, LOCK_EX | LOCK_NB)) { if ($trava) fclose($trava); return; }

    $manter = array();
    foreach ($m['arquivos'] as $f) if (is_string($f) && $f !== '') $manter[str_replace('\\', '/', ltrim($f, '/'))] = true;
    // lista estranha: não apaga nada
    if (count($manter) < 50 || !isset($manter['index.html']) || !isset($manter['contador.php']) || !isset($manter['limpeza.php']) || !isset($manter['arquivos-do-site.json'])) {
      flock($trava, LOCK_UN); fclose($trava); return;
    }

    $protegidas = array('contador-dados', 'progresso-dados', 'ia-dados', '.well-known', 'cgi-bin');
    $nomesProtegidos = array('error_log', '.user.ini', 'php.ini', '.limpeza-feita', '.limpeza-trava');
    $agora = time();
    $apagar = array(); $esperar = 0; $total = 0;
    $dirs = new RecursiveDirectoryIterator($raiz, FilesystemIterator::SKIP_DOTS);
    $filtro = new RecursiveCallbackFilterIterator($dirs, function ($atual) use ($raiz, $protegidas) {
      if ($atual->isLink()) return false; // atalho: nem olha
      if ($atual->isDir()) {
        $rel = substr($atual->getPathname(), strlen($raiz) + 1);
        $topo = explode('/', str_replace('\\', '/', $rel));
        return !in_array($topo[0], $protegidas, true);
      }
      return true;
    });
    $it = new RecursiveIteratorIterator($filtro, RecursiveIteratorIterator::LEAVES_ONLY);
    foreach ($it as $arq) {
      if (!$arq->isFile() || $arq->isLink()) continue;
      $caminho = $arq->getPathname();
      $rel = str_replace('\\', '/', substr($caminho, strlen($raiz) + 1));
      $topo = explode('/', $rel);
      if (in_array($topo[0], $protegidas, true)) continue;
      $nome = $arq->getFilename();
      if (in_array($nome, $nomesProtegidos, true) || preg_match('/^google[0-9a-f]+\.html$/i', $nome)) continue;
      $total++;
      if (isset($manter[$rel])) continue;
      $real = realpath($caminho);
      if ($real === false || strpos($real, $raiz . DIRECTORY_SEPARATOR) !== 0) continue; // fora da pasta: nunca
      if ($agora - (int) @filemtime($caminho) < 600) { $esperar++; continue; } // mexido agora há pouco: próxima visita
      $apagar[] = array($caminho, $rel);
    }
    // apagaria mais da metade da pasta: algo está errado, não apaga nada
    if ($total === 0 || count($apagar) > $total / 2) {
      @file_put_contents($marca, json_encode(array('tentativa' => $agora, 'desistiu' => 'apagaria ' . count($apagar) . ' de ' . $total . ' arquivos', 'versao' => $m['versao'])));
      flock($trava, LOCK_UN); fclose($trava); return;
    }
    $apagados = array();
    foreach ($apagar as $a) if (@unlink($a[0])) $apagados[] = $a[1];
    // pastas que ficaram vazias (de baixo para cima), fora as protegidas
    $pastas = new RecursiveIteratorIterator(new RecursiveCallbackFilterIterator(new RecursiveDirectoryIterator($raiz, FilesystemIterator::SKIP_DOTS), function ($atual) use ($raiz, $protegidas) {
      if ($atual->isLink()) return false;
      $rel = str_replace('\\', '/', substr($atual->getPathname(), strlen($raiz) + 1));
      $topo = explode('/', $rel);
      return !in_array($topo[0], $protegidas, true);
    }), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($pastas as $p) if ($p->isDir() && !$p->isLink()) @rmdir($p->getPathname()); // só sai se estiver vazia

    $resultado = array('versao' => $m['versao'], 'quando' => date('c'), 'apagados' => count($apagados), 'lista' => array_slice($apagados, 0, 400));
    if ($esperar === 0) $resultado['assinatura'] = $assinatura; // pronto: não roda de novo nesta versão
    else { $resultado['tentativa'] = $agora; $resultado['esperando'] = $esperar; }
    @file_put_contents($marca, json_encode($resultado, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    flock($trava, LOCK_UN);
    fclose($trava);
  }
}
