# BadLuck

Até a versão 1.6, o app se chamava **Dados de Arkham** e morava noutro endereço, que agora leva a este
(veja "O endereço antigo").

Rolador de dados 3D para RPG, feito para abrir no navegador do celular e instalar na tela inicial.
Dados: d4, d6, d8, d10, d12, d20 e d100 (dois d10: dezenas + unidades). Dá para rolar vários dados
juntos com um número fixo (como "2d6 + 6"), e há o 1d3 e os dados de bônus e de penalidade de
Call of Cthulhu (7ª edição).

**Endereço do app:** https://webersoncosta.github.io/badluck/

**Endereço de teste** (próxima versão, ainda em teste): https://webersoncosta.github.io/badluck-teste/

**Guia de uso** (todas as funções e as limitações atuais): [`docs/guia-de-uso.md`](docs/guia-de-uso.md)

## Rolar vários dados

Para lançar, escolha o dado na bandeja e toque na mesa. Para montar uma rolagem com vários
dados, o app tem dois modos.

**Modo dado único** (quando o app abre, e depois de limpar no **×**)

- **Um toque em outro dado troca:** no 1d4, tocar no d20 deixa **1d20**.
- **Toque duplo** (dois toques rápidos) **em outro dado soma** e entra no modo montagem: no 1d4,
  um toque duplo no d20 deixa **1d4 + 1d20**. No computador, é o clique duplo.
- **Tocar no dado que já está escolhido soma mais um** e entra no modo montagem: no 1d6, tocar
  no d6 deixa **2d6**.
- Os botões **−** e **+** do número fixo também entram no modo montagem.

**Modo montagem** (a partir da primeira soma)

- **Cada toque num dado soma mais um:** no 2d6 + 1d4 + 3, tocar no d20 deixa
  **2d6 + 1d4 + 1d20 + 3**. O número em cima do botão mostra quantos dados daquele tipo há.
- A fórmula acende e a palavra **somando** aparece em cima dela: é o aviso de que o próximo toque
  soma, e não troca.
- Depois de lançar, a fórmula continua montada, para rolar o mesmo dano quantas vezes quiser.
- O **×** sai do modo montagem e volta a um dado só (o último que você tocou).
- O **d100** nunca entra na soma: tocar nele troca para o d100 e sai do modo montagem.

**Detalhes**

- O toque duplo não atrasa a troca: o primeiro toque já troca o dado na hora; se o segundo vier
  logo (em menos de ⅓ de segundo), o dado de antes volta para a mesa e os dois ficam somados.
  Por isso, para ter **2d20** estando no 1d4, toque no d20, espere um instante e toque de novo.
- Saindo do d100, um toque duplo num dado começa a montagem só com ele.
- **Número fixo:** os botões **−** e **+** somam ou tiram um número fixo (segure para ir mais
  rápido), como em **2d6 + 6** ou **1d10 + 2**.
- **Atalhos (★):** fórmulas prontas de Call of Cthulhu (3d6 para FOR, CON, DES, APA e POD; 2d6+6
  para TAM, INT e EDU; 1d3 para o soco; 1d4, 1d6 e 1d10) e as suas fórmulas favoritas. Para
  guardar uma, monte a fórmula, abra os atalhos e toque em **Salvar**. Ficam guardadas no
  aparelho (até 12), e o **×** de cada uma apaga. Atalhos de um dado só (1d3, 1d4…) ficam no
  modo dado único; os de vários dados (3d6, 2d6+6) já vêm no modo montagem. O soco com bônus de
  dano (1d3 + 1d4) é o atalho 1d3 e um toque duplo no d4.
- **1d3:** como em Call of Cthulhu, é rolado com um d6 (de pedra, para não se confundir com os
  outros d6): 1-2 vale 1, 3-4 vale 2 e 5-6 vale 3. O resultado mostra a conversão (por exemplo,
  "5→3") e lembra a regra.
- **No resultado:** o total grande e, embaixo, a conta com o valor de cada dado e o número fixo
  ("5 + 3 + 6 = 14").
- **Limite de 8 dados na mesa de uma vez.** Com mais que isso, a mesa do celular vira um
  amontoado e o resultado demora para sair.

## Dados de bônus e de penalidade (d100)

Com o d100 escolhido, aparece uma fileira acima da bandeja: **penalidade 2 · 1**, **Normal** e
**bônus 1 · 2**. Cada dado de bônus ou de penalidade é mais um dado de dezenas (de pedra) que cai
na mesa e é lançado junto com os outros.

- **Bônus:** cada dezena é somada à mesma unidade e fica o **menor** resultado.
- **Penalidade:** fica o **maior** resultado.
- Como "00" com unidade "0" vale 100, nesse caso a dezena "00" é o pior resultado, e não o melhor
  (é assim que o livro manda contar).
- Na tela do resultado aparecem todas as dezenas: as descartadas vêm riscadas, e os dados delas
  ficam apagados na mesa. Crítico (01) e desastre (100) olham o resultado final.
- Depois de cada lançamento, a escolha volta sozinha para **Normal**.

## Mesa compartilhada

Para o Guardião e até 6 jogadores rolarem juntos, cada um no seu aparelho (desde a versão 1.2; o
plano completo está em `docs/plano-mesa-compartilhada.md`).

- **O Guardião** toca em **Mesa** → **Criar uma mesa nova** e responde se os jogadores veem os
  valores uns dos outros (veja "Valores do investigador", abaixo). Aparece o código da mesa (6 letras
  e números, como **K7Q X3M**) e o botão para convidar: no computador ele copia um texto com o link,
  para colar no Discord; no celular, abre o compartilhar.
- **Os jogadores** tocam em **Mesa**, escrevem o nome do investigador e o código e tocam em
  **Entrar na mesa**. Quem toca no link do convite já encontra o código preenchido.
- Ninguém faz cadastro: na mesa vai só o nome do investigador, que fica guardado no aparelho.
- O painel da mesa mostra o código, quem está nela, na ordem de entrada (o ponto aceso é quem está
  conectado), e as rolagens de todos, a mais nova em cima. No celular ele abre como uma gaveta,
  pelo botão **Mesa** ou pelo **Rolagens**, perto da bandeja (o número em cima dele conta as
  rolagens novas). No computador, com a janela larga, ele fica sempre à vista, à direita; o botão
  **Mesa** esconde e mostra. Com a mesa ligada, o botão mostra quantos estão conectados
  (**Mesa · 3**).
- Toda rolagem feita dentro da mesa vai para a mesa. Quando outra pessoa rola, aparece um aviso
  pequeno logo acima da bandeja, com o nome, o rótulo e o número, que some sozinho.
- **Quem vê a rolagem**: o primeiro botão perto da bandeja diz quem vai ver a próxima rolagem, e
  um toque troca:
  - jogador: **Aberta** (todos veem; é o normal) ou **Privada** (só o jogador e o Guardião);
  - Guardião: **Secreta** (só ele vê; é o normal) ou **Aberta**.

  Depois de cada lançamento a escolha volta para o normal, como o bônus e o rótulo. Quem não pode
  ver recebe só um sinal de suspense ("Guardião rolou em segredo", "Ana rolou só para o Guardião"),
  com um "?" no lugar do número. A proteção é feita na própria mesa, no servidor: o número e o
  rótulo nunca chegam ao aparelho de quem não pode ver. O Guardião vê todas as rolagens, e as que
  nem todos viram aparecem marcadas ("privada" ou "secreta").
- **Rótulo**: antes de lançar, toque em **Rótulo** (perto da bandeja) e escreva para que é a
  rolagem, como "Furtividade". Ele vai junto com a próxima rolagem e depois se apaga. Os últimos
  usados ficam guardados no aparelho, para escolher com um toque.
- **Testes pela ficha** (desde a versão 1.8): o nome da perícia, ou o da arma, vai como rótulo,
  com o nível de sucesso, que aparece no aviso e no histórico de todos. O valor da perícia nunca vai para a
  mesa.
- **Valores do investigador (PV, SAN, Sorte e PM):** o botão perto da bandeja mostra os dois
  primeiros (**PV 9 · SAN 55**) e abre a folha com os quatro; na primeira vez com um investigador,
  ela já abre sozinha ao entrar na mesa.
  - O jogador escreve o máximo de cada valor e ajusta o atual com **−** e **+** (segure para ir mais
    rápido). Os valores ficam guardados no aparelho, ligados ao nome do investigador, e voltam
    sozinhos na próxima sessão. Sem conexão, eles vão para a mesa quando ela voltar.
  - Só o próprio jogador altera os seus valores. O Guardião não tem valores próprios e vê os de todos
    em tempo real, na lista de quem está na mesa.
  - Ao criar a mesa, o Guardião escolhe se os outros jogadores também veem. Se escolher que não, a
    proteção é feita na própria mesa, no servidor: os números dos outros nunca chegam ao aparelho de
    um jogador.
  - Com a ficha do investigador (veja "Ficha do investigador"), os máximos vêm dela, e o valor atual é o
    mesmo na ficha e perto da bandeja.
- **Alertas para o Guardião** (desde a versão 1.4): quando um jogador ajusta os valores, o app
  do Guardião lembra a regra da 7ª edição nos casos que pedem atenção:
  - perda de 5 ou mais de SAN de uma vez (teste de INT para insanidade temporária);
  - perda de um quinto ou mais da SAN na sessão (possível insanidade indefinida);
  - SAN chegando a zero (insanidade permanente);
  - perda de metade do PV máximo ou mais de uma vez (lesão grave);
  - PV chegando a zero (inconsciente, ou morrendo com uma lesão grave).

  O aviso aparece no alto da tela e some sozinho depois de uns 10 segundos (ou com **Entendi**). No
  histórico, o alerta fica marcado "só você vê" até o Guardião tocar em **Apagar**; enquanto isso, o
  jogador fica destacado na lista. Os toques
  seguidos no − contam como uma perda só: o app espera o jogador ficar 4 segundos sem mexer naquele
  valor. Os alertas são calculados no aparelho do Guardião: a mesa não sabe deles, e os jogadores
  não recebem nada. São lembretes; quem decide é o Guardião.
- **Tirar alguém da mesa** (desde a versão 1.4): o Guardião toca em **Tirar alguém**, ao lado
  de "Na mesa", e no × do jogador, e confirma. É para um lugar ocupado por engano ou por quem trocou
  de aparelho. A pessoa sai na hora (ou, se estava fora, ao voltar) e só volta entrando de novo com
  o código, num lugar novo, se houver vaga. A proteção é feita na própria mesa, no servidor: só o
  Guardião consegue tirar alguém.
- Se a conexão cair, ou se o app for fechado e aberto de novo, ele volta sozinho para o mesmo
  lugar, e o histórico volta junto. Sem conexão por mais que alguns segundos, aparece um aviso
  acima da bandeja ("Sem conexão com a mesa · reconectando…"), que some quando ela volta.
- Rolagem feita sem conexão não se perde: ela aparece no histórico com "enviando…" e vai para a
  mesa quando a conexão voltar, mesmo que o app seja fechado e aberto de novo nesse meio tempo. A
  mesa reconhece uma rolagem mandada duas vezes e conta uma vez só.
- **Versão do app**: se alguém na mesa estiver com uma versão mais nova do app, quem ficou com a
  antiga vê o aviso "Versão nova do app · toque para atualizar"; um toque atualiza e o app volta
  sozinho para a mesa. Se a diferença for grande demais para os dois se entenderem, o aviso diz
  "App desatualizado", e a mesa continua guardada até a pessoa atualizar.
- **Sair da mesa** guarda o lugar: entrando de novo com o código, o jogador volta para ele. O
  Guardião tem **Encerrar a mesa**, que tira todos e apaga a mesa. Uma mesa sem uso se apaga
  sozinha 6 horas depois.
- Para testar vários jogadores num computador só: no endereço de teste, acrescente `?aba` ao
  endereço (por exemplo `https://webersoncosta.github.io/badluck-teste/?aba`). Cada aba
  aberta assim conta como um aparelho diferente.

### Documentos e pistas

Na versão 1.9, por enquanto só no endereço de teste. O Guardião mostra imagens aos jogadores (uma carta, um
mapa, a foto de um recorte de jornal), a todos ou só a quem ele escolher.

- **Antes da sessão:** na folha da **Mesa**, toque em **Preparar as pistas da sessão** e em **Escolher
  imagens**. No computador, dá também para colar um print (Ctrl+V) ou arrastar as imagens para a folha. Cada
  imagem ganha um nome provisório ("Pista 1"), que o Guardião troca: é o nome que os jogadores veem. As
  imagens ficam só no aparelho em que foram escolhidas até a hora de mostrar; por isso, quem vai mostrar do
  celular prepara no celular.
- **Na hora certa:** dentro da mesa, o botão **Pistas**, perto da bandeja, abre a lista. Toque numa pista,
  escolha **Todos** ou os jogadores e toque em **Mostrar**. A imagem abre sozinha na tela de quem pode ver.
  Para ampliar: dois dedos (no computador, a roda do mouse) ou dois toques. Quem está no meio de um lance, ou
  com a ficha ou outra folha aberta, recebe um aviso no alto da tela ("O Guardião mostrou: Carta · toque para
  ver"), que fica até a pessoa tocar nele.
- **Quem não recebeu** fica sabendo que o Guardião mostrou algo, e a quem ("O Guardião mostrou algo a Ana"),
  sem o nome nem a imagem. A proteção é feita na própria mesa, no servidor: a imagem e o nome nunca chegam ao
  aparelho de quem não pode ver.
- **Mostrar de novo**, a mais alguém, não manda a imagem outra vez: a mesa já a tem.
- **Recolher** tira a pista da lista de todos os jogadores e apaga a imagem da mesa. Quem já viu, já viu.
- **Depois:** cada jogador tem as miniaturas das pistas desta mesa no painel da mesa e, na folha da **Mesa**,
  **Reler as pistas recebidas**, também depois do fim da mesa e sem internet. Cada um apaga as suas.
- **As imagens:** o app reduz cada uma antes de mandar (até uns 3 milhões de pontos e 1,4 MB), para chegarem
  rápido pela internet do celular. A mesa guarda até 40 pistas à vista, e as imagens se apagam com ela.
- Quem está com uma versão mais antiga do app não recebe as pistas: vê o aviso "Versão nova do app · toque
  para atualizar", e elas chegam depois da atualização.
- **Apontar:** com a imagem aberta, um toque (no computador, um clique) acende um círculo naquele ponto, com o
  nome de quem apontou, na tela de todos que estão vendo aquela imagem: o Guardião (em **Ver grande**) e os
  jogadores que a receberam. Cada lugar da mesa tem a sua cor; o círculo some sozinho em uns segundos, e apontar
  de novo o leva para o ponto novo. Com a imagem ampliada em outro pedaço, o círculo espera na borda da tela, com
  uma seta para o lado do ponto: um toque nele leva até lá. O toque aponta depois de uma pausa curta, porque dois
  toques seguidos ampliam. A mesa entrega o ponto só a quem pode ver aquela pista, e não guarda nada.

## Ficha do investigador

O botão **Ficha**, no alto, abre a ficha do investigador: um formulário como a ficha de papel da 7ª
edição, com as contas já feitas. Funciona dentro e fora de uma mesa. Ela aparece num papel antigo, claro
e amarelado, com tinta escura, para ler sem cansar a vista; o resto do app continua à luz das velas. Tem
os dois lados, trocados pelos botões **Frente** e **Verso**, no alto. No celular, a mesa de dados descansa
enquanto a ficha está aberta, e a ficha rola mais leve; se os dados ainda estiverem rolando, o resultado
sai normalmente.

- **Época:** no alto, **Década de 1920** ou **Era Moderna**. As contas são as mesmas; a época muda
  as perícias impressas (a moderna tem Eletrônica e Usar Computadores e não traz Cavalgar, que pode
  ser acrescentada).
- **O que se escreve:** a identificação, as 8 características, a Sorte rolada e o valor final de
  cada perícia. Tudo digitado: o app não rola por você.
- **O que o app calcula:** a metade e o quinto de cada valor; o Movimento (pela FOR, DES, TAM e
  idade); PV, PM e a SAN inicial e máxima; Dano Extra, Corpo e Esquivar (metade da DES); e os pontos
  de perícia: os da ocupação (pela fórmula escolhida, ou outro valor), os de interesse pessoal (INT ×
  2) e quanto já foi distribuído acima do valor inicial (o Mythos de Cthulhu não conta).
- **Perícias:** em branco, a perícia fica com o valor inicial da Lista de Perícias do livro. A
  caixinha marca a perícia usada com sucesso, para a evolução. A lista **Adicionar perícia** traz as
  especializações (Lutar, Armas de Fogo, Arte e Ofício, Ciência…), as incomuns e uma perícia com
  nome livre, já com o valor inicial.
- **Armas** (na frente, antes das perícias): o **Desarmado** já vem pronto; as outras são escritas à mão
  (nome, perícia, dano, alcance, ataques, munição e defeito). O valor, a metade e o quinto são os da
  perícia que a arma usa. No dano, **DX** é o Dano Extra: em `1d8 + DX`, o app mostra a conta pronta. Cada
  arma tem os botões **Ataque** e **Dano** (veja "Atacar com uma arma").
- **Verso:** os dez campos dos antecedentes, o equipamento (um item por linha) e o dinheiro. O nível de
  gastos, o dinheiro e o patrimônio do começo saem do Nível de Crédito e da época e aparecem apagados;
  quando mudarem no jogo, é só escrever por cima.
- **PV, SAN, Sorte e PM:** os máximos saem da ficha, e o valor atual é o mesmo da mesa: mudar na
  ficha ou com − e + perto da bandeja dá no mesmo. Com a ficha, os máximos da folha dos valores
  aparecem tracejados e só mudam pela ficha. Quando uma característica muda (ao terminar o campo),
  quem estava cheio continua cheio, e nenhum valor passa do máximo novo.
- **Guardada no aparelho**, pelo nome do investigador, ao lado dos valores: use na ficha o mesmo nome
  da mesa. Dá para ter várias fichas (**Ficha de**, no alto) e começar uma nova.
- **Arquivo:** **Salvar em arquivo** gera um arquivo de texto em Markdown (`.md`), que pode ser lido
  e mudado em qualquer editor. Ele vai para os downloads; no iPhone e no iPad, abre o compartilhar
  (Salvar em Arquivos, mandar no WhatsApp…). **Abrir arquivo** lê a ficha de volta, também em outro
  aparelho. A tabela "Valores derivados" do arquivo tem as colunas "Máximo" e "Atual". O arquivo só tem
  texto: o fundo claro ou escuro é o do programa em que ele é aberto.
- **PDF:** **Salvar em PDF** faz uma folha A4, frente e verso, com a ficha
  inteira, no mesmo papel claro e com as mesmas letras, para ler fora do app e imprimir (na impressão, o
  papel antigo fica de fora, nos leitores de PDF que sabem disso). As linhas que sobram são para escrever
  à mão; textos compridos demais continuam em outra página. O app não abre o PDF de volta. O primeiro
  PDF de um aparelho precisa de internet, para buscar as letras; sem ela, sai com uma letra simples.
- A ficha nunca vai para a mesa: só os valores (PV, SAN, Sorte e PM) e, num teste rolado por ela, o nome do
  que foi testado e o nível que saiu.

### Rolar um teste pela ficha

Os nomes com um dadinho na frente (perícias, características, SAN e Sorte) se tocam para rolar. A ficha
fecha, o d100 vai para a mesa e uma faixa acima da bandeja mostra o nome, o valor e os números do sólido (a
metade) e do extremo (um quinto). Bônus, penalidade e quem vê são escolhidos como sempre, e um toque na mesa
lança. O resultado diz o nível, com os nomes do livro: **sucesso crítico** (01), **extremo**, **sólido**,
**regular**, **fracasso** ou **desastre** (100; de 96 a 100 com valor abaixo de 50). A SAN e a Sorte têm só
sucesso ou fracasso, além do crítico e do desastre.

- **O app informa, e a mesa decide.** Ele diz o nível que saiu e não pergunta a dificuldade: num teste
  Difícil, passa quem tirou sólido ou melhor; num Extremo, extremo ou crítico. Forçar o teste, gastar Sorte,
  os testes resistidos e as regras da casa ficam por voz. De 96 a 99, com valor 50 ou mais, um lembrete diz
  que seria desastre num teste mais difícil.
- **O teste continua pronto** depois de rolar (para forçar, ou atacar de novo), até o **×** da faixa, outro
  dado ou o **D100**.
- **A evolução:** num sucesso, o app marca a caixinha da perícia (com dado de bônus, não), e um toque em
  **evoluir**, na faixa, marca ou desmarca.
- **O Guardião** pode fazer fichas para os personagens dele e rolar por elas em segredo. Numa rolagem
  aberta dele, o nome da ficha não vai para os jogadores.

### Atacar com uma arma

Cada arma da ficha, e o Desarmado, tem dois botões. **Ataque** é o teste da perícia da arma, com o nome dela na
faixa. **Dano** põe os dados do dano na mesa, já com o Dano Extra. Depois do ataque, o botão **Dano** da própria
faixa leva ao dano, sem abrir a ficha, e o **Ataque** volta.

- **Num ataque extremo ou crítico**, o resultado lembra o dano dele: o máximo, para uma arma que bate, e o
  máximo mais uma jogada do dano da arma, para lâmina ou bala ("1d10 + 10"). O botão **Dano** já vem com o
  extremo escolhido e o normal ao lado: o app não sabe qual arma perfura, nem quem só está revidando.
- **Espingardas** (`4d6/2d6/1d6`): um botão para cada distância.
- **Defeito:** com o número escrito na arma, ou um maior, o resultado avisa que ela não dispara.
- **O que o app não entende** (`2d6 + fogo`, metade do Dano Extra) fica fora da conta, e ele diz o quê. A
  munição, os PV e a armadura ficam com a mesa.

## Instalar na tela inicial

**Android (Chrome)**
1. Abra o endereço acima no Chrome.
2. Toque no menu ⋮ (canto de cima, à direita).
3. Toque em **Instalar app** (em alguns aparelhos aparece **Adicionar à tela inicial**) e confirme.

**iPhone (Safari)**
1. Abra o endereço acima no **Safari** (no iPhone, só o Safari instala apps assim).
2. Toque no botão **Compartilhar** (o quadrado com uma seta para cima).
3. Role a lista e toque em **Adicionar à Tela de Início**, depois em **Adicionar**.

O ícone aparece junto dos outros apps e abre em tela cheia. Depois da primeira abertura, ele
funciona mesmo sem internet. No iPhone, deixe o modo silencioso desligado para ouvir os sons.

## Versões: desenvolver, testar e publicar

O app tem dois endereços:

| | Endereço | Para quê |
| --- | --- | --- |
| **Oficial** | https://webersoncosta.github.io/badluck/ | A versão publicada, que os amigos usam |
| **Teste** | https://webersoncosta.github.io/badluck-teste/ | A próxima versão, para testar antes de publicar |

O nome do app e o número da versão aparecem pequenos no canto de baixo da tela, à direita (por
exemplo, `BadLuck · v1.8`; até a 1.6, só o número, e o nome ficava grande no alto da tela).
No endereço de teste eles vêm em vermelho, com a palavra "teste" e o número do envio
(`BadLuck · v1.9 · teste 32`). Esse número sobe a cada envio: é o jeito de saber se a versão nova
já chegou.

**O fluxo**

1. **Desenvolver:** todo trabalho novo é feito na linha `desenvolvimento` do GitHub. A cada etapa
   pronta, o endereço de teste é atualizado (leva alguns minutos para chegar a todos).
2. **Testar:** abra o endereço de teste no celular e teste à vontade. Se quiser, mande o link para
   um amigo. O endereço oficial continua igual.
3. **Publicar:** quando estiver tudo certo, diga **"pode publicar"**. Só então a versão do teste
   vai para o endereço oficial e fica marcada no GitHub com o seu número.

Sem um "pode publicar", nada muda no endereço oficial.

**Como a versão nova chega a quem já usa o app**

O app guarda no aparelho uma cópia inteira da versão em uso e sempre abre dela (por isso funciona
sem internet). Quando há versão nova, ela é baixada inteira em segundo plano e só entra depois de
completa; se faltar algum arquivo, o app continua na versão anterior e tenta de novo depois. A
troca acontece num momento em que ninguém está usando: logo ao abrir o app, antes do primeiro
toque, ou quando o app sai da tela (troca de app, tela apagada). Assim o app nunca fica "meio
atualizado", com arquivos novos misturados com antigos.

Na primeira vez que alguém abre o app, ainda não há cópia, e os arquivos vêm da internet um a um. Se um
deles fica sem resposta, o app não termina de abrir: a página percebe, depois de 10 segundos sem chegar
nenhum arquivo, e abre de novo sozinha, agora da cópia. Com a internet fraca, em que os arquivos demoram mas
vão chegando, ela só espera.

**Voltar para uma versão anterior**

Cada versão publicada fica marcada no GitHub, na lista de
[tags](https://github.com/WebersonCosta/badluck/tags) (a primeira é a `v1.0`). Se algo
der errado, diga, por exemplo, **"volte o app oficial para a versão 1.0"**. Em cerca de um minuto
o endereço oficial volta a mostrar aquela versão, e o trabalho novo continua guardado na linha de
desenvolvimento, para ser corrigido e publicado depois.

**O teste não se mistura com o app oficial**

O teste fica num endereço fora do app oficial, tem outro nome ("BadLuck Teste") e guarda à parte
as suas preferências e a sua cópia para uso sem internet. Dá para abrir e até instalar o teste sem
mexer no app oficial que os amigos têm na tela inicial.

**O endereço antigo**

Até a versão 1.6, o app morava em `/Dados-de-Arkham/` (e o teste em `/Dados-de-Arkham-teste/`). Os dois
endereços continuam no ar só para levar ao novo: quem chega pelo navegador vai direto, com o código da
mesa junto, se for um convite; quem toca no ícone antigo da tela inicial vê um aviso com os passos para
trocá-lo. **Não apague nem renomeie os repositórios antigos no GitHub:** são eles que fazem isso. Voltar o
app para uma versão até a 1.6 exige um cuidado a mais (veja "Para quem mexe no código").

**Para quem mexe no código**

- `main` é a versão oficial: o GitHub Pages deste repositório publica a `main`.
- `desenvolvimento` é a versão em teste. O repositório
  [badluck-teste](https://github.com/WebersonCosta/badluck-teste) existe só para
  o endereço de teste. Para atualizá-lo, a `main` dele ganha um commit com os arquivos da
  `desenvolvimento`, sem reescrever histórico (o atalho `teste` é criado uma vez com
  `git remote add teste https://github.com/WebersonCosta/badluck-teste.git`):
  ```sh
  git fetch teste
  c=$(git commit-tree "desenvolvimento^{tree}" -p teste/main -m "Teste: $(git log -1 --format='%s (%h)' desenvolvimento)")
  git push teste "$c:refs/heads/main"
  ```
- O número da versão fica em `src/version.js`; na `desenvolvimento` ele já é o da próxima versão.
- **A cada envio** (para o teste ou para o oficial) que mude arquivos do app, suba o `RELEASE` do
  `sw.js` (é ele que avisa os aparelhos que há versão nova, e é o número que aparece depois de
  "teste" no canto). Arquivo novo do app entra também na lista `APP_FILES` do `sw.js`.
- Publicar a versão X.Y (só depois do "pode publicar"). A `main` vira uma cópia exata da
  `desenvolvimento`, sem misturar históricos:
  ```sh
  git switch main
  git restore --source=desenvolvimento --staged --worktree -- .
  git commit -m "Versão X.Y"
  git tag -a vX.Y -m "Versão X.Y"
  git push origin main vX.Y
  git switch desenvolvimento
  ```
- Voltar o oficial para a versão X.Y, sem apagar nada do histórico:
  ```sh
  git switch main
  git restore --source=vX.Y --staged --worktree -- .
  git commit -m "Volta para a versão X.Y"
  git push origin main
  git switch desenvolvimento
  ```
  As versões até a 1.6 só conhecem o endereço antigo: depois do `git restore`, refaça nelas o que a 1.7
  mudou por causa do endereço (`index.html`, `sw.js` com um `RELEASE` maior que o último e os dois
  manifestos), antes do commit.
- **A página do endereço antigo** fica em `tools/endereco-antigo/` e vai para a `main` dos dois
  repositórios antigos (os atalhos `antigo` e `antigo-teste`), por cima do que está lá:
  ```sh
  for r in antigo antigo-teste; do
    git fetch $r
    c=$(git commit-tree "desenvolvimento:tools/endereco-antigo" -p $r/main -m "O app mudou de endereço")
    git push $r "$c:refs/heads/main"
  done
  ```
- **Servidor da mesa compartilhada** (pasta `server/`, no Cloudflare; precisa do Node.js e do
  login feito uma vez com `npx wrangler@4.151.3 login`). Os comandos rodam dentro de `server/`:
  ```sh
  npm test                     # as regras da sala, sem servidor
  npm run deploy:teste         # envia a mesa de teste (roda os testes antes)
  MESA_URL=https://mesa-arkham-teste.mesa-arkham.workers.dev npm run test:mesa   # o teste dos três aparelhos
  npm run deploy:oficial       # a mesa oficial: só junto com o "pode publicar"
  MESA_URL=https://mesa-arkham.mesa-arkham.workers.dev MESA_ORIGEM=https://webersoncosta.github.io npm run test:mesa   # o mesmo teste, contra a mesa oficial
  ```

## Como o projeto está organizado

O app tem duas metades que não se misturam:

**A mecânica** (`src/core/`) é igual para qualquer tema:

| Arquivo | O que faz |
| --- | --- |
| `polyhedra.js` | A forma de cada dado e em que face fica cada número |
| `dice-sets.js` | Os tipos de dado (d4 a d20) e o d100 (dois d10: dezenas + unidades) |
| `formula.js` | As fórmulas de vários dados: montar, escrever ("2d6 + 6"), ler e somar; o limite de 8 dados |
| `physics.js` | Gravidade, quiques, paredes, o tamanho e o peso dos dados, os dados tortos que rolam de novo e a leitura da face que ficou para cima |
| `stage.js` | Câmera e área da mesa, ajustadas ao tamanho da tela (no PC, o painel da mesa compartilhada fica ao lado), e o desenho da mesa, que pode descansar entre uma vez e outra |
| `room-link.js` | A ligação com a mesa compartilhada: criar a mesa, entrar, manter a conexão viva e voltar sozinho quando ela cai; mostrar e baixar as imagens das pistas |
| `clue-store.js` | As pistas guardadas no aparelho (as preparadas e as recebidas, com as imagens), num banco do navegador (IndexedDB) |
| `counters.js` | Os contadores de um personagem (máximo e valor atual): as contas, sem tela e sem tema |
| `counter-watch.js` | Para os alertas do Guardião: junta numa mudança só os toques seguidos num valor e guarda o maior valor de cada um na sessão |

**O tema** (`src/themes/arkham/`) é tudo o que se vê e se ouve, e as regras do jogo:

| Arquivo | O que faz |
| --- | --- |
| `theme.js` | O que o tema oferece: nome, textos, vibração e quais regras e peças ele usa (a ficha do investigador entre elas) |
| `rules.js` | Regras de Call of Cthulhu: crítico, desastre, os níveis de sucesso dos testes pela ficha, dados de bônus e de penalidade, o 1d3, os atalhos prontos, os valores do investigador (PV, SAN, Sorte e PM) e os alertas que eles dão ao Guardião |
| `sheet.js` | A ficha do investigador: as duas épocas, a identificação, as características, as perícias com os valores iniciais da Lista de Perícias, as armas, os antecedentes, e as contas (metade e quinto, Movimento, PV, PM, SAN, Dano Extra, Corpo, o valor de cada arma, o dinheiro do começo, pontos de perícia e os máximos dos valores da mesa) e o que se rola tocando nela |
| `damage.js` | O dano de uma arma: do texto escrito na ficha (`1d8 + DX`, `4D6/2D6/1D6`) aos dados que vão para a mesa, com o dano de um sucesso extremo e o número de defeito |
| `sheet-file.js` | A ficha num arquivo de texto em Markdown: escrever e ler de volta (também depois de mudado num editor) |
| `sheet-pdf.js` | A ficha em PDF, uma folha A4, frente e verso: o que vai em cada lugar, as cores e as letras |
| `paper.js` | O papel antigo da ficha: as fibras, as manchas e a marca de xícara, pintadas na primeira vez que ela abre, e a folha inteira para o PDF |
| `theme.css` | Cores e fontes da interface, e as da ficha, que é de papel |
| `scene.js` | Mesa, velas, tomo, papéis, névoa, luz e a reação aos críticos |
| `dice-look.js` | Material e pintura dos dados (pedra, osso, números) e o dado descartado apagado |
| `audio.js` | Som dos dados, vento, sussurros e presságios |

**O servidor da mesa compartilhada** (`server/`) roda no Cloudflare e não faz parte do app que vai
para o celular. Cada sala é um pequeno programa com memória própria, que entrega a cada pessoa só
o que ela pode ver e se apaga sozinho:

| Arquivo | O que faz |
| --- | --- |
| `room.js` | As regras da sala: o código, os lugares (Guardião e até 6 jogadores; o número de um lugar tirado nunca volta), a conferência de cada rolagem, dos valores dos jogadores e das pistas, e quem vê o quê |
| `worker.js` | A parte do Cloudflare: criar a sala, as conexões ao vivo, guardar, entregar, tirar um lugar (só o Guardião), as pistas (as imagens chegam e saem por pedidos à parte, fora da conexão ao vivo), o apontar (só para quem vê a pista, sem guardar nada) e apagar |
| `wrangler.toml` | Os dois servidores: a mesa oficial e a mesa de teste |
| `test/room.test.js` | Testes das regras, sem servidor |
| `test/three-devices.test.js` | O Guardião e os jogadores simulados, conferindo que ninguém recebe o que não pode ver (rolagens, valores, pistas e o apontar), a mesa cheia rolando ao mesmo tempo, o aviso para quem está com o app mais velho, o lugar tirado pelo Guardião e imagens perto do limite de tamanho |

O restante:

- `index.html`: a página.
- `manifest.webmanifest`: nome, ícone e cores do app instalado.
- `manifest-teste.webmanifest`: o mesmo para o endereço de teste, com outro nome ("BadLuck Teste").
- `src/version.js`: o nome do app (`APP_NAME`) e o número da versão, mostrados no canto da tela.
- `sw.js`: guarda cada versão inteira no aparelho, para abrir rápido, funcionar sem internet e
  nunca misturar arquivos de versões diferentes.
- `CLAUDE.md`: notas do projeto (estado atual, decisões, fluxo de trabalho e ideias para o
  futuro), para continuar o trabalho numa conversa nova sem perder nada.
- `docs/guia-de-uso.md`: o guia de uso, com todas as funções e as limitações atuais do app.
- `docs/plano-mesa-compartilhada.md`: o plano da mesa compartilhada, com as decisões e as fases.
- `icons/`: os ícones do app, gerados da logo 3D (`icons/logo3D.jpg`, 1024 × 1024) por
  `tools/icones.ps1` (no Windows, na pasta do projeto: `powershell -ExecutionPolicy Bypass -File
  tools/icones.ps1`). O do Android (`icon-maskable-512.png`) leva a logo menor, para o anel de runas
  caber no recorte redondo, e `preview.jpg` é a imagem leve da prévia dos links (o convite da mesa
  no Discord e no WhatsApp).
- `src/main.js`: liga as peças (toque, escolha dos dados, fórmula, atalhos, o teste ou a arma que veio da
  ficha, resultado) e decide quando a mesa 3D é desenhada: a cada quadro quando está à vista, mais devagar com
  uma folha por cima, e nada atrás da ficha, no celular.
- `src/room-panel.js`: o botão "Mesa" e o painel da mesa compartilhada (criar, entrar, quem está
  na mesa, convite, sair; gaveta no celular, ao lado no PC), quem vê cada rolagem (aberta, privada
  ou secreta) e o envio das rolagens para a mesa.
- `src/room-log.js`: as rolagens da mesa: o histórico e o aviso perto da bandeja.
- `src/room-label.js`: o rótulo da próxima rolagem e os últimos usados.
- `src/room-counters.js`: os valores do investigador: o botão perto da bandeja, a folha com − e +, e
  o que fica guardado no aparelho, ligado ao nome dele.
- `src/room-alerts.js`: os alertas do Guardião: o aviso no alto da tela, o destaque na lista e o
  registro no histórico, guardados no aparelho dele.
- `src/character-sheet.js`: o botão "Ficha" e a tela da ficha do investigador (as contas e o arquivo
  são do tema), guardada no aparelho junto com os valores, o que ela muda nos valores da mesa, e o que se
  toca nela para rolar: os nomes e os botões das armas.
- `src/room-clues.js`: as pistas: a folha do Guardião (preparar, dar nome, mostrar e recolher), a lista do
  jogador, as miniaturas no painel da mesa, os avisos e quem pode apontar.
- `src/image-view.js`: uma pista na tela inteira, para ler e ampliar (dois dedos, dois toques, a roda do
  mouse) e apontar (o toque, e o círculo de quem apontou).
- `tests/`: testes sem navegador, dos alertas (`alertas.test.js`), da ficha (`ficha.test.js`), dos níveis
  de sucesso (`niveis.test.js`), das armas (`armas.test.js`), do PDF (`pdf.test.js`) e das pistas
  (`pistas.test.js`): `node --test tests/alertas.test.js tests/ficha.test.js tests/niveis.test.js
  tests/armas.test.js tests/pdf.test.js tests/pistas.test.js`.
- `src/app.css`: posição dos elementos na tela.
- `src/themes/index.js`: a lista de temas (hoje só "arkham").
- `src/lib/`: ferramentas pequenas usadas em todo o app, entre elas o gerador de PDF (`pdf.js`), que
  não usa nenhuma biblioteca, e a redução das imagens das pistas (`picture.js`).
- `tools/servidor-local.py` e `tools/servidor-caminhos.py`: só para testar no computador.
- `tools/endereco-antigo/`: a página que fica nos endereços antigos e leva aos novos, e o `sw.js` que
  desliga a cópia antiga guardada nos aparelhos.
- `tools/medir-dados.js`: mede a física no computador (tempo até o resultado, empurrões, tremor e
  se as faces saem por igual), com centenas de lances de uma vez.
- `tools/medir-rolagem.mjs`: mede a rolagem da ficha numa tela de celular, com um dedo simulado, num
  Chrome à parte (com o servidor local ligado: `node tools/medir-rolagem.mjs`).
- `tools/mesa-local.mjs`: a mesa compartilhada rodando no próprio computador, para testar o servidor sem
  publicar (veja "Testar no computador").
- `tools/primeira-visita.mjs`: testa como o app abre (a primeira visita, com um arquivo sem resposta ou
  recusado e com a internet fraca; a chegada de uma versão nova; e sem internet), num Chrome e num servidor
  próprios.
- `tools/ver-pdf.ps1`: desenha as páginas de um PDF em imagens, para conferir a ficha em PDF (no
  Windows: `powershell -ExecutionPolicy Bypass -File tools/ver-pdf.ps1 -Pdf ficha.pdf -Saida
  pagina.png`).
- `.nojekyll`: avisa o GitHub Pages para publicar os arquivos como estão.

## Para criar um tema no futuro

1. Copie a pasta `src/themes/arkham` com outro nome (por exemplo `src/themes/fantasia`).
2. Troque o visual, os sons, os textos e as regras (`rules.js`) dentro dela. Em D&D, por
   exemplo, a regra de crítico olharia o d20: 20 é crítico e 1 é falha.
3. Registre o tema novo em `src/themes/index.js`.

A física, as formas dos dados, a leitura do resultado e a montagem de vários dados não precisam
mudar: valem para qualquer tema. O que é de cada jogo fica no `rules.js` do tema:

- `kinds`: tipos de dado a mais, que entram nas fórmulas. O Arkham tem o d3, rolado com um d6
  (`shape: 'd6'`) e convertido por `points` (1-2 → 1, 3-4 → 2, 5-6 → 3).
- `shortcuts`: os atalhos prontos, escritos como fórmulas (`'2d6+6'`), com uma nota opcional.
- `counters`: os valores do personagem na mesa compartilhada (`{ id, short, name }`). O servidor não
  precisa saber quais são. Sem essa lista, a mesa funciona sem valores.
- `tests`: os testes rolados pela ficha (um tema com `sheet` precisa dele). `levels(teste)` são os números
  mostrados ao lado do valor; `outcome(total, teste, opção)`, o nível que saiu (`kind`: `'critical'`,
  `'success'`, `'failure'` ou `'fumble'`, que dá a cor e o som; `label`, o nome na tela; `hint`, um
  lembrete para a mesa toda; `aside`, um que não vai numa rolagem aberta do Guardião; `next`, o que rolar
  depois; `earns`, se marca a evolução); `read(nota)` reconhece o nível escrito na nota de uma rolagem
  da mesa. O teste é o que `testOf` (em `sheet.js`) diz do nome tocado: `{ name, value, check, plain }`. Ele
  pode ter também `next` (`{ id, name }`, o botão que leva a outra rolagem), e uma rolagem que não é um teste,
  como o dano de uma arma, traz `formula` no lugar do valor.

### Rolagens especiais: bônus, penalidade, vantagem…

Cada tema pode oferecer jeitos especiais de rolar o d100 ou uma fórmula, que aparecem como botões
acima da bandeja, no lugar da fórmula. São as opções em `modes` (na ficha `theme.js`, vindas de
`rules.js`), guardadas pelo nome do que vai para a mesa: `'d100'`, ou a fórmula escrita sem
espaços, como `'1d20'`. Cada opção diz:

- `extra`: quantos dados a mais vão para a mesa, e iguais a qual dado do conjunto;
- `combine`: como contar depois que todos param. A função devolve o total, os números da tela,
  com os descartados riscados (`pieces`), e quais dados ficam apagados na mesa (`discard`).

A opção sem `extra` é a normal, e a escolha volta para ela depois de cada lançamento. O app só
põe os dados na mesa, lança todos com a mesma física e lê as faces; o tema decide o que valem.

No Arkham, as opções do d100 são os dados de bônus e de penalidade. Num tema de D&D, vantagem e
desvantagem no 1d20 (rola 2d20 e fica o maior ou o menor) ficariam assim no `rules.js` do tema:

```js
const keep = (tone, name, pick) => ({
  id: tone, chip: name, name, tone,              // tone: cor do botão ('bonus' ou 'penalty')
  extra: { role: 'single', count: 1 },           // mais um d20 na mesa
  combine(values) {                              // values: os dois d20
    const total = pick(...values), at = values.indexOf(total);
    return {
      total, text: String(total),
      pieces: values.map((v, i) => ({ text: String(v), dropped: i !== at })),
      discard: values.map((v, i) => i).filter(i => i !== at)
    };
  }
});

export const modes = {
  '1d20': {
    title: 'Vantagem e desvantagem',
    options: [keep('penalty', 'Desvantagem', Math.min), { id: 'normal', chip: 'Normal' }, keep('bonus', 'Vantagem', Math.max)]
  }
};
```

E na ficha `theme.js` desse tema entra `modes`, junto com a regra de crítico do d20.

## Testar no computador (opcional)

Com o Python instalado, rode `python tools/servidor-local.py` dentro desta pasta e abra
http://localhost:8766 no navegador. Ali o app não guarda cópia, e cada mudança aparece na hora.

Para testar a cópia guardada e as atualizações de versão, rode `python tools/servidor-caminhos.py`
e abra http://localhost:8767/badluck-teste/ (ou `/badluck/`): o app se comporta como publicado. Os
endereços antigos (`/Dados-de-Arkham/`) mostram ali a página que leva aos novos.

Depois de mexer no começo do `index.html` ou no `sw.js`, rode `node tools/primeira-visita.mjs` (uns 4
minutos; precisa do Chrome e de internet, e não de um servidor ligado): ele abre o app como uma pessoa nova,
com a internet travando de vários jeitos, e confere se ele abre e se uma versão nova chega como deve.

Os alertas do Guardião, a ficha, os níveis de sucesso, as armas, o PDF e as pistas têm testes que rodam sem
navegador, com o Node.js: `node --test tests/alertas.test.js tests/ficha.test.js tests/niveis.test.js
tests/armas.test.js tests/pdf.test.js tests/pistas.test.js` (é preciso listar os arquivos: o Node não aceita
só a pasta).

A mesa compartilhada também roda no computador, sem publicar nada: `node tools/mesa-local.mjs` liga uma cópia
da mesa de teste em http://localhost:8787 (na primeira vez, precisa de internet, para baixar o simulador do
Cloudflare). Com ela ligada, dentro de `server/`: `MESA_URL=http://localhost:8787 npm run test:mesa`.
