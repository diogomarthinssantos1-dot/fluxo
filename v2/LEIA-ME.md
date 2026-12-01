# Telão e testeira v2

A v1 (raiz do repositório e `/testeira`) continua intacta. A v2 lê as mesmas fontes de dados:
`agenda.json` (calendário COMPETITIVO FLUXO W7M via GitHub Action), `overrides.json` e `live.json`.

- Telão (1920 × 1080): `/v2/`
- Testeira (2340 × 208): `/v2/testeira/`

## O que dá pra mudar sem mexer em código: `v2/config.js`

| Campo | Para quê |
|---|---|
| `tema` | `escuro` (padrão, modo de trabalho) ou `claro`. Para testar sem editar: `#tema=claro` no fim da URL |
| `local` | Coordenadas do tempo (Open-Meteo, sem chave). Hoje: Lapa, SP |
| `times_por_modalidade` | Nome do time por modalidade (Kings League = Fluxo FC) |
| `escudos` | Escudo por modalidade (ex.: escudo do Fluxo FC na Kings League) |
| `fotos` | Fotos por modalidade para a janela do módulo Jogo (até 3) |
| `rotacao_seg` | Tempo de cada módulo no telão. `rotacao_seg_testeira` para a testeira |
| `parceiros` | Logos do módulo Parceiros, na ordem de entrada. Cada logo recebe o mesmo peso visual (área igual, não altura igual). `escala` aumenta ou diminui um logo (1 é o padrão; BB 1.9, ASICS 1.6). `pos` é o canto superior esquerdo no telão, em % da área livre: `[x, y]`. Sem `pos`, o telão distribui sozinho. `logo_testeira` troca o arquivo só na testeira (o BB usa a versão vertical no telão e a horizontal na testeira). Use logo branco com fundo transparente, de preferência SVG |
| `destaques` | Duas formas. Arte pronta: `"tipo": "arte"` com `imagens.telao` (1920x1080) e `imagens.testeira` (2340x208) em `v2/img/destaques/`, mais `duracao_seg`, `ativo_de` e `ativo_ate` (ex.: `ffws-bicampeao`). Vinheta montada de lançamento (ex.: Pink Lotus): `pasta` com os arquivos da ID, `assinatura`, `linha`, `canto_topo` e `canto_base` (textos pequenos de canto no telão, `→` vira seta), `fotos` (telão: uma foto; testeira: tira de fotos), `duracao_seg`, `a_cada_ciclos`, `ativo_de` e `ativo_ate`. Opcionais do telão: `corte_topo` e `corte_base` (onde a diagonal da foto corta, em px), `selo_y` (altura do centro do selo; ele sempre fica centralizado sobre o corte) e `selo_altura`. Na `assinatura`, `|` separa as partes do telão: sobretítulo, itálico grande e a linha do FC27 (`Já disponível|gratuitamente|no FC27`); na testeira vira uma frase só |

### Módulos
FX-01 Jogo, FX-02 Agenda, FX-03 Tempo, FX-04 Frase do dia, FX-05 Parceiros. O mostrador de metal à direita (hora, tempo agora, próximo jogo) fica fixo.

### Frase do dia
Lista em `v2/frases.js`, uma por dia, em ordem. Para fixar uma frase numa data: `"fixas": {"2026-12-01": 5}`.

### Destaques
A vinheta entra a cada `a_cada_ciclos` voltas da rotação, só entre `ativo_de` e `ativo_ate`, e não entra durante jogo ao vivo.
Arquivos da Pink Lotus em `v2/img/pink-lotus/`: estampa, selo "Viva o improvável" (com e sem preenchimento rosa), foto do grupo para o telão, recortes para a testeira e os símbolos BB, Fluxo e ASICS. No telão a composição segue a capa do X: foto do grupo à esquerda com corte diagonal, selo na divisa, infos à direita.
A assinatura dos parceiros na vinheta segue o formato de collab: escudo do Fluxo × ASICS × Banco do Brasil.

## Logos
- Modalidade: `logos/<modalidade>.png` (já existia)
- Adversário: `logos/times.json` já tem os 10 times da Kings League Brazil, 9 do R6 (SAL) e 3 do Valorant (Kickoff BR), com apelidos e modalidade. Para um time novo: salve o PNG em `logos/times/` e crie a entrada. Sem logo, aparece monograma
- Campeonato (eventos sem adversário): `logos/campeonatos/<nome>.png`
- Automático (opcional): `scripts/sync_logos.py` busca na PandaScore (Valorant, R6, CS2, LoL) se existir o segredo `PANDASCORE_TOKEN` no GitHub

## Testes pela URL
Funcionam com `?` ou `#`:
- `#demo` agenda e tempo de exemplo, relógio começando em 23/11 12:34
- `#cena=tempo` trava um módulo (`jogo`, `agenda`, `tempo`, `frase`, `parceiros`)
- `#destaque=1` dispara o destaque logo no início
- `#live=1` simula o próximo jogo ao vivo

Um clique na tela pede tela cheia e mantém a tela acesa. A página recarrega sozinha quando uma versão nova é publicada.

## Atualizações (24/11)

- **Agenda ao vivo**: `agenda_url` no `config.js` recebe o link do Google Apps Script (`agenda-apps-script.gs`, instruções no próprio arquivo e no `COMO-USAR.txt`). As telas buscam a agenda a cada `agenda_seg` segundos (60). Sem o link, ou se ele falhar, usam o `agenda.json` do GitHub (`dados`).
- **Boas-vindas**: vinheta roxa "Bem-vindo ao FXW7M" (`boas_vindas` no config). O roxo nasce do escudo do mostrador; no telão, por baixo, a foto da comemoração em duotone roxo (`v2/img/fx/bv-foto-telao.jpg`) com o FXW7M gigante; na testeira, tudo centralizado com os escudos vazados nas pontas. O sobretítulo troca de idioma. Ao fim de cada volta: boas-vindas e, em seguida, um destaque ativo (revezando entre eles). Testar: `#boasvindas=1&destaque=1`.
- **Agenda**: busca a cada `agenda_seg` segundos (180 = 3 min). Cada busca traz a lista inteira e substitui a anterior, então jogo editado muda no lugar e jogo apagado some; repetidos (mesmo id, ou mesmo título no mesmo horário) aparecem uma vez.
- **Times sem logo**: `sigla` no `logos/times.js` vira o selo redondo (ex.: NXT, MAF).
- **Cores do brand guide**: Purple FX `#5F00E6` (barra de progresso, "FX" dos módulos, aspas da frase, marcadores dos parceiros) e Red FX `#FF003A` (ao vivo, próximo jogo, detalhe do mostrador).
- **Fundo preto**: `#tema=escuro` no fim do endereço, ou os atalhos `*-preto` da pasta `abrir`.
- **Logos**: 304 times (207 Valorant, 52 R6, 35 LoL, 10 Kings League), ligas de LoL em `logos/campeonatos/` (CBLOL, LCK, LEC, LPL, LCS, LCP, Mundial, MSI, First Stand) e modalidades novas em `logos/` (LoL, CS2, Fortnite, TFT, PUBG Mobile, Rocket League, Honor of Kings). Times com o mesmo nome em jogos diferentes são separados pela modalidade do calendário.
- **Parceiros**: os logos são remontados toda vez que a tela de parceiros abre, e um logo que demore a carregar não some mais.
