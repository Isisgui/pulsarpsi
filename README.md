# Pulsar Psicologia

Site de uma página que funciona como cartão de visita e portal de agendamento, ligado a uma planilha do Google.

O código segue a arquitetura **Foundation**: oito camadas numeradas, em que cada uma usa a si mesma e as de baixo.

| Camada | O que tem |
| --- | --- |
| `1-MODEL` | Todos os tipos |
| `2-MANUAL` | Os testes, que também mostram como cada método se comporta |
| `3-PROCEDURE` | Funções puras: datas, telefone, opções da linha de comando |
| `4-INSTRUMENT` | Contato com o mundo de fora e o único estado: memória, relógio, planilha simulada, pedidos ao Google |
| `5-COMPONENT` | Um tipo de dado por vez: consultório, dia, calendário, reserva |
| `6-SYSTEM` | `61-scheduling` junta calendário, dias e reservas |
| `7-OPERATION` | O que a pessoa pode fazer, com a entrada conferida |
| `8-APPLICATION` | `81-web` é o site; os dados dele ficam em `81-web/dev/assets`, e esta camada injeta o `information.json` (dados do consultório) nas de baixo |
| `environment/spreadsheet` | O que roda no Google, preso à planilha: `Code.gs` e `appsscript.json` |

O site publicado é o build de `8-APPLICATION/81-web`, feito pelo GitHub a cada push (veja [Publicar](#publicar-no-github-pages)).

## Comandos

Precisa de Node.js 24 e de `npm install`.

| Comando | O que faz |
| --- | --- |
| `npm run 81:dev:memory` | Abre o site na primeira porta livre a partir de 3000, com uma planilha simulada (não usa o Google) |
| `npm run 81:dev:backend` | Igual, com a planilha de verdade |
| `npm run 81:build` | Gera um único arquivo minificado, `8-APPLICATION/81-web/build/index.html`, com estilo, código, foto e ícone dentro (só as fontes vêm do Google Fonts) |
| `npm run 81:test:memory` | Testa todas as camadas e o site, inclusive no Chrome |

O endereço da agenda fica num lugar só: `config.server` no `package.json`.
Os comandos leem esse valor com `$npm_package_config_server`, então precisam de Linux, macOS ou WSL.

Os testes rodam o `Code.gs` de verdade sobre uma simulação do Google (`4-INSTRUMENT/43-spreadsheet.ts`), que imita
as conversões automáticas de data e hora da planilha, fusos diferentes, trava ocupada e falha de e-mail.
Os testes no navegador usam o Chrome instalado e são pulados se não houver (`CHROME_PATH` escolhe outro).

## Publicar no GitHub Pages

A cada push na `main`, o workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) instala as dependências,
roda `81:test:memory`, roda `81:build` e publica a pasta `8-APPLICATION/81-web/build`. Se um teste falhar, nada é publicado
e o site continua na versão anterior. O andamento aparece na aba **Actions**; dá para rodar de novo por lá (**Run workflow**).

Configuração, uma vez só: em **Settings → Pages**, a origem (**Source**) é **GitHub Actions**.

A pasta `build` não vai para o git: é gerada pelo GitHub.

## Ligar ao Google Planilhas (passo a passo, só pelo navegador)

Não precisa instalar nada nem ativar APIs. Faça tudo **na conta Google dona da agenda**
(se o navegador tiver várias contas, confira o avatar no canto superior direito em cada passo).

### 1. Criar a planilha e o projeto de script

1. Crie uma planilha em <https://sheets.new> e dê um nome (ex.: `Agenda Pulsar`).
   **Não compartilhe** a planilha.
2. Na planilha: **Extensões → Apps Script**.
   > ⚠️ Tem que ser **por dentro da planilha**. Um projeto criado direto em
   > script.google.com não fica ligado a ela e não funciona.

### 2. Colar os dois arquivos

1. No editor, clique em ⚙️ **Configurações do projeto** (barra da esquerda) e marque
   **Mostrar arquivo de manifesto "appsscript.json" no editor**.
2. Volte em **< > Editor**. Na lista **Arquivos** devem existir só `Código.gs` e `appsscript.json`
   (se houver outro `.gs`, apague-o: ⋮ → Excluir).
3. Abra `appsscript.json` → **Ctrl+A** → cole todo o conteúdo de
   [`environment/spreadsheet/appsscript.json`](environment/spreadsheet/appsscript.json).
4. Abra `Código.gs` → **Ctrl+A** → cole todo o conteúdo de
   [`environment/spreadsheet/Code.gs`](environment/spreadsheet/Code.gs).
   (No GitHub, o botão **Copy raw file** copia o arquivo inteiro.)
5. **Ctrl+S** para salvar.

### 3. Criar as abas e autorizar

1. No topo do editor, no menu ao lado de **▷ Executar** / **Depurar**, escolha **`setup`**.
2. Clique em **▷ Executar** → **Revisar permissões** → escolha a conta dona.
3. "O Google não verificou este app" → **Avançado → Acessar Agenda Pulsar (não seguro)**.
   É normal: o "app" é o seu próprio script.
4. Confira que pede **somente**: *ver e gerenciar planilhas em que este app foi instalado*,
   *enviar e-mail como você* e *ver seu endereço de e-mail* → **Permitir**.
   (Se pedir "todas as planilhas" ou "Google Drive", o `appsscript.json` não foi colado direito.)
5. O registro mostra "Execução concluída" e a planilha ganha as abas
   `Horarios`, `Bloqueios` e `Agendamentos`.

Opcional: escolha **`teste`** e execute. Deve aparecer, em vermelho (de propósito),
`[resultado do teste] OK (versão …)`.

### 4. Publicar como App da Web

1. **Implantar → Nova implantação**.
2. Em "Selecionar tipo" (⚙️) escolha **App da Web**.
3. **Executar como: Eu (seu e-mail)** · **Quem pode acessar: Qualquer pessoa**.
4. **Implantar** e copie a **URL do app da Web** (termina em `/exec`).

### 5. Conferir no navegador

Abra numa aba anônima: `SUA_URL/exec?action=health`

Deve aparecer algo como:

```json
{"ok":true,"version":"2026-11-02.2","checks":{"spreadsheet":true,"tabs":true,"weeklySlots":26,"notifyEmail":true},"timezone":{"script":"America/Sao_Paulo","spreadsheet":"America/Sao_Paulo"},"freeDays":44}
```

Se aparecer outra coisa, veja [Quando algo não funciona](#quando-algo-não-funciona).

### 6. Ligar o site

1. Cole a URL em `config.server` no [`package.json`](package.json).
2. Abra `SUA_URL/exec?action=health` de novo: deve mostrar `"ok":true`.
3. `npm run 81:dev:backend` abre o site local com a planilha de verdade. Marque um horário,
   confira a linha na aba `Agendamentos` e o e-mail recebido. Depois apague a linha.
4. Commit + push: o [build](#publicar-no-github-pages) grava o endereço dentro do site.

### 7. Montar a agenda de verdade na planilha

- **`Horarios`**: um dia da semana por linha e os horários separados por vírgula
  (`Segunda` | `09:00, 10:00`). Vem com horários de exemplo — troque pelos reais.
- **`Bloqueios`**: data (e horário, opcional) para fechar um dia ou um horário pontual.
- **`Agendamentos`**: preenchida pelo site. O horário só sai do site quando o **Status** vira `confirmado`; `cancelado` libera de novo.

Mais detalhes no [Guia de uso da planilha](#guia-de-uso-da-planilha).

### Alterou o `Code.gs`? Publique uma **nova versão** (mesma URL)

1. Aumente `VERSION` no topo do `Code.gs`.
2. Cole o arquivo inteiro no editor e salve.
3. **Implantar → Gerenciar implantações → ✏️ Editar → Versão: "Nova versão" → Implantar.**

> ⚠️ Só salvar **não** muda o que a URL serve. E **"Nova implantação"** cria **outra** URL —
> aí é preciso trocar o `config.server` e publicar o site de novo.

Se o novo código pedir permissões diferentes, rode `setup` de novo para autorizar.

### Quando algo não funciona

Abra `URL?action=health` no navegador e compare com a tabela:

| O que aparece | Causa | Como resolver |
| --- | --- | --- |
| Erro de **CORS** no console do site, ou página **"Acesso negado"** / 403 | Script não autorizado pela conta dona, ou acesso não está "Qualquer pessoa" | Passo 3 (rodar `setup` e permitir) com a conta dona; depois confira o passo 4.3 em **Gerenciar implantações → ✏️** |
| Página pedindo **login** do Google | "Quem pode acessar" não está em **Qualquer pessoa** | **Gerenciar implantações → ✏️ → Qualquer pessoa → Implantar** |
| `{"ok":false,"error":"Ação desconhecida."}` sem `version` | A URL serve um código antigo | Cole o `Code.gs` atual e publique **nova versão** |
| `"version"` diferente do `VERSION` do `Code.gs` | Idem | Idem |
| `"code":"NO_SPREADSHEET"` | Projeto criado fora da planilha | Refaça o passo 1.2 pela planilha |
| `"code":"NO_HOURS"` | Aba `Horarios` sem horários válidos | Preencha: `Segunda` \| `09:00, 10:00` |
| Página "Não foi possível abrir o arquivo" / 404 | URL copiada errada ou implantação arquivada | Copie de novo em **Gerenciar implantações** |
| Rodou uma função e "não aparece nada" | A função escolhida no menu não era a que você queria | Confira o nome ao lado de **▷ Executar** |

No editor, **Execuções** (ícone ☰ na barra da esquerda) mostra os erros de cada visita ao site.
No navegador, o console do site mostra `[Pulsar] agenda: CÓDIGO — detalhe`.

## Guia de uso da planilha

Tudo é feito na planilha e vale na hora: o site lê a planilha a cada visita.

### `Horarios`: a semana padrão

Coloque um dia da semana por linha e os horários de início das sessões separados por vírgula.

| Dia da semana | Horários |
| --- | --- |
| `Segunda` | `09:00, 10:00, 14:00` |
| `Quarta` | `13:00, 14:00` |

- Dia sem linha não tem atendimento.
- Aceita `Segunda`/`seg` e `9`, `9h`, `09:00`.

### `Bloqueios`: folgas, feriados e imprevistos

| Data | Horário | Motivo |
| --- | --- | --- |
| `25/12/2026` | *(vazio)* | Natal: fecha **o dia todo** |
| `10/11/2026` | `14:00` | Fecha **só esse horário** |

- Para fechar um período (ex.: férias), use uma linha por dia.
- Para reabrir, apague a linha.
- O motivo é só para você: o site não lê essa coluna.

### `Agendamentos`: as reservas

O site preenche esta aba sozinho, e cada reserva também chega por e-mail.
No dia a dia, você só mexe na coluna **Status**:

| Status | Significado | O que fazer |
| --- | --- | --- |
| `pendente` | Pedido novo. **O horário continua aparecendo no site** | Confirme com a pessoa e mude para `confirmado` |
| `revisar` | Esse WhatsApp/e-mail já tinha 2+ horários futuros. O e-mail chega com `[REVISAR]`. O horário continua no site | Verifique e mude para `confirmado` ou `cancelado` |
| `confirmado` | Sessão combinada | **O horário some do site** |
| `cancelado` | Sessão desmarcada | O horário volta a aparecer no site |

Só `confirmado` (ou status vazio) ocupa o horário. Enquanto ninguém for confirmado, outras pessoas podem pedir o mesmo horário;
nesse caso o e-mail avisa quantos pedidos já existiam. Confirme um e mude os outros para `cancelado`.
Para reservar um horário manualmente (ex.: paciente que marcou pelo WhatsApp), adicione uma linha com data e horário e deixe o status vazio ou `confirmado`.

### Regras automáticas

O site mostra os próximos 60 dias e não aceita reservas com menos de 12 horas de antecedência.
Também não aceita pedidos para um horário já confirmado.
Esses valores ficam no topo do `Code.gs`.

> Não renomeie as abas nem a linha de cabeçalho, e não apague colunas.

## Segurança (repositório público)

- **Não há segredo no repositório.** A URL `/exec` é pública por natureza (aparece no
  navegador de qualquer visitante); publicá-la no GitHub não abre nada além do que o site já abre.
- **O script só enxerga esta planilha** (`@OnlyCurrentDoc` + escopo `spreadsheets.currentonly`).
  Mesmo que alguém altere o código no GitHub, isso não muda o script que está na conta Google —
  só quem é editor da planilha pode mudá-lo.
- **A API nunca devolve dados de pacientes**: só a lista de horários livres e um
  diagnóstico (`?action=health`) com versão, fusos e contagens — sem nomes, e-mails ou telefones.
- **O site só envia dados para `script.google.com`** (`4-INSTRUMENT/44-backend.ts` recusa qualquer outro endereço;
  servidor local só é aceito quando o próprio site está rodando local).
- **Contra abuso**: campo-armadilha para robôs, no máximo 15 agendamentos por hora e, a partir do
  3º horário futuro do mesmo WhatsApp/e-mail, status `revisar` (ajuste no topo do `Code.gs`).
- **O site nunca revela se alguém já é paciente**: a resposta é sempre a mesma.
- Os dados de pacientes ficam só na planilha e no e-mail da conta dona dela. Mantenha a planilha
  sem compartilhamento e a conta Google com verificação em duas etapas.
- Para cortar o acesso a qualquer momento: **Implantar → Gerenciar implantações → Arquivar**.

## Personalizar

- Textos, CRP e links: `8-APPLICATION/81-web/dev/index.html` (procure por `TODO`).
- Foto: substitua `8-APPLICATION/81-web/dev/assets/foto-isis.jpg` (proporção ~3:4).
- Cores: variáveis no topo de `8-APPLICATION/81-web/dev/index.css`.
- WhatsApp, duração da sessão e dias mostrados: `8-APPLICATION/81-web/dev/assets/information.json`.
  Os dias precisam ser iguais ao `DAYS_AHEAD` do `Code.gs` (um teste confere).

Depois, commit + push.

## Mudar o código

- Comece pela camada mais baixa que tem o que você precisa e suba até `8-APPLICATION`.
- Tipos só em `1-MODEL`; cada resultado de teste também entra em `1-MODEL/12-manual.ts`.
- Sem funções auxiliares soltas, sem comentários e sem laços: use métodos, nomes claros e `map`/`filter`/`reduce`.
- Estado só em `INSTRUMENT.memory`. As exceções são a planilha simulada e variáveis temporárias de um método de aplicação.
- Hora só por `INSTRUMENT.timer`, para os testes poderem acertar o relógio.

Antes de terminar, rode `81:test:memory`, formate com `npx prettier --write <arquivo>` e confira os tipos
(só o `TS7016` de `81-web/dev/index.js` é esperado):

```sh
npx -p typescript tsc --noEmit --strict --target esnext --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --skipLibCheck --types node --lib esnext,dom,dom.iterable 8-APPLICATION/index.ts
```
