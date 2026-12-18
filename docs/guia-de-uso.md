# Guia de uso: BadLuck

Atualizado em 15/12/2026. Versão oficial: **1.9**, publicada em 15/12/2026, com os **documentos e pistas**:
o Guardião mostra imagens aos jogadores, a todos ou a quem escolher, e quem está vendo uma imagem **aponta** um
ponto dela com um toque (veja "Documentos e pistas"). A 1.8, de 14/12/2026, trouxe os testes pela ficha, com o
**nível de sucesso** (veja "Rolar um teste pela ficha"), e o **ataque** e o **dano** de cada arma (veja "Atacar
com uma arma"). A 1.7, de 13/12/2026, trouxe a **ficha do investigador**, frente e verso, que também se salva em
arquivo e em **PDF** (veja "Ficha do investigador"), e o nome novo do app, **BadLuck**, com **endereço novo**
(veja "Quem já usava o Dados de Arkham").

O BadLuck é um rolador de dados 3D para RPG, feito para *Call of Cthulhu* (7ª edição). Até a versão
1.6, ele se chamava **Dados de Arkham**. Os dados caem numa mesa de madeira, à luz de velas, e o
resultado é a face que ficou para cima, como num dado de verdade. O app abre no navegador do celular ou
do computador, pode ser instalado na tela inicial e, depois da primeira abertura, funciona sem internet.
Desde a versão 1.2, o Guardião e até 6 jogadores podem rolar juntos, cada um no seu aparelho, pela
**mesa compartilhada**.

## Sumário

1. [Onde abrir](#1-onde-abrir)
2. [Instalar na tela inicial](#2-instalar-na-tela-inicial)
3. [A tela](#3-a-tela)
4. [Rolar os dados](#4-rolar-os-dados)
5. [O d100: bônus, penalidade, crítico e desastre](#5-o-d100-bônus-penalidade-crítico-e-desastre)
6. [Vários dados juntos](#6-vários-dados-juntos)
7. [Atalhos e fórmulas favoritas](#7-atalhos-e-fórmulas-favoritas)
8. [Som, ambiente e vibração](#8-som-ambiente-e-vibração)
9. [Mesa compartilhada](#9-mesa-compartilhada)
10. [Ficha do investigador](#10-ficha-do-investigador)
11. [O que fica guardado, e onde](#11-o-que-fica-guardado-e-onde)
12. [Atualizações e versões](#12-atualizações-e-versões)
13. [Limitações atuais](#13-limitações-atuais)
14. [Problemas comuns](#14-problemas-comuns)
15. [O que vem por aí](#15-o-que-vem-por-aí)

## 1. Onde abrir

| | Endereço | Versão | O que tem |
| --- | --- | --- | --- |
| **Oficial** | https://webersoncosta.github.io/badluck/ | 1.9 | Tudo o que está neste guia |
| **Teste** | https://webersoncosta.github.io/badluck-teste/ | 1.9 (teste 32) | É onde as novidades aparecem primeiro, para testar; por enquanto, igual ao oficial |

- O endereço é todo em **letras minúsculas**: com maiúsculas, aparece "página não encontrada".
- O nome do app e o número da versão aparecem pequenos no canto de baixo da tela, à direita:
  **BadLuck · v1.9** no oficial e **BadLuck · v1.9 · teste 32** no teste, em vermelho. O número depois
  de "teste" sobe a cada envio: é o jeito de saber se a versão nova já chegou.
- Os dois endereços não se misturam. Cada um guarda à parte as preferências, as fórmulas favoritas
  e a cópia para usar sem internet. Instalado, o oficial se chama **BadLuck** e o teste,
  **BadLuck Teste**.
- A mesa compartilhada também é separada: o endereço oficial usa a mesa oficial, e o de teste, a
  mesa de teste. Os valores do investigador guardados num endereço não passam para o outro.

## 2. Instalar na tela inicial

Não é obrigatório: o app funciona direto no navegador. Instalado, ele ganha um ícone e abre em
tela cheia.

**Android (Chrome)**
1. Abra o endereço no Chrome.
2. Toque no menu **⋮** (no alto, à direita).
3. Toque em **Instalar app** (em alguns aparelhos, **Adicionar à tela inicial**) e confirme.

**iPhone (Safari)**
1. Abra o endereço no **Safari** (no iPhone, só o Safari instala apps assim).
2. Toque em **Compartilhar** (o quadrado com uma seta para cima).
3. Toque em **Adicionar à Tela de Início** e depois em **Adicionar**.

**Computador:** o Chrome e o Edge também oferecem instalar (procure **Instalar** no menu), mas no
navegador ele funciona igual.

Depois da primeira abertura, o app funciona sem internet. Só a mesa compartilhada precisa de
conexão.

### Quem já usava o Dados de Arkham

O app mudou de nome e de endereço em 13/12/2026, junto com a versão 1.7.

- **Links, favoritos e convites antigos** continuam valendo: o endereço antigo leva sozinho ao novo. Na
  primeira vez, o app antigo ainda aparece por alguns segundos; se você já estiver usando, a troca espera
  você sair do app.
- **O ícone na tela inicial** não muda sozinho. Tocando nele, aparece o aviso **O app mudou de
  endereço**, com os passos: abrir o endereço novo, instalar e apagar o ícone antigo.
- **O que estava guardado** (preferências, fórmulas favoritas e valores) continua no endereço novo, no
  Android e no computador, se for o mesmo navegador. **No iPhone, o ícone novo começa vazio.**

## 3. A tela

- **No alto, à direita:** os botões **Som**, **Ambiente**, **Ficha** e **Mesa**.
- **No meio:** a mesa de madeira, com velas, um livro antigo e papéis. É ali que os dados caem.
- **Embaixo, a bandeja:** os dados **D4, D6, D8, D10, D12, D20** e **D100**. Logo acima deles:
  - com o d100 escolhido: **penalidade 2 · 1**, **Normal** e **bônus 1 · 2**;
  - com os outros dados: **★** (atalhos), a **fórmula** (com o **×**) e o **número fixo** (**−** e
    **+**).
- **Com um teste ou uma arma da ficha prontos**, uma faixa acima da bandeja mostra o nome e o valor (veja
  "Rolar um teste pela ficha" e "Atacar com uma arma").
- **Dentro de uma mesa compartilhada**, aparece mais uma linha acima da bandeja:
  quem vê a rolagem, **Rótulo**, **Rolagens** e, para os jogadores, os valores do investigador
  (**PV · SAN**).
- **No canto de baixo, à direita:** o nome do app e o número da versão.

## 4. Rolar os dados

1. Escolha o dado na bandeja.
2. Toque na mesa (no computador, clique). Os dados saem da beira da mesa na direção do ponto
   tocado.
3. Quando todos param, o resultado aparece grande, no lugar da tela em que cobre menos os dados.
   Ele some sozinho depois de uns 3 segundos (4 nos críticos e nos testes da ficha), ou com um toque na
   mesa. Depois disso, o próximo toque lança de novo.

**De onde vem o número.** O resultado é sempre a face que ficou para cima depois que os dados
rolam de verdade, pela física: nada é sorteado antes. As faces saem por igual, o que foi conferido
com milhares de lançamentos. Dado que para torto, ou em cima de outro, leva um empurrão e rola de
novo; isso só apressa o fim, e o número continua vindo da face.

**Quanto demora.** Com um dado, de 1,5 a 2,5 segundos (uns 3 no d12, que rola mais); uns 2,4
segundos com o d100 e de 2,4 a 3 com 8 dados.

**O que mudou na versão 1.3.** Os dados ficaram menores (82% do tamanho de antes) e não tremem mais
quando estão quase parados. Com um dado, o resultado sai no mesmo tempo de antes; com vários, mais
rápido (com 8 dados, uns 3 segundos em vez de 4). O empurrão do dado torto ficou mais raro com
vários dados e mais discreto: primeiro um toque leve, que acontece enquanto os outros ainda estão
assentando. Com 8 dados, o dado tirado do lugar e solto de novo acontece metade das vezes de antes.
E a física não depende mais da velocidade do aparelho: num celular mais lento, os dados não andam
mais em câmera lenta.

## 5. O d100: bônus, penalidade, crítico e desastre

O d100 é feito de **dois d10**: um de pedra para as dezenas (00 a 90) e um de osso para as
unidades (0 a 9). O resultado é a soma, como "30 + 7" = 37. **00 com 0 vale 100.**

**Dados de bônus e de penalidade.** Com o d100 escolhido, toque em **bônus 1** ou **2**, ou em
**penalidade 1** ou **2**, antes de lançar. Cada um põe mais um dado de dezenas na mesa, lançado
junto com os outros.

- **Bônus:** cada dezena é somada à mesma unidade, e fica o **menor** resultado.
- **Penalidade:** fica o **maior** resultado.
- Como 00 com 0 vale 100, nesse caso a dezena 00 é a pior, e não a melhor, como manda o livro.
- No resultado aparecem todas as dezenas: as descartadas vêm riscadas, e os dados delas ficam
  apagados na mesa.
- Depois de cada lançamento, a escolha volta sozinha para **Normal**, para ninguém esquecer o bônus
  ligado.

**Crítico e desastre** (só no d100, olhando o resultado final):

- **01 é "Sucesso crítico":** as velas se inflamam em verde e soa um acorde estranho.
- **100 é "Desastre":** as velas quase se apagam, em vermelho, e soa um ronco grave.

Rolando o d100 direto, o app não sabe o valor da perícia, e só esses dois aparecem. Rolando **pela ficha**,
ele sabe, e diz o nível de sucesso inteiro (veja "Rolar um teste pela ficha").

## 6. Vários dados juntos

Dá para rolar vários dados de uma vez e somar um número fixo, como **2d6 + 6** ou **1d4 + 1d20 +
3**. O app tem dois modos de montar a rolagem.

**Modo dado único** (quando o app abre e depois do **×**)

- **Um toque em outro dado troca:** no 1d4, um toque no d20 deixa 1d20.
- **Toque duplo** (dois toques rápidos) **em outro dado soma** e entra no modo montagem: no 1d4, um
  toque duplo no d20 deixa 1d4 + 1d20. No computador, vale o clique duplo.
- **Tocar no dado que já está escolhido soma mais um:** no 1d6, um toque no d6 deixa 2d6.
- Os botões **−** e **+** também entram no modo montagem.

**Modo montagem** (a partir da primeira soma)

- **Cada toque num dado soma mais um.** O número em cima do botão mostra quantos dados daquele
  tipo há.
- A fórmula acende, e a palavra **somando** aparece em cima dela: o próximo toque soma, e não
  troca.
- Depois de lançar, a fórmula continua montada, para rolar o mesmo dano quantas vezes quiser.
- O **×** sai do modo montagem e volta a um dado só (o último que você tocou).
- O **d100** nunca entra na soma: tocar nele troca para o d100 e sai do modo montagem.

**Detalhes**

- O toque duplo não atrasa a troca: o primeiro toque já troca na hora; se o segundo vier logo (em
  menos de ⅓ de segundo), o dado de antes volta e os dois ficam somados. Por isso, para ter 2d20
  estando no 1d4, toque no d20, espere um instante e toque de novo.
- **Número fixo:** **−** e **+** tiram ou somam (segure para ir mais rápido), de −99 a +99.
- **Resultado:** o total grande e, embaixo, a conta com cada dado e o número fixo ("5 + 3 + 6 =
  14").
- **No máximo 8 dados na mesa.** Com mais, a mesa do celular vira um amontoado e o resultado
  demora.
- Ao abrir o app de novo, o último dado ou a última fórmula volta como estava.

**O 1d3.** Como em Call of Cthulhu, é rolado com um d6 (de pedra, para não se confundir com os d6
comuns): 1-2 vale 1, 3-4 vale 2 e 5-6 vale 3. O resultado mostra a conversão ("5→3") e lembra a
regra. O d3 não tem botão na bandeja: ele vem do atalho **1d3** (veja a seguir), e dá para somar
outros dados a ele.

## 7. Atalhos e fórmulas favoritas

O botão **★** abre os **Atalhos**:

- **Prontos:** 3d6 (FOR, CON, DES, APA e POD), 2d6 + 6 (TAM, INT e EDU), 1d3 (soco), 1d4, 1d6 e
  1d10.
- **Minhas fórmulas:** as suas favoritas. Para guardar uma, monte a fórmula, abra os atalhos e
  toque em **☆ Salvar**. Cabem até 12; o **×** de cada uma apaga.

Atalhos de um dado só (1d3, 1d4…) ficam no modo dado único; os de vários dados (3d6, 2d6 + 6) já
vêm no modo montagem. O soco com bônus de dano (1d3 + 1d4) é o atalho 1d3 e um toque duplo no d4.

## 8. Som, ambiente e vibração

- **Som:** os dados batendo na madeira e os sons do crítico e do desastre.
- **Ambiente:** vento, um zumbido grave e sussurros distantes, o tempo todo.
- Um toque liga ou desliga cada um, e o app lembra a escolha.
- Os navegadores só deixam o som começar depois do primeiro toque na tela. No iPhone, deixe o modo
  silencioso desligado para ouvir.
- **Vibração** (só no Android): um toque leve ao lançar, outro quando os dados param e um padrão
  diferente no crítico e no desastre.

## 9. Mesa compartilhada

O Guardião e até 6 jogadores rolam juntos, cada um no seu aparelho, por exemplo numa call do
Discord. Toda rolagem feita dentro da mesa aparece para os outros, do jeito que cada um pode ver.
Não há cadastro nem turnos: qualquer um rola quando quiser.

### Criar a mesa (Guardião)

1. Toque em **Mesa** e, em "É o Guardião?", em **Criar uma mesa nova**.
2. Responda se os jogadores veem os valores uns dos outros (PV, SAN, Sorte e PM): **Não: só o
   Guardião vê** ou **Sim: todos veem**. A escolha vale até o fim da mesa.
3. Aparece o painel da mesa, com o **código** (6 letras e números, como **K7Q X3M**).
4. Para convidar: no computador, **Copiar convite** copia um texto com o link, para colar no
   Discord; no celular, **Convidar** abre o compartilhar (Discord, WhatsApp…).

O Guardião entra com o nome "Guardião". O aparelho que cria a mesa é o do Guardião dela.

### Entrar na mesa (jogadores)

- **Pelo link do convite:** toque no link; a folha **Mesa compartilhada** abre com o código já
  preenchido. Escreva o **nome do investigador** e toque em **Entrar na mesa**.
- **Pelo código:** abra o app, toque em **Mesa**, escreva o nome do investigador e o código e toque
  em **Entrar na mesa**. O código aceita minúsculas, espaço e traço, e não tem letras que se
  confundem (não há 0, O, 1, I nem L).
- A folha fica aberta até a mesa responder ("Entrando na mesa…"). Se algo der errado, a mensagem
  aparece nela. Fechar a folha desiste de entrar.
- O nome (até 30 letras) fica guardado no aparelho para a próxima vez.
- Se o investigador ainda não tem valores neste aparelho, a folha dos valores abre logo depois de
  entrar (veja [Valores do investigador](#valores-do-investigador-pv-san-sorte-e-pm)).

### O painel da mesa

- Mostra o código, o botão de convite, a conexão ("Conectado"), **quem está na mesa** e as
  **rolagens** de todos. Embaixo fica **Sair da mesa** (ou, para o Guardião, **Encerrar a mesa**).
- **Quem está na mesa:** na ordem de entrada, com o Guardião primeiro. O ponto verde aceso é quem
  está conectado agora; "você" marca o seu nome, e "fora da mesa", quem saiu ou caiu. Nomes
  compridos aparecem cortados nessa lista, mas inteiros no histórico.
- **Para o Guardião** (e para todos, se ele deixou), essa lista vira uma tabela com os valores de
  cada um, como **9/11** (atual e máximo). O título dela diz quem vê os valores.
- **No celular**, o painel é uma gaveta: abre pelo **Mesa** ou pelo **Rolagens**. O número em cima
  de **Rolagens** conta as rolagens novas dos outros.
- **No computador**, com a janela larga, o painel fica sempre à vista, à direita. **Mesa** e
  **Fechar** escondem e mostram.
- Com a mesa ligada, o botão mostra quantos estão conectados (**Mesa · 3**).
- **Pistas** (desde a versão 1.9): para o jogador, depois que o Guardião mostra a primeira,
  as miniaturas das pistas desta mesa, entre a lista e as rolagens. Um toque abre a imagem; **ver todas**
  abre a lista inteira (veja "Documentos e pistas").

### Rolar na mesa

Role como sempre. Dentro de uma mesa, aparece acima da bandeja a linha com quem vê a rolagem,
**Rótulo** e **Rolagens** (e, para o Guardião, **Pistas**, desde a versão 1.9).

**Quem vê a rolagem.** O primeiro botão da linha diz quem vai ver a próxima rolagem, e um toque
troca:

| Quem rola | Escolhas | O normal |
| --- | --- | --- |
| Jogador | **Aberta** (todos veem) ou **Privada** (só o jogador e o Guardião) | Aberta |
| Guardião | **Secreta** (só o Guardião vê) ou **Aberta** | Secreta |

- Depois de cada lançamento, a escolha volta para o normal, como o bônus: um segredo nunca é
  revelado por esquecimento.
- Quem não pode ver recebe só um **sinal de suspense**: um "?" no lugar do número e uma frase como
  "Guardião rolou em segredo" ou "Ana rolou só para o Guardião".
- A proteção é feita na própria mesa, no servidor: o número e o rótulo nunca chegam ao aparelho de
  quem não pode ver, nem escondidos.
- O Guardião vê todas as rolagens. As que nem todos viram aparecem marcadas como "privada" ou
  "secreta", em vermelho.

**Rótulo.** Antes de lançar, toque em **Rótulo** e escreva para que é a rolagem, como
"Furtividade" (até 30 letras). O rótulo:

- vale só para a próxima rolagem e depois se apaga;
- aparece no resultado, acima do número, e para os outros, no aviso e no histórico;
- fica entre os 8 últimos usados, para escolher depois com um toque.

**Rolar sem rótulo** desfaz a escolha.

**Testes pela ficha.** Num teste rolado pela ficha, o nome da perícia já vai como rótulo, e o nível de
sucesso vai junto. Se você também escrever um rótulo, os dois aparecem ("Encontrar · atrás do
piano"). Com uma arma, vai o nome dela ("Faca") e, no dano, "Faca · dano". **O valor da perícia nunca vai para
a mesa.**

**O que aparece para todos**

- **Aviso perto da bandeja:** quando outra pessoa rola, aparece um aviso pequeno com o nome, o
  rótulo e o número ("Ana · Furtividade 37"); num teste pela ficha, também o nível ("Sucesso sólido").
  Ele some em 5 segundos; vários de uma vez ficam empilhados, até 3.
- **Histórico:** a mais nova em cima, com o número, quem rolou, o rótulo, a hora e o que foi rolado
  ("d100 · Sucesso sólido · 1 dado de bônus · 20 30 + 7"), além de "Sucesso crítico" ou "Desastre". O seu
  nome aparece em dourado. A rolagem de outra pessoa que acabou de chegar acende uma vez.

### Valores do investigador (PV, SAN, Sorte e PM)

Cada jogador acompanha os Pontos de Vida, a Sanidade, a Sorte e os Pontos de Magia do investigador.
O Guardião não tem valores próprios.

- **Onde ficam:** o botão perto da bandeja mostra os dois primeiros (**PV 9 · SAN 55**) e abre a folha
  com os quatro. Sem valores ainda, ele aparece como **PV · SAN**, aceso e pulsando.
- **Informar:** escreva o máximo de cada valor na coluna "máximo". O valor atual já começa cheio.
- **Ajustar:** **−** e **+** mudam o valor atual (segure para ir mais rápido), que fica sempre entre 0
  e o máximo.
- **Mudar um máximo depois:** escreva o novo. Quem estava cheio continua cheio; nos outros casos, o
  atual só muda se passar do máximo novo. Apagar o campo apaga aquele valor.
- **Guardados no aparelho:** os valores ficam ligados ao nome do investigador (maiúsculas não fazem
  diferença) e voltam sozinhos na próxima sessão, em qualquer mesa. Outro nome começa com os valores
  vazios.
- **Sem conexão:** dá para ajustar do mesmo jeito; os valores vão para a mesa quando a conexão voltar.
- **Com a ficha do investigador:** os máximos vêm da ficha e aparecem tracejados na folha dos valores,
  sem dar para escrever; o valor atual é o mesmo na ficha e na folha (veja "Ficha do investigador").

**Quem vê e quem muda**

| | Vê os valores de um jogador | Muda os valores |
| --- | --- | --- |
| O próprio jogador | Sim | Sim |
| O Guardião | Sim, em tempo real, na lista de quem está na mesa | Não |
| Os outros jogadores | Só se o Guardião escolheu **Sim: todos veem** ao criar a mesa | Não |

Se o Guardião escolheu **Não: só o Guardião vê**, a proteção é feita na própria mesa, no servidor,
como nas rolagens privadas: os números dos outros nunca chegam ao aparelho de um jogador, nem
escondidos.

### Alertas para o Guardião (desde a versão 1.4)

Quando um jogador ajusta os valores, o app do Guardião lembra a regra da 7ª edição nos casos que
podem passar despercebidos no meio da cena. São lembretes curtos: quem decide é o Guardião.

| Quando | O lembrete |
| --- | --- |
| Perda de 5 ou mais de SAN de uma vez | Teste de INT: se passar, insanidade temporária (1D10 horas, começando por um surto de loucura); se falhar, a mente bloqueia a lembrança |
| Perda de um quinto ou mais da SAN na sessão | Possível insanidade indefinida, sem teste de INT, se tudo foi num mesmo dia de jogo |
| SAN chegou a zero | Insanidade permanente |
| Perda de metade do PV máximo ou mais de uma vez | Lesão grave: marcar na ficha e teste de CON para não desmaiar |
| PV chegou a zero | Inconsciente; com uma lesão grave, morrendo (teste de CON a cada rodada). E um golpe do PV máximo ou mais mata na hora |

- **Como aparece:**
  - **No alto da tela:** um aviso com o nome, o valor de antes e o de agora (**Ana · SAN 55 → 49**) e
    o lembrete. Ele some sozinho depois de uns 10 segundos, ou antes, com **Entendi**; no PC, com o
    mouse em cima, ele espera. No PC cabem até 3 de uma vez; no celular, um, com "mais 1 alerta
    esperando" embaixo.
  - **No histórico das rolagens:** o alerta fica marcado **só você vê**, com o lembrete inteiro. Ele
    só sai quando o Guardião toca em **Apagar**, embaixo dele.
  - **Na lista de quem está na mesa:** o jogador fica destacado em vermelho, com um "!", enquanto tiver
    algum alerta no histórico.
- **Toques seguidos contam como uma perda só.** O jogador ajusta com − e +, um toque de cada vez.
  O app do Guardião espera ele parar: quando o valor fica 4 segundos sem mudar, tudo o que mudou
  desde o primeiro toque conta como uma mudança só (cinco toques no − são uma perda de 5). Se o
  jogador errar e corrigir nesse tempo, vale só o resultado. Por isso o alerta aparece uns 4
  segundos depois do último toque.
- **"Na sessão":** o app conta a partir do maior valor de SAN que o jogador teve desde que entrou
  nesta mesa.
- **Só o Guardião:** os alertas são feitos no aparelho dele, com os valores que a mesa já mostra para
  ele. A mesa não sabe dos alertas, e os jogadores não recebem nada. Fechar e abrir o app não perde os
  alertas do histórico (o aviso no alto não volta); encerrar a mesa apaga todos.
- Mexer no máximo de um valor (acertar a ficha) não conta como perda. Metades e quintos arredondam
  para baixo, como a metade e o quinto das perícias (com PV máximo 11, metade é 5).

### Tirar alguém da mesa (desde a versão 1.4)

Para um lugar ocupado por engano, ou de alguém que trocou de aparelho e apareceu duas vezes.

1. No painel da mesa, toque em **Tirar alguém**, ao lado de "Na mesa": aparece um **×** em cada
   jogador.
2. Toque no **×** de quem vai sair e confirme. **Pronto** esconde os × sem tirar ninguém.

- A pessoa sai na hora, com o aviso "O Guardião tirou você desta mesa". Se estava fora, recebe o aviso
  ao voltar: o app não entra mais sozinho naquela mesa.
- Ela pode entrar de novo com o código, se houver vaga, num lugar novo. Os valores dela voltam, porque
  ficam no aparelho dela.
- As rolagens antigas dela continuam no histórico, com o nome. As privadas antigas dela ficam só para o
  Guardião, nem ela vê mais.
- A proteção é feita na própria mesa, no servidor: só o Guardião consegue tirar alguém.

### Documentos e pistas (desde a versão 1.9)

O Guardião mostra imagens aos jogadores: uma carta, um mapa, a foto de um recorte de jornal. Para todos, ou só
para quem ele escolher.

**Antes da sessão (Guardião)**

1. Toque em **Mesa** e em **Preparar as pistas da sessão** (dentro de uma mesa, é o botão **Pistas**, perto
   da bandeja).
2. Toque em **Escolher imagens** e escolha uma ou várias. No computador, dá também para colar um print
   (Ctrl+V) ou arrastar as imagens para a folha.
3. Cada imagem ganha um nome provisório ("Pista 1", "Pista 2"…). Troque pelo nome que os jogadores vão ver,
   como "Carta do tio" (até 40 letras). O Enter passa para o nome da próxima.

As imagens ficam guardadas só no aparelho em que foram escolhidas, até a hora de mostrar. **Prepare no
aparelho em que vai jogar**: as pistas escolhidas no computador só podem ser mostradas do computador.

**Na hora certa (Guardião)**

1. Dentro da mesa, toque em **Pistas**, perto da bandeja, e na pista.
2. Em **Quem vê**, deixe **Todos** ou toque nos nomes dos jogadores que vão receber.
3. Toque em **Mostrar a todos** (ou **Mostrar a Ana**…). Embaixo do nome, a lista diz a quem ela já foi
   ("mostrada a Ana").

- **Ver grande** abre a imagem para você; numa pista já mostrada, é lá que você aponta (veja "Apontar",
  abaixo).
- **Mostrar de novo**, a mais alguém, não manda a imagem outra vez: a mesa já a tem.
- **Recolher** (pede confirmação) tira a pista da lista de todos os jogadores, na hora ou quando eles voltam
  à mesa, e apaga a imagem da mesa. Quem já viu, já viu. Uma pista recolhida pode ser mostrada de novo.
- **Apagar** tira uma pista que não está à vista da sua lista.

**O que os jogadores veem**

- **Quem recebeu:** a imagem abre sozinha, em tela cheia, com o nome e para quem ela foi ("só para você",
  "para todos", "para você e Bento"). Para ampliar, dois dedos ou dois toques no ponto que quer ver (no
  computador, a roda do mouse); arraste para andar pela imagem. **Fechar** (ou o voltar do celular) volta para
  a mesa.
- **Quem estava ocupado** (no meio de um lance, ou com a ficha ou outra folha aberta) recebe um aviso no alto
  da tela, "O Guardião mostrou: Carta do tio · toque para ver", que fica até a pessoa tocar nele.
- **Quem não recebeu** vê um aviso que passa: "O Guardião mostrou algo a Ana", sem o nome nem a imagem. Se
  já tinha a pista, o aviso diz o nome dela.
- A proteção é feita na própria mesa, no servidor: a imagem e o nome nunca chegam ao aparelho de quem não
  pode ver, nem escondidos.
- Quem chega depois, ou volta de uma queda, recebe as pistas que pode ver; a mais nova, se foi mostrada há
  menos de 10 minutos e a pessoa ainda não abriu, abre sozinha.

**Reler depois (jogadores)**

- No painel da mesa, as miniaturas das pistas desta mesa: um toque abre.
- Na folha da **Mesa**, **Reler as pistas recebidas** abre a lista de todas, com a data e para quem
  foram, também depois do fim da mesa e sem internet. **Apagar** tira da lista as de mesas passadas.

**As imagens**

- Fotos, prints e imagens salvas (JPG, PNG e os outros que o navegador abre). O app reduz cada uma antes de
  mandar (até uns 3 milhões de pontos e 1,4 MB), para chegarem rápido pela internet do celular.
- A mesa guarda até 40 pistas à vista, e as imagens se apagam com ela (no fim da mesa ou depois de 6 horas
  sem uso).
- Quem está com uma versão mais antiga do app não recebe as pistas: vê o aviso "Versão nova do app · toque
  para atualizar", e elas chegam depois da atualização.

**Apontar (todos que estão vendo)**

Com a imagem aberta, toque num ponto dela (no computador, clique): um círculo acende ali, com o seu nome, na
tela de todos que estão vendo aquela imagem. Serve para dizer "olhem aqui" sem precisar descrever o lugar.

- O Guardião aponta em **Ver grande**, depois de mostrar a pista. Os jogadores apontam na imagem que receberam
  (a que abriu sozinha, ou pelas miniaturas do painel da mesa).
- Cada um tem a sua cor, e o seu círculo aparece para você mesmo como "Você". Ele some sozinho em uns 6
  segundos; apontar de novo o leva para o ponto novo.
- O toque aponta depois de uma pausa curta: dois toques seguidos continuam ampliando, e arrastar continua
  andando pela imagem.
- Se você ampliou outro pedaço da imagem, o círculo de quem apontou espera na borda da tela, com uma seta para
  o lado do ponto. Toque nele para ir até lá.
- Só vê o círculo quem está com aquela imagem aberta na hora. Quem abre depois não vê os círculos de antes.
- A mesa entrega o ponto só a quem pode ver aquela pista, e não guarda nada.

### Quando a conexão cai

- O app reconecta sozinho e volta para o mesmo lugar, com o histórico. Fechar o app e abrir de novo
  também volta para a mesa.
- Se a conexão some por mais de 3 segundos, aparece acima da bandeja **"Sem conexão com a mesa ·
  reconectando…"**, que some quando ela volta. Quedas rápidas passam sem aviso.
- **Rolagem feita sem conexão não se perde:** ela aparece no histórico, apagada, com
  **"enviando…"**, e vai para a mesa quando a conexão voltar, mesmo que o app seja fechado e aberto
  nesse meio tempo. A mesa conta uma rolagem repetida uma vez só.

### Versão do app

- Se alguém na mesa estiver com uma versão mais nova do app, quem ficou com a antiga vê **"Versão
  nova do app · toque para atualizar"**. Um toque atualiza, e o app volta sozinho para a mesa.
- Se a diferença for grande demais para os dois se entenderem, aparece **"App desatualizado · toque
  para atualizar e voltar à mesa"**. A mesa continua guardada até a atualização.

### Sair, encerrar e o fim da mesa

- **Sair da mesa** (jogador) guarda o lugar: entrando de novo com o código, no mesmo aparelho, a
  pessoa volta para ele.
- **Encerrar a mesa** (Guardião) pede confirmação, tira todos e apaga a mesa, com o histórico.
- Uma mesa sem uso se apaga sozinha **6 horas** depois da última entrada ou rolagem.

### Dicas para uma sessão no Discord

- O Guardião cria a mesa pouco antes de começar e cola o convite no chat.
- Cada jogador entra e volta **sempre pelo mesmo link**, no mesmo aparelho (veja as
  [limitações](#13-limitações-atuais)).
- Se o som do app atrapalhar a call, desligue **Som** e **Ambiente**.
- Se alguém não conseguir usar a mesa, pode rolar no app sem mesa e falar o número.
- No fim, o Guardião toca em **Encerrar a mesa**.

### Testar com vários aparelhos num computador só

No endereço de teste, acrescente `?aba` ao endereço (por exemplo,
`https://webersoncosta.github.io/badluck-teste/?aba`). Cada aba aberta assim conta como um
aparelho diferente, e o título da aba mostra quem é quem.

## 10. Ficha do investigador

O botão **Ficha**, no alto, abre a ficha do investigador: um formulário como a ficha de papel da 7ª
edição, com as contas já feitas. Funciona dentro e fora de uma mesa, e é preenchido digitando (o app
não rola as características por você).

A ficha aparece num **papel antigo**, claro e amarelado, com tinta escura,
para ler sem cansar a vista. O resto do app continua escuro, à luz das velas.

Ela tem os dois lados, como a de papel. Os botões **Frente** e **Verso**, no alto, trocam de lado, e cada
lado volta para onde você tinha parado. Na frente ficam as características, os valores, as armas e as
perícias; no verso, os antecedentes, o equipamento e o dinheiro.

No celular, a mesa de dados **descansa enquanto a ficha está aberta**: a ficha rola mais leve e o
aparelho trabalha menos. A mesa volta assim que você fecha a ficha. Se os dados ainda
estiverem rolando quando ela abrir, o resultado sai normalmente.

**Preencher a frente**

- **Época:** no alto, **Década de 1920** ou **Era Moderna**. As contas são as mesmas; a época só muda
  as perícias que já vêm na ficha. A moderna tem Eletrônica e Usar Computadores e não traz Cavalgar
  (que pode ser acrescentada, se o Guardião deixar).
- **Identificação:** nome, jogador, ocupação, idade, sexo, residência e local de nascimento. O nome é
  o que guarda a ficha no aparelho: use o mesmo nome com que entra na mesa.
- **Características:** FOR, DES, INT, CON, APA, POD, TAM e EDU. Ao lado de cada uma aparecem a metade
  e o quinto. A nona casa é o **Movimento**, que o app calcula (pela FOR, a DES, o TAM e a idade).
- **Valores:** o app calcula o máximo do PV, do PM e da SAN (99 menos o Mythos de Cthulhu) e a SAN
  inicial (o POD). A **Sorte** é a que você rolou: escreva no campo dela. O campo de cada um é o valor
  atual, o mesmo da mesa.
- **Combate:** Dano Extra e Corpo (pela FOR e o TAM) e Esquivar.
- **Armas:** o **Desarmado** já vem pronto, com o valor de Lutar (Briga). **＋ Adicionar arma** abre um
  quadro para cada uma: o nome, a perícia que ela usa, o dano, o alcance, os ataques, a munição e o
  defeito (copie da tabela de armas do livro). O valor, a metade e o quinto são os da perícia: mudando a
  perícia, a arma acompanha. A lista de perícias da arma mostra primeiro as que estão na ficha; as
  outras valem o valor inicial.
  - No dano, escreva **DX** onde entra o Dano Extra, como em `1d8 + DX`: o botão **Dano** mostra a conta
    pronta (`1d8 + 1d4`). Uma conta como `DX/2` fica como foi escrita.
  - Os botões **Ataque** e **Dano** de cada arma servem para rolar (veja "Atacar com uma arma").
- **Perícias:** em branco, cada perícia fica com o valor inicial, que aparece ao lado do nome. Escreva
  o valor final de quem recebeu pontos. A caixinha à esquerda marca a perícia usada com sucesso, para
  a evolução (o Mythos de Cthulhu e o Nível de Crédito não têm); o app também marca sozinho quando um
  teste dá certo. Em Arte e Ofício, Ciência, Língua, Pilotar e Sobrevivência, escreva a
  especialidade embaixo do nome.
- **Adicionar perícia** (embaixo da lista): especializações com o valor inicial próprio (Lutar com
  Espadas, 20%; Armas de Fogo com Arcos, 15%…), as de Arte e Ofício e Ciência, as incomuns (como
  Hipnose) e uma perícia de nome livre. O **×** tira a perícia acrescentada.
- **Pontos de perícia:** escolha a fórmula da ocupação (EDU × 4, ou EDU × 2 mais APA, DES, FOR ou POD
  × 2; ou **Outro valor**, escrito à mão). Os de interesse pessoal são INT × 2. **Distribuídos** soma
  o que cada perícia tem acima do valor inicial (o Mythos de Cthulhu não conta) e mostra quantos
  sobram, em vermelho se passou.
- O **Enter** do teclado passa para o próximo campo (nos textos do verso, ele quebra a linha).

**Preencher o verso**

- **Antecedentes:** os dez campos da ficha do livro, da descrição pessoal aos encontros com entidades
  estranhas. Cada um cresce com o texto. Os quatro últimos (ferimentos, fobias, tomos e encontros)
  costumam ficar em branco no começo: quem os preenche é o jogo.
- **Equipamento e pertences:** um item por linha.
- **Dinheiro e recursos:** o nível de gastos, o dinheiro e o patrimônio do começo saem do **Nível de
  Crédito** (nas perícias, na frente) e da época, e aparecem apagados. Quando mudarem no jogo, escreva
  por cima; apagando o que escreveu, volta a conta. Em **Detalhes**, de que é feito o patrimônio.

### Rolar um teste pela ficha

Os nomes com um **dadinho** na frente se tocam para rolar: as perícias, as características, a **SAN** e a
**Sorte**.

1. **Toque no nome.** A ficha fecha e o d100 vai para a mesa. Uma faixa acima da bandeja mostra o nome, o
   valor e dois números: o do **sólido** (a metade) e o do **extremo** (um quinto).
2. **Se for o caso**, escolha os dados de bônus ou de penalidade e, na mesa compartilhada, quem vê.
3. **Toque na mesa para lançar.** O resultado já diz o nível.

| Nível | Quando | Com uma perícia de 60 |
| --- | --- | --- |
| **Sucesso crítico** | 01 | 01 |
| **Sucesso extremo** | até um quinto do valor | 02 a 12 |
| **Sucesso sólido** | até a metade | 13 a 30 |
| **Sucesso regular** | até o valor | 31 a 60 |
| **Fracasso** | acima do valor | 61 a 99 |
| **Desastre** | 100; com valor abaixo de 50, de 96 a 100 | 100 |

Os nomes são os do livro. "Difícil" é a dificuldade que o Guardião pede; "sólido" é o sucesso que passa
nela.

**O app informa, e a mesa decide.** Ele diz o nível que saiu e para por aí: não pergunta a dificuldade,
não proíbe nada e não muda a ficha, a não ser a caixinha da evolução. Continuam por voz, do jeito que o
grupo combinar:

- **A dificuldade.** Num teste Difícil, passa quem tirou sucesso sólido ou melhor; num Extremo, só o
  extremo e o crítico.
- **Forçar o teste.** O teste continua pronto na faixa: é só lançar de novo.
- **Gastar Sorte, testes resistidos e combinados**, ou qualquer regra da casa.

**Detalhes**

- **De 96 a 99, com valor 50 ou mais,** aparece embaixo um lembrete: "desastre, se o teste era Difícil ou
  Extremo". No livro, o desastre olha o número de que o teste precisava: com 55, um teste Difícil pede 27,
  e aí 96 já é desastre.
- **SAN e Sorte** usam o valor atual e não têm sólido nem extremo: o resultado diz só "Sucesso" ou
  "Fracasso" (além do crítico e do desastre).
- **Teste de Ideia** é a INT, e **teste de Saber**, a EDU: toque nelas.
- **O teste fica na faixa** depois de rolar. Para sair dele, toque no **×** da faixa, escolha outro dado
  ou toque no **D100**. Bônus, penalidade, rótulo e quem vê voltam ao normal a cada lançamento, como
  sempre.
- **A evolução.** Quando o teste dá certo, o app marca a caixinha da perícia e avisa ("✓ marcada para
  evoluir"). Com dado de bônus ele não marca, como no livro. Se não era para marcar (um teste resistido
  perdido, ou um Difícil que saiu só regular), toque em **evoluir**, na faixa, para desmarcar; para
  marcar, é o mesmo toque. No Mythos de Cthulhu, no Nível de Crédito, nas características, na SAN e na
  Sorte não há caixinha.
- **Perícia em branco** usa o valor inicial. Sem valor nenhum (uma característica ainda não escrita), o app
  avisa e a ficha continua aberta.
- **Perícia de nome livre:** como o nome é um campo de escrever, quem rola é o dadinho.
- **Personagens do Guardião.** O Guardião pode fazer fichas para os personagens dele e rolar por elas. Com
  mais de uma ficha no aparelho, o nome dela aparece na frente ("Carniçal: Furtividade"). Numa rolagem
  **aberta** do Guardião, os jogadores veem só "Furtividade": o nome da ficha não vai.

### Atacar com uma arma

Na ficha, cada arma tem dois botões, **Ataque** e **Dano**, e o Desarmado também.

1. **Toque em Ataque.** A ficha fecha, e a faixa mostra a arma e o valor da perícia que ela usa. É um teste como
   os outros: bônus e penalidade, se for o caso, e um toque na mesa para lançar.
2. **Se acertou, toque em Dano**, na própria faixa: não precisa abrir a ficha de novo. Os dados do dano vão
   para a mesa, já com o Dano Extra.
3. **Toque na mesa para lançar.** O total é o dano. O botão **Ataque**, na faixa, volta para o ataque.

**Quando o ataque sai extremo ou crítico**, o resultado lembra o dano dele. Com um revólver de 1d10:

- "dano máximo: 10": vale para uma arma que bate, como um porrete. É o máximo da arma, com o máximo do Dano
  Extra, sem rolar nada.
- "lâmina ou bala: 1d10 + 10": uma arma que perfura causa o máximo e mais uma jogada do dano dela.

Depois disso, o botão **Dano** já vem com o **extremo** escolhido, e o **normal** fica ao lado, a um toque. O app
não sabe se a arma perfura: quem diz é a mesa. E o dano extremo é só de quem ataca; quem revida causa o dano
normal.

**Detalhes**

- **Espingardas.** Com um dano para cada distância (`4d6/2d6/1d6`), a faixa mostra um botão para cada um, na
  ordem em que foram escritos.
- **Defeito.** Se o número do ataque for igual ou maior que o **Defeito** escrito na arma, o resultado avisa:
  "a arma não dispara (defeito 96)".
- **O que o app não entende fica fora da conta, e ele diz o quê.** Em `2d6 + fogo`, ele rola os 2d6 e mostra
  "fora da conta: fogo". Com `DX/2` ou `½ DX` é igual: a regra de metade de um dado fica com a mesa.
- **Somar ao dano.** O **+** e o **−** do número fixo somam ao dano que está na mesa, e o toque duplo num dado da
  bandeja junta mais um. Trocar de dado, ou o **×**, deixa o dano da arma de lado.
- **A evolução.** Um ataque que acerta marca a caixinha da perícia da arma, como nos outros testes.
- **Na mesa compartilhada**, os outros veem o nome da arma, o número e o nível; no dano, os dados e o total. O
  lembrete do dano extremo também vai, menos numa rolagem aberta do Guardião.
- **O app não desconta nada:** a munição, os PV de quem levou o golpe e a armadura ficam com a mesa.

### A ficha, a mesa e os arquivos

**A ficha e a mesa**

- Os máximos de PV, SAN, Sorte (99) e PM saem da ficha. O valor atual é um só: mudar na ficha ou com
  **−** e **+** perto da bandeja dá no mesmo, e o Guardião recebe na hora, como antes.
- Uma característica nova vale ao terminar o campo: quem estava cheio continua cheio (CON maior, PV
  maior), e nenhum valor passa do máximo novo.
- Na mesa, a ficha do investigador com que você entrou aparece como "**· na mesa**", e o nome dela não
  muda (para trocar, saia da mesa).
- A ficha nunca vai para a mesa nem para o Guardião, nem a frente nem o verso. Vão só os valores (PV, SAN,
  Sorte e PM) e, num teste rolado por ela, o nome do que foi testado e o nível que saiu.

**Várias fichas, arquivo, PDF e apagar**

- **Ficha de** (no alto) mostra as fichas guardadas no aparelho; **＋ Ficha nova** começa outra, que
  fica guardada quando ganha um nome.
- **Salvar em arquivo** gera um arquivo de texto em Markdown (`.md`) com a ficha inteira, inclusive a
  tabela "Valores derivados", com as colunas "Máximo" e "Atual". No Android e no computador, o arquivo
  vai para os downloads; no iPhone e no iPad, abre o compartilhar (Salvar em Arquivos, mandar no
  WhatsApp…). Dá para ler e mudar o arquivo em qualquer editor de texto. O arquivo só tem texto, sem
  cores: o fundo claro ou escuro é o do programa em que você o abre.
- **Abrir arquivo** lê uma ficha salva assim, também em outro aparelho. Se já existe uma ficha com o
  mesmo nome, o app pergunta antes de trocar.
- **Salvar em PDF** faz uma folha A4, frente e verso, com a ficha inteira, no
  mesmo papel claro e com as mesmas letras, para ler fora do app, mandar para alguém ou imprimir. O PDF
  é salvo do mesmo jeito que o arquivo.
  - Os números mais escuros são os que você escreveu; os mais claros, o valor inicial.
  - As linhas que sobram, nas armas e no verso, são para escrever à mão depois de imprimir. Se os textos
    não couberem no verso, a ficha continua em outra página.
  - Na impressão, o papel antigo fica de fora e a folha sai branca, para não gastar tinta. Isso depende
    do leitor de PDF: alguns imprimem o papel junto.
  - O app **não** abre o PDF de volta: para levar a ficha para outro aparelho, use **Salvar em
    arquivo**.
  - Na ficha nova, os dois botões de salvar só acendem depois que ela ganha um nome.
- **Apagar esta ficha** pede confirmação e não dá para desfazer. Os valores da mesa continuam.

## 11. O que fica guardado, e onde

**No seu aparelho** (só nele; limpar os dados do navegador apaga tudo isso):

- se **Som** e **Ambiente** estão ligados, o último dado ou fórmula e as fórmulas favoritas;
- na mesa compartilhada: o nome do investigador e os valores dele, os últimos rótulos, a mesa em que
  você está, as rolagens esperando conexão e uma chave sorteada que identifica o aparelho;
- as fichas dos investigadores, ao lado dos valores;
- no aparelho do Guardião, os alertas da mesa atual, que se apagam ao encerrar a mesa;
- as pistas: as que o Guardião preparou, com as imagens, e as que cada jogador recebeu, até
  ele apagar (ou o Guardião recolher).

**Na mesa compartilhada** (no servidor, só enquanto a mesa existe): o código, a escolha de quem vê
os valores, os nomes dos investigadores e os valores deles, um resumo da chave de cada aparelho (a
chave mesmo nunca sai do aparelho), as rolagens e as pistas mostradas (o nome, a quem e a imagem; uma pista
recolhida perde a imagem na hora). Tudo se apaga quando o Guardião encerra a mesa ou depois de 6 horas sem
uso. As imagens não ficam num endereço público: só os aparelhos da mesa que podem vê-las conseguem baixá-las.

- Ninguém cria conta. Não se pede e-mail, telefone nem nome real.
- O servidor não grava registros (logs) nem endereços de internet.
- O histórico não fica guardado no aparelho: ao voltar, a mesa manda de novo o que cada um pode
  ver.
- Rolar sozinho, fora de uma mesa, não manda nada para a internet: o app só busca as atualizações
  dele mesmo.

## 12. Atualizações e versões

- O app guarda no aparelho uma cópia inteira da versão em uso e sempre abre dela (por isso funciona
  sem internet).
- Quando há versão nova, ela é baixada inteira em segundo plano e só entra quando está completa: o
  app nunca fica "meio atualizado".
- A troca acontece num momento em que ninguém está usando: logo ao abrir o app, antes do primeiro
  toque, ou quando o app sai da tela (troca de app, tela apagada).
- Se o número do canto não mudar alguns minutos depois de uma atualização, feche o app de vez e
  abra de novo.
- Na primeira vez que se abre, ainda não há cópia, e cada arquivo vem da internet. Se um deles trava no
  caminho, o app percebe (10 segundos sem chegar nada) e abre de novo sozinho, da cópia (desde a versão 1.8).

| Versão | Publicada em | O que trouxe |
| --- | --- | --- |
| 1.0 | 29/10/2026 | Os dados d4 a d20 e o d100, com dados de bônus e de penalidade, crítico e desastre |
| 1.1 | 30/10/2026 | Vários dados juntos (fórmulas como 2d6 + 6), o 1d3, atalhos e fórmulas favoritas, os modos dado único e montagem, atualizações sem mistura de versões e o número da versão no canto |
| 1.2 | 06/11/2026 | A mesa compartilhada, com os valores do investigador (PV, SAN, Sorte e PM) |
| 1.3 | 13/11/2026 | Dados menores, sem tremor, e empurrões mais raros e mais discretos |
| 1.4 | 14/11/2026 | Na mesa compartilhada, os alertas do Guardião (SAN e PV) e tirar alguém da mesa |
| 1.5 | 14/11/2026 | Os avisos dos alertas somem sozinhos e o histórico só apaga no "Apagar"; no PC, a folha dos valores não fecha mais ao clicar num campo |
| 1.6 | 15/11/2026 | A logo nova, em 3D, nos ícones do app e na prévia dos links (o convite da mesa) |
| 1.7 | 13/12/2026 | A ficha do investigador, frente e verso, que se salva em arquivo e em PDF; o nome novo, BadLuck, com endereço novo; o alto da tela livre para os dados |
| 1.8 | 14/12/2026 | Rolar um teste tocando na ficha, com o nível de sucesso no resultado e a marca da evolução; o ataque e o dano de cada arma; a primeira abertura se recupera sozinha quando a internet trava num arquivo |
| 1.9 | 15/12/2026 | Na mesa compartilhada, os documentos e pistas: o Guardião mostra imagens a todos ou a quem escolher, os jogadores as releem depois, e quem está vendo aponta um ponto da imagem com um toque |

## 13. Limitações atuais

**Dados e regras**

- Só há um tema, o de Call of Cthulhu. Não há vantagem e desvantagem de D&D nem outros sistemas,
  por enquanto.
- Dados: d4, d6, d8, d10, d12, d20, d100 e o d3 (rolado com um d6). Não há d2 (moeda), d30, dados
  Fate nem dados personalizados.
- As fórmulas só somam: grupos de dados e um número fixo de −99 a +99. Não dá para subtrair dados,
  multiplicar, ficar só com os maiores, rolar de novo os menores nem fazer dados "explodirem".
- No máximo 8 dados de uma vez. O d100 não entra em fórmulas.
- Bônus e penalidade só no d100, até 2 de cada.
- O d3 só vem pelo atalho 1d3: dá para somar outros dados a ele, mas não montar 2d3.
- Rolando o d100 direto, sem passar pela ficha, o app não sabe o valor da perícia: mostra só o crítico
  (01) e o desastre (100). O nível de sucesso vem dos testes pela ficha.
- Fora da mesa compartilhada não há histórico: o resultado some depois de alguns segundos.

**Aparelhos**

- Precisa de um navegador atual, com 3D (WebGL). Celulares antigos podem ficar lentos.
- A primeira abertura precisa de internet; depois, só a mesa compartilhada precisa.
- Vibração só no Android: o iPhone não deixa sites vibrarem.
- O som só começa depois do primeiro toque; no iPhone, só com o modo silencioso desligado.
- As favoritas e as preferências ficam só no aparelho: não passam para outro aparelho, nem do teste
  para o oficial.

**Mesa compartilhada**

- Até 6 jogadores e o Guardião.
- **Cada navegador conta como um aparelho.** Quem entra por um caminho e volta por outro ocupa mais
  um lugar e aparece duas vezes na lista (uma delas "fora da mesa"). Isso acontece mais no iPhone,
  onde o navegador de dentro do Discord, o Safari e o ícone na tela de início guardam coisas
  separadas.
- Um lugar só fica livre quando o Guardião tira alguém da mesa (veja "Tirar alguém da mesa"):
  "Sair da mesa" guarda o lugar de quem saiu.
- O Guardião é o aparelho que criou a mesa: em outro aparelho ou navegador, ele entra como
  jogador. O Guardião não tem "Sair da mesa", só "Encerrar a mesa".
- "Encerrar a mesa" sem conexão só tira o Guardião: a mesa continua existindo e se apaga sozinha 6
  horas depois do último uso.
- Jogador não rola em segredo: a privada é sempre vista pelo Guardião, e a secreta é só do
  Guardião.
- A escolha de quem vê e o rótulo valem para uma rolagem só.
- O histórico mostra as últimas 100 rolagens e some com a mesa: não dá para salvar nem exportar.
- Rolagens feitas sem conexão: até 20 esperando (passando disso, as mais antigas são descartadas).
  A hora que aparece é a da chegada à mesa, e "Sair da mesa" descarta as que ainda esperam.
- Os avisos perto da bandeja são só das rolagens ao vivo: as que chegaram enquanto o app estava
  fechado aparecem só no histórico.
- O número vem do aparelho de quem rolou. A mesa recusa números impossíveis (como 25 em 3d6), mas
  não impede trapaça de quem mexer no app.
- Qualquer pessoa com o código pode entrar enquanto houver lugar: não há senha.
- No iPhone, o link do convite abre no Safari (ou no navegador do Discord), e não no app instalado.
  Por isso o código continua sendo o caminho principal.
- Os dados dos outros não aparecem em 3D, só o resultado, no aviso e no histórico. Não há som para
  as rolagens dos outros.
- Não há chat: a conversa continua no Discord.
- Valores do investigador:
  - são só PV, SAN, Sorte e PM: escritos à mão, ou saindo da ficha;
  - os alertas para o Guardião são só de SAN e PV (veja "Alertas para o Guardião");
  - o Guardião não altera os valores de ninguém, e a escolha de quem vê não muda depois de criar a
    mesa;
  - ficam só no aparelho: não passam para outro aparelho nem para outro navegador;
  - o valor atual não passa do máximo nem fica abaixo de 0, e o máximo vai até 999;
  - quem sai da mesa continua aparecendo para o Guardião com os últimos valores que mandou.
- Alertas do Guardião:
  - o app só vê os valores, e não de onde veio a perda: duas perdas de verdade em menos de 4
    segundos viram uma só, e uma pausa de mais de 4 segundos no meio dos toques divide uma perda em
    duas. Por isso os lembretes dizem "se veio de uma rolagem só" e "se foi um golpe só";
  - a regra da insanidade indefinida fala em um quinto da SAN num mesmo dia de jogo; o app conta a
    sessão, desde que o jogador entrou na mesa;
  - o app só sabe das lesões graves que viu nesta mesa, e não das de sessões anteriores;
  - o PV não desce abaixo de zero, então o app não vê se um golpe passou do PV máximo;
  - ficam só no aparelho do Guardião: em outro aparelho, ele não vê os alertas de antes;
  - não há alertas de Sorte nem de PM.
- Documentos e pistas:
  - só imagens: não há PDF, texto nem som. Um formato que o navegador não abre (como o HEIC, no computador)
    é recusado com um aviso;
  - o app reduz as imagens: num mapa muito grande, cheio de letras miúdas, elas podem perder um pouco de
    nitidez;
  - as preparadas ficam no aparelho em que foram escolhidas: não passam para outro aparelho, nem do teste
    para o oficial;
  - até 40 pistas à vista numa mesa, com nomes de até 40 letras;
  - mostrar e receber precisam de internet; reler, não;
  - "Recolher" tira a pista da lista dos jogadores, mas não desfaz o que eles já viram (nem um print);
  - o apontar vale só para quem está com a imagem aberta na hora, e só numa pista à vista na mesa (não numa
    ainda não mostrada, nem numa de uma mesa passada);
  - o toque que aponta espera uma fração de segundo, para não confundir com os dois toques que ampliam.
- A mesa roda num servidor no leste dos Estados Unidos (o atraso é de uma fração de segundo), no
  plano gratuito do Cloudflare. Se um limite diário estourar (muito improvável numa sessão), a mesa
  compartilhada para até as 21h de Brasília; rolar sozinho continua funcionando.

**Ficha do investigador**

- Até 12 armas (fora o Desarmado), 40 perícias a mais, 1.000 letras em cada antecedente e 1.500 no
  equipamento. O app não traz a lista de armas do livro: os dados de cada uma são escritos à mão.
- Da ficha de papel, ficaram de fora o quadro dos companheiros investigadores e o resumo das regras.
- É preenchida digitando: o app não rola as características, não aplica as mudanças da idade nem
  confere se os pontos foram para as perícias da ocupação. Ele só faz as contas e soma os pontos.
- As contas de Dano Extra, Corpo e Movimento, as fórmulas de ocupação e o dinheiro do começo (pelo Nível
  de Crédito) seguem as regras da 7ª edição que conferimos fora do livro: vale conferir com as tabelas do
  livro.
- Fica só no aparelho: para outro aparelho, salve em arquivo e abra lá.
- O Guardião não vê as fichas, só os valores.
- O app faz um PDF, mas não lê nenhum: nem o que ele mesmo fez, nem uma ficha em PDF já preenchida.
- Testes e armas pela ficha:
  - o app não sabe a dificuldade que o Guardião pediu, não compara testes resistidos, não gasta Sorte e
    não desconta a SAN perdida: ele só diz o nível de cada rolagem;
  - nas armas, ele não conta a munição, não tira PV de ninguém e não sabe quais perfuram. O dano de um
    sucesso extremo e o defeito seguem as regras da 7ª edição que conferimos fora do livro: vale conferir com
    o capítulo de combate. O dano de uma arma cabe em até 8 dados, do d3 ao d20;
  - a evolução (rolar 1D100 para cada perícia marcada, no fim da aventura) ainda é feita à mão;
  - quem ainda está com a versão 1.7 na mesma mesa vê o nível escrito, sem a cor.

## 14. Problemas comuns

| O que aparece | O que fazer |
| --- | --- |
| Na primeira vez que se abre, a tela fica preta, parada em "Preparando a mesa…" | A internet travou num arquivo. Espere uns 20 segundos: o app abre de novo sozinho. Se ele não abrir, feche e abra de novo (ou recarregue a página) |
| O número do canto continua o antigo depois de uma atualização | Espere alguns minutos, feche o app de vez e abra de novo |
| "O app mudou de endereço" | O ícone é do endereço antigo: siga os passos do aviso para instalar o novo e apague o antigo |
| "404" ou "página não encontrada" | Confira o endereço: é tudo em letras minúsculas, `webersoncosta.github.io/badluck` |
| Sem som | Toque na tela uma vez e confira se **Som** e **Ambiente** estão ligados; no iPhone, desligue o modo silencioso |
| "No máximo 8 dados na mesa" | Tire um dado da fórmula ou role em duas vezes |
| O botão **PV · SAN** está pulsando | O investigador ainda não tem valores: toque nele e escreva os máximos (ou preencha a ficha) |
| Os máximos aparecem tracejados e não mudam | Eles vêm da ficha: mude a característica na ficha (botão **Ficha**) |
| Os valores da ficha não aparecem na mesa | A ficha precisa ter o mesmo nome com que você entrou na mesa |
| Uma arma mostra "—" no lugar do valor | Escolha a perícia que ela usa; "(fora da ficha)" quer dizer que a perícia foi tirada da ficha |
| "Falta o valor de …: escreva na ficha para poder rolar." | A característica (ou a SAN, ou a Sorte) ainda está em branco: escreva o valor e toque no nome de novo |
| Uma arma não mostra o botão **Ataque**, ou o **Dano** | O ataque precisa da perícia da arma; o dano, de dados no campo **Dano**, como `1d8 + DX` |
| "Esse dano não cabe na mesa…" | São até 8 dados, do d3 ao d20: role em partes, pela bandeja |
| "fora da conta: …" | É o que está escrito no dano e o app não sabe rolar: a mesa resolve |
| Quero rolar o d100 sem o teste da ficha | Toque no **×** da faixa, ou no **D100** |
| O app marcou uma perícia para evoluir, e não era para marcar | Toque em **evoluir**, na faixa, ou na caixinha da ficha |
| O dinheiro do verso mostra "—" | Escreva o Nível de Crédito, nas perícias da frente: o começo sai dele |
| "Esse arquivo não parece uma ficha do app." | Abra um arquivo `.md` salvo pelo **Salvar em arquivo** (o PDF não serve para isso) |
| O PDF saiu com letras simples, de máquina de escrever | O primeiro PDF do aparelho precisa de internet, para buscar as letras da ficha: conecte e salve de novo |
| "Pronto! Toque de novo para salvar." (no iPhone) | O PDF demorou um pouco para ficar pronto: toque de novo em **Salvar em PDF** |
| Os valores não voltaram na sessão seguinte | Entre com o mesmo nome do investigador, no mesmo aparelho e navegador |
| "Escreva o nome do investigador." | Preencha o nome antes de entrar |
| "O código tem 6 letras e números, como K7Q X3M." | Confira o código com o Guardião |
| "Não existe mesa com esse código. Confira com o Guardião." | O código está errado, ou a mesa já foi encerrada |
| "Essa mesa já está cheia: são 6 jogadores no máximo." | Veja se alguém aparece duas vezes na lista: o Guardião pode tirar o lugar a mais, com **Tirar alguém** |
| "O Guardião tirou você desta mesa. Para voltar, entre de novo com o código, se houver vaga." | Se foi engano, entre de novo com o código |
| "Esta mesa usa outra versão do app. Feche e abra o app para atualizar." | Feche o app de vez e abra de novo |
| "Sem conexão com a mesa. Confira a internet e tente de novo." | Confira a internet e tente de novo |
| "A mesa está ocupada. Tente de novo em instantes." | Tente criar a mesa de novo |
| "A mesa K7Q X3M não existe mais" | A mesa foi encerrada ou se apagou: peça um código novo |
| "Saia desta mesa para entrar na do convite" | Você já está numa mesa: toque em **Sair da mesa** e abra o convite de novo |
| "Sem conexão com a mesa · reconectando…" | Confira a internet; as rolagens feitas nesse meio tempo esperam e vão depois |
| "Sem conexão: a rolagem vai para a mesa quando a conexão voltar" | Nada a fazer: a rolagem espera, com "enviando…" |
| "A mesa não aceitou esta rolagem" | É raro; role de novo |
| "Versão nova do app · toque para atualizar" | Toque no aviso: o app atualiza e volta para a mesa |
| "App desatualizado · toque para atualizar e voltar à mesa" | Toque no aviso |
| O seu nome aparece duas vezes na lista | Você entrou por outro caminho (outro navegador). Volte pelo de antes; o lugar a mais continua ocupado |
| "O Guardião encerrou a mesa" ou "A mesa se apagou depois de horas sem uso" | A mesa acabou; para jogar de novo, o Guardião cria outra |
| "Não consegui abrir foto.heic. Experimente uma foto ou um print (JPG ou PNG)." | O navegador não abre esse formato: tire um print da imagem, ou salve como JPG ou PNG |
| "Este aparelho não deixou guardar as imagens…" | O navegador está sem espaço, ou numa janela anônima: as imagens valem só até o app fechar. Libere espaço, ou use uma janela normal |
| "Esta mesa já tem 40 pistas à vista." | Recolha alguma para mostrar outra |
| "A imagem desta pista não está mais neste aparelho." | Os dados do navegador foram apagados: apague a pista e escolha a imagem de novo |
| "Não consegui abrir a imagem. Confira a internet." | Confira a internet e toque em **Tentar de novo** |
| O botão **Pistas** não aparece | Ele é só do Guardião, dentro da mesa. Antes de criar a mesa, use **Preparar as pistas da sessão**, na folha da **Mesa** |
| Uma pista sumiu da lista | O Guardião a recolheu (apareceu o aviso "O Guardião recolheu…") |
| Toquei na imagem e nenhum círculo apareceu | O apontar só vale dentro da mesa, numa pista à vista: o Guardião aponta em **Ver grande**, depois de mostrar. Numa pista ainda não mostrada, ou de uma mesa passada, o toque não aponta |
| O círculo diz "Você · sem conexão" | A mesa não recebeu, e os outros não viram. Espere a conexão voltar e aponte de novo |

## 15. O que vem por aí

Depois da primeira sessão com o grupo (novembro de 2026), as prioridades mudaram. O critério: o
jogo é por voz no Discord, então só vale construir o que faz algo que a voz não faz.

- **Feita (fase 3), o painel do Guardião, versão enxuta:** os alertas e tirar alguém da mesa,
  publicados na versão 1.4 e ajustados na 1.5. As próximas novidades aparecem primeiro no endereço de
  teste.
- **Feita (fase 4), a ficha, primeiro degrau:** em vez de só carregar uma ficha pronta, a ficha é
  criada dentro do app, frente e verso, com as contas feitas, salva e aberta em arquivo e salva em PDF,
  publicada na versão 1.7 (veja "Ficha do investigador"). Depois, talvez: rolar as características com os dados, guiar a idade e
  a ocupação, o Guardião ver as fichas e ler uma ficha em PDF já preenchida.
- **Feita (fase 5), a ficha, segundo degrau:** perícias, características, SAN e Sorte que se tocam para
  rolar, com o nível de sucesso (veja "Rolar um teste pela ficha"), e o ataque e o dano das armas (veja
  "Atacar com uma arma"), publicados na versão 1.8. Depois, talvez: a evolução guiada no fim da aventura,
  gastar Sorte num teste que falhou por pouco e comparar um teste resistido.
- **Feita (fase 6), documentos e pistas:** o Guardião prepara imagens (mapas, cartas, fotos) e mostra
  para todos ou para jogadores escolhidos, e quem está vendo aponta um ponto da imagem com um toque,
  publicados na versão 1.9 (veja "Documentos e pistas").
- **Fase 7, polimento e atmosfera:** as velas reagindo ao jogo (rolagem secreta, perda de Sanidade),
  trilha sonora e efeitos do Guardião.
- **Guardada para depois:** a mesa ritual 3D, com a visão da mesa inteira. Na sessão, a lista de
  rolagens foi suficiente.
- **Ideias, sem data:** o Guardião pedir uma rolagem secreta a um jogador, rolagem de grupo, rolar em
  segredo por um jogador com o nível de sucesso, teste de Sanidade guiado, a Sorte do grupo (rola
  quem tem a menor), personagens do Guardião salvos para rolagens secretas, uma referência rápida das
  regras, a criação guiada de personagem e outros temas e sistemas.
