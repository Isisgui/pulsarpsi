# Implantar o `Code.gs`

Esta pasta é o "backend" da agenda: um script do Google Apps Script preso a uma planilha Google.

| Arquivo | O que é |
| --- | --- |
| [`Code.gs`](Code.gs) | Todo o código: lê os horários da planilha, devolve os horários livres e grava os agendamentos |
| [`appsscript.json`](appsscript.json) | O manifesto: fuso, permissões mínimas e configuração do App da Web |

O site conversa com o script por uma URL (`…/exec`), que fica em `config.server` no [`package.json`](../../package.json).

Faça tudo **na conta Google dona da agenda**. Se o navegador tiver várias contas, confira o avatar
no canto superior direito a cada passo.

- [Primeira implantação](#primeira-implantação)
- [Atualizar o script (mesma URL)](#atualizar-o-script-mesma-url)
- [Conferir e investigar](#conferir-e-investigar)

## Primeira implantação

### 1. Criar a planilha e o projeto

1. Crie uma planilha em <https://sheets.new> e dê um nome (ex.: `Agenda Pulsar`). **Não compartilhe** a planilha.
2. Na planilha: **Extensões → Apps Script**.

> ⚠️ O projeto tem que ser criado **por dentro da planilha**. Um projeto criado direto em
> script.google.com não fica ligado a ela, e o `health` responde `NO_SPREADSHEET`.

### 2. Colar os dois arquivos

1. No editor, ⚙️ **Configurações do projeto** (barra da esquerda) → marque
   **Mostrar arquivo de manifesto "appsscript.json" no editor**.
2. Volte em **< > Editor**. Em **Arquivos** devem existir só `Código.gs` e `appsscript.json`
   (se houver outro `.gs`, apague: ⋮ → Excluir).
3. Abra `appsscript.json` → **Ctrl+A** → cole todo o conteúdo de [`appsscript.json`](appsscript.json).
4. Abra `Código.gs` → **Ctrl+A** → cole todo o conteúdo de [`Code.gs`](Code.gs).
   No GitHub, o botão **Copy raw file** copia o arquivo inteiro.
5. **Ctrl+S**.

O nome do arquivo no editor (`Código.gs`) não importa; importa o conteúdo.

### 3. Criar as abas e autorizar

1. No menu ao lado de **▷ Executar**, escolha **`setup`** e clique em **▷ Executar**.
2. **Revisar permissões** → escolha a conta dona.
3. "O Google não verificou este app" → **Avançado → Acessar … (não seguro)**. É normal: o app é o seu próprio script.
4. Confira que a lista pede **somente**:
   - ver e gerenciar planilhas em que este app foi instalado;
   - enviar e-mail como você;
   - ver seu endereço de e-mail.

   Se pedir "todas as planilhas" ou "Google Drive", o `appsscript.json` não foi colado direito: volte ao passo 2.
5. **Permitir**. O registro mostra "Execução concluída" e a planilha ganha as abas
   `Horarios`, `Bloqueios` e `Agendamentos`.

`setup` pode ser rodado de novo sem medo: só cria o que falta e não apaga nada.

Opcional: escolha **`teste`** e execute. Deve aparecer, em vermelho (de propósito),
`[resultado do teste] OK (versão …)`.

### 4. Publicar como App da Web

1. **Implantar → Nova implantação**.
2. Em "Selecionar tipo" (⚙️), escolha **App da Web**.
3. **Executar como: Eu** · **Quem pode acessar: Qualquer pessoa**.
4. **Implantar** e copie a **URL do app da Web** (termina em `/exec`).

### 5. Conferir

Abra numa aba anônima `SUA_URL?action=health`. Deve aparecer algo como:

```json
{"ok":true,"version":"2026-12-17.1","checks":{"spreadsheet":true,"tabs":true,"weeklySlots":26,"notifyEmail":true},"timezone":{"script":"America/Sao_Paulo","spreadsheet":"America/Sao_Paulo"},"freeDays":44}
```

`version` tem que ser igual ao `VERSION` no topo do [`Code.gs`](Code.gs).

### 6. Ligar o site

1. Cole a URL em `config.server` no [`package.json`](../../package.json).
2. `npm run 81:dev:backend` abre o site local com a planilha de verdade. Marque um horário,
   confira a linha em `Agendamentos` e o e-mail recebido. Depois apague a linha.
3. Commit + push na `main`: o GitHub gera o site com a URL nova e publica.

## Atualizar o script (mesma URL)

Toda mudança no `Code.gs` só vale depois de publicar uma **nova versão** da implantação que já existe.

1. Aumente `VERSION` no topo do `Code.gs` (formato `AAAA-MM-DD.N`).
2. No editor: **Ctrl+A** em `Código.gs`, cole o arquivo inteiro e **Ctrl+S**.
3. **Implantar → Gerenciar implantações → ✏️ Editar → Versão: "Nova versão" → Implantar.**
4. Abra `SUA_URL?action=health` e confira o `version` novo.

> ⚠️ Só salvar **não** muda o que a URL serve.
> **"Nova implantação"** cria **outra** URL: aí é preciso trocar `config.server` e publicar o site de novo.

Se o `appsscript.json` mudou, cole ele também e rode `setup` de novo para aceitar as permissões novas.

## Conferir e investigar

- **`SUA_URL?action=health`**: diagnóstico sem dados de pacientes. A tabela
  [Quando algo não funciona](../../README.md#quando-algo-não-funciona) do README principal explica cada resposta.
- **Execuções** (ícone ☰ na barra da esquerda do editor): os erros de cada visita ao site.
- **Console do navegador** no site: `[Pulsar] agenda: CÓDIGO — detalhe`.
- **`teste`** no editor: o mesmo diagnóstico, pelo editor.

Os testes do projeto (`npm run 81:test:memory`) rodam este mesmo `Code.gs` sobre uma simulação do Google,
então rode-os antes de colar uma versão nova.

Como usar as abas no dia a dia está no [Guia de uso da planilha](../../README.md#guia-de-uso-da-planilha).
