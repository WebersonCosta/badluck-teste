# BadLuck (antes, Dados de Arkham): notas do projeto

Notas para continuar o trabalho numa conversa nova sem perder nada. O README explica o app para
quem usa; aqui ficam o estado atual, as decisões já tomadas, o jeito de trabalhar e as ideias
para depois. Mantenha este arquivo em dia a cada etapa.

## Quem pede e como trabalhar

- Quem pede o projeto é Weberson Costa, que não programa e fala português: todas as explicações
  são em português simples, sem jargão. Weberson testa no celular e decide; o Claude escolhe as
  ferramentas e faz todo o desenvolvimento.
- A pasta do projeto fica na Área de Trabalho (`Dados de Arkham`, dentro do OneDrive) e é o
  próprio repositório: o que está salvo nela é o que vai para o GitHub.
- **O endereço oficial só muda com um pedido explícito, como "pode publicar".** Todo trabalho
  novo vai para a linha `desenvolvimento` e para o endereço de teste.
- Senhas e tokens nunca vão para o chat. O `git push` usa o login do GitHub que já está guardado
  no Windows (Git Credential Manager).
- Os dois repositórios são públicos. Qualquer mudança que exija mexer na visibilidade de um
  repositório precisa ser perguntada antes.
- Nada de reescrever histórico (`push --force` é bloqueado aqui). O endereço de teste é
  atualizado com um commit novo por cima (veja "Fluxo").
- As mensagens de commit terminam com a linha `Co-Authored-By` que o sistema indicar.
- Quando Weberson pedir para avisar de problemas antes de implementar, explicar o problema e
  perguntar antes de mexer.
- **O app calcula e informa; quem decide é a mesa.** Dito por Weberson em 14/12/2026, ao mandar o capítulo de
  regras: "o sistema não precisa ser tão rígido com elas. Muitas regras podem ser acertadas com o mestre e
  permitir adaptações". Nada de bloquear nem de exigir: o que o app fizer sozinho tem de se desfazer com um
  toque.

## Estado atual (18/12/2026)

| | Versão | Onde |
| --- | --- | --- |
| Oficial | **1.9**, publicada em 15/12/2026 | `main` = tag `v1.9` (37ab77c), https://webersoncosta.github.io/badluck/; mesa oficial em https://mesa-arkham.mesa-arkham.workers.dev (com o servidor das pistas e do apontar desde 15/12/2026) |
| Desenvolvimento | 1.10, ainda sem novidades | `desenvolvimento`; endereço de teste, https://webersoncosta.github.io/badluck-teste/, com o envio `teste 32` (igual à 1.9); a mesa de teste tem o mesmo servidor da oficial |

Versões publicadas (tags): `v1.0` (3ac132c), `v1.1` (94cafb6), `v1.2` (d41a027), `v1.3` (fb4481a), `v1.4` (caf3124), `v1.5` (225698b), `v1.6` (0ab8abf), `v1.7` (92ff915), `v1.8` (09c1199) e `v1.9` (37ab77c). A 1.1
trouxe: vários dados juntos (fórmulas como 2d6 + 6), o 1d3, atalhos e fórmulas favoritas, os modos
dado único e montagem, as atualizações sem mistura de versões e o número da versão no canto. A 1.2
trouxe a mesa compartilhada (fase 2), com os valores do investigador. A 1.3 trouxe a física nova dos
dados: menores (82%), sem tremor, empurrões mais raros e mais discretos, e a mesma física em
qualquer aparelho. A 1.4 trouxe a fase 3 da mesa compartilhada, versão enxuta: os alertas do
Guardião (SAN e PV) e tirar um lugar da mesa. A 1.5 ajustou os alertas (o aviso some sozinho; o
histórico só apaga no "Apagar") e consertou a folha dos valores que fechava ao clicar num campo, no
PC. A 1.6 trouxe a logo nova, em 3D, nos ícones do app e na prévia dos links (o convite da mesa). A 1.7
trouxe a fase 4 (a ficha do investigador, frente e verso, em arquivo e em PDF), o nome novo, BadLuck, com o
endereço novo, o alto da tela livre para os dados e a rolagem mais leve com a ficha aberta. A 1.8 trouxe a
fase 5 (tocar na ficha para rolar os testes e as armas, com o nível de sucesso) e a primeira abertura que se
recupera sozinha. A 1.9 trouxe a fase 6 (documentos e pistas na mesa compartilhada, com o apontar). A próxima
fase da ordem é a 7 (polimento e atmosfera), quando Weberson pedir.

- Próximo envio para o teste: subir o `RELEASE` do `sw.js` para 33.
- **Mapa com marcadores (em conversa desde 18/12/2026; nada começado).** Um colega do grupo pediu mapas pelas
  pistas, com os retratos dos investigadores posicionados neles. Decidido por Weberson: o jogador move só o seu,
  e o Guardião move todos; o retrato fica no alto da ficha, à esquerda, onde está "Ficha do investigador"; sem
  quadriculado; a névoa fica para uma atualização futura; os marcadores do Guardião (NPCs e criaturas, que podem
  ficar escondidos até ele revelar) vêm no segundo envio. Um esboço de três telas foi mostrado a ele. A
  proposta, o decidido e o que falta estão no plano ("Mapa com marcadores").
- **A 1.9, publicada (15/12/2026).** Com o "Pode publicar" de Weberson. O servidor da mesa mudou (as pistas e o
  apontar): a mesa oficial foi antes do app. Em 16/12/2026, ele contou que testou ("não encontrei nenhum erro até
  agora") e que os colegas ficaram empolgados; ninguém do grupo tem iPhone. Perguntou também até onde daria para
  divulgar o link (veja "Quanto o plano gratuito aguenta", em "Mesa compartilhada: o servidor").
  - Antes, no computador: uma sala criada pelo servidor da 1.8 continuou com o servidor novo (os mesmos lugares, o
    histórico e os valores; as pistas e o apontar funcionaram nela) e o ensaio da passagem, com as duas versões
    (`git archive`) num servidor local, no caminho `/badluck/`: quem tem a 1.8 guardada recebe a 1.9 sozinho em
    6,5 s, com a ficha (151 campos, um por um), os valores e as favoritas; a lista das pistas abre; o app em uso
    não é interrompido; e, voltando à 1.8, a ficha usada na 1.9 continua abrindo.
  - A mesa oficial (`npm run deploy:oficial`, com os 21 testes das regras antes) e, contra ela, o teste dos
    aparelhos: 44 de 45 (o da sala que se apaga sozinha, pulado), com as dez imagens de 1,48 MB de 2 a 3,3 s cada;
    outras origens recebem 403.
  - Depois, no endereço oficial: os 46 arquivos iguais aos do projeto, uns 60 s depois do envio; quem tinha a 1.8
    guardada, do endereço de verdade, recebeu a 1.9 sozinho em 8 s, com a ficha, os valores e as favoritas iguais;
    um teste, um ataque, um dano, o uso sem internet, uma pessoa nova (abriu em 4,4 s) e a mesa oficial
    respondendo. Com a mesa oficial, um Guardião num PC mostrou uma pista a uma jogadora num celular, e o apontar
    foi e voltou em uns 0,66 s, no ponto certo; a pista recolhida e a mesa encerrada, sem erros.
  - Num iPhone de verdade, ninguém conferiu, e no grupo não há quem confira. As escolhas do apontar que podem mudar
    estão logo abaixo.
- **O apontar (fase 6, segundo envio; `teste 32`, 15/12/2026).** Weberson disse "Sim, pode começar o 'apontar'",
  sem esperar o seu teste do primeiro envio. Feito: com uma pista da mesa aberta, um toque (no PC, um clique)
  acende um círculo naquele ponto, com o nome e a cor de quem apontou, na tela de quem também a está vendo (veja
  "Documentos e pistas", "Apontar"). **O servidor mudou de novo** (a mensagem `point`): a mesa de teste foi antes
  do app, e a oficial vai antes da publicação.
  - Testado no computador, com a mesa no próprio PC: o Guardião num PC e três celulares simulados, um deles no
    `teste 31` (ignora o ponto, sem erro); os testes do app (66), das regras da sala (21), dos aparelhos simulados
    contra a mesa local e contra a de teste publicada (44 de 45, com o apontar; o da sala que se apaga sozinha,
    pulado) e, de novo, os três ensaios do primeiro envio.
  - Escolhas minhas, ditas a Weberson como coisas que podem mudar: o círculo fica uns 6 s, com o nome e a cor do
    lugar (o próprio aparece como "Você"); o toque espera 0,3 s antes de apontar (dois toques ampliam); com a
    imagem ampliada em outro pedaço, o círculo espera na borda com uma seta, e um toque nele leva até o ponto; o
    Guardião aponta em "Ver grande" (a imagem não abre sozinha para ele ao mostrar).
  - No ar (15/12/2026): a mesa de teste com o apontar (`npm run deploy:teste`; o login do wrangler ainda valia) e,
    contra ela, o teste dos aparelhos (44 de 45); o `teste 32`, com os 46 arquivos do app iguais aos do envio. O
    GitHub trocou os arquivos em menos de um minuto, antes de dar para guardar o `teste 31` do ar: a passagem foi
    conferida com as duas versões servidas no PC, no caminho do endereço de teste (sozinha, em 6 s, com as
    preferências). No endereço publicado, com a mesa de teste, o clique de um Guardião num PC chegou ao celular de
    uma jogadora em 0,65 s (0,3 s são a espera por um segundo toque), e o toque dela, ao PC, em 0,66 s, no ponto
    certo e sem erros. No oficial desde a 1.9.
- **Documentos e pistas (fase 6, primeiro envio; `teste 31`, 14/12/2026).** Com a proposta explicada, Weberson
  disse "Pode começar", com as três sugestões (no plano, "Fase 6"). Feito: o Guardião prepara imagens antes da
  sessão e as mostra a todos ou a jogadores escolhidos; quem pode ver recebe a imagem aberta, quem não pode, só
  um aviso; o jogador relê as recebidas, também depois do fim da mesa (veja "Documentos e pistas"). O
  "apontar" é o segundo envio. **O servidor mudou**: a mesa de teste precisa ir antes do app, e a oficial,
  antes da publicação.
  - Testado no computador, com a mesa rodando no próprio PC (`tools/mesa-local.mjs`) e quatro navegadores (o
    Guardião num PC, jogadores em celulares simulados, um deles na 1.8); os testes do app (63), das regras da
    sala (20), dos aparelhos simulados contra a mesa local (38, também com dez imagens perto do limite) e da
    primeira abertura (14 casos).
  - **A mesa de teste nova e o envio (14/12/2026).** O login do wrangler neste PC tinha vencido (veja "Etapa
    atual"); Weberson entrou de novo, e a mesa de teste foi ao ar (`npm run deploy:teste`). Contra ela, o teste
    dos aparelhos: 38 de 38 (o da sala que se apaga sozinha, pulado), e as dez imagens de 1,48 MB foram e
    voltaram inteiras, de 2 a 4 s cada uma, daqui: o plano gratuito aguentou. O `teste 31` ficou no ar uns 30 s
    depois do envio, com os 49 arquivos do app iguais aos do projeto; quem tinha o `teste 30` recebeu o novo
    sozinho em 9 s, com as preferências. No endereço publicado, com a mesa de teste, um Guardião num PC mostrou
    uma foto pesada a uma jogadora num celular (ela a viu 3,6 s depois do toque), recolheu e encerrou a mesa,
    sem erros. No oficial desde a 1.9.
- **A 1.8, publicada (14/12/2026).** Com o "Pode publicar" de Weberson, depois de testar os dois envios da fase 5
  (abaixo). O servidor da mesa não mudou desde a 1.4, e a mesa oficial ficou como estava.
  - Antes, um ensaio no computador: as duas versões (`git archive`) num servidor local, no caminho `/badluck/`, e
    um Chrome à parte. Passou: a chegada da 1.8 a quem tinha a 1.7, também com o app em uso (não interrompe), e a
    volta para a 1.7, que abre a ficha usada na 1.8.
  - Depois, no endereço oficial: os 42 arquivos iguais aos do projeto, uns 30 s depois do envio; quem tinha a 1.7
    guardada recebeu a 1.8 sozinho em 8 s, com a ficha (151 campos), os valores e as favoritas iguais; um teste,
    um ataque, um dano, o uso sem internet, uma pessoa nova e a mesa oficial respondendo.
  - Num iPhone de verdade, ninguém conferiu ainda. Ditas a Weberson antes de publicar, como escolhas que podem
    mudar: o app marca a evolução sozinho num sucesso; o nome "Fracasso" (a ficha do livro diz "Falha"); a ficha e
    o dano da arma escondidos dos jogadores na rolagem aberta do Guardião.
- **As armas pela ficha (fase 5, segundo envio; `teste 30`, 14/12/2026).** Weberson mandou começar sem esperar o
  seu teste do primeiro envio ("Pode começar já"). Feito: cada arma da ficha, e o Desarmado, tem os botões
  "Ataque" e "Dano", e a faixa leva de um ao outro sem abrir a ficha (veja "As armas pela ficha"). Testado no
  computador, também numa mesa, com um jogador na 1.7, e no endereço de teste publicado (quem tinha o `teste 29`
  recebeu a versão nova sozinho, e o ataque e o dano funcionam sem internet), e por Weberson, no mesmo dia, junto
  com o primeiro envio: "Funcionou bem nos meus testes". Avisado a Weberson: o dano extremo e o defeito foram
  conferidos fora do livro; os dois pontos incertos estão no plano, "Fase 5". Se mandar prints do capítulo de
  combate, conferir.
- **A primeira abertura que se recupera sozinha (envio `teste 29`, 14/12/2026).** Weberson aceitou o conserto
  proposto ("Sim, pode consertar"). Só muda alguma coisa para quem abre o app pela primeira vez e a internet
  trava num arquivo (veja "A primeira visita que trava", em "Atualizações e os dois endereços"). Testado no
  computador. No oficial desde a 1.8.
- **Os testes pela ficha (fase 5, primeiro envio; `teste 28`, 14/12/2026).** Com a proposta explicada,
  Weberson mandou as 17 páginas do capítulo 5 do livro ("Sistema de Regras", páginas 82 a 99) como
  referência, com a orientação de não ser rígido (veja "Quem pede e como trabalhar"). Feito: tocar no nome de
  uma perícia, de uma característica, da SAN ou da Sorte deixa o teste pronto, e o resultado diz o nível de
  sucesso (veja "Testes pela ficha"). Testado no computador e por Weberson, junto com as armas (acima). Avisado a
  Weberson: os nomes do livro são "sólido" (o sucesso que passa num teste Difícil) e "Fracasso".
- **O endereço novo, `badluck` (envio `teste 27`, 13/12/2026).** Com a rolagem leve e o PDF testados no
  celular, Weberson decidiu: "Quero trocar o endereço já nesta atualização, no momento ninguém ainda
  criou fichas oficiais, só testes. E ainda, ninguém vai jogar hoje."
  - Dois repositórios novos, `badluck` e `badluck-teste`, em vez de renomear os antigos: um repositório
    renomeado deixa o endereço antigo em "página não encontrada"; com os novos, nada sai do ar, e tudo se
    desfaz com um envio. Os antigos, `Dados-de-Arkham` e `Dados-de-Arkham-teste`, ficam só com a página que
    leva ao novo (veja "O endereço antigo") e **não podem ser apagados nem renomeados**.
  - Em minúsculas porque o endereço do GitHub Pages diferencia maiúsculas (`/dados-de-arkham/` dá 404), e
    assim dá para ditar numa call.
  - O que mudou no app: o caminho no `index.html` e no `sw.js`, o `og:image`, os nomes das cópias
    guardadas e o `id` dos manifestos. O servidor da mesa não mudou (confere só a origem). O que cada um
    guardou continua no Android e no computador (a origem e os nomes `arkham-*` são os mesmos); no
    iPhone, o ícone novo começa vazio.
  - No mesmo envio: na primeira visita ao endereço de teste, o canto já mostra o número do envio (antes, só
    a partir da segunda: a cópia do app assume depois de a página abrir).
  - Weberson criou os dois repositórios (públicos, com o README, para a `main` já existir, e com o Pages
    ligado nela) e disse "Criei, pode publicar". A ordem: a 1.7 no `badluck` e no `badluck-teste`, a
    conferência dos dois e, só então, a página nos antigos. O commit "Versão 1.7" tem dois pais: a 1.6 e o
    "Initial commit" do repositório novo.
  - Conferido no ar: os 41 arquivos iguais aos do projeto nos dois endereços, um lance, a ficha, a mesa
    respondendo, o uso sem internet, e a passagem com a 1.6 e o `teste 26` guardados antes da mudança, a
    partir dos endereços antigos de verdade (uns 5 s com o app antigo na tela, e tudo o que estava guardado
    continuou). Weberson trocou o ícone no celular, um Android, no mesmo dia: "Deu certo". Os passos do
    iPhone ainda não foram conferidos num aparelho de verdade.
- **A rolagem mais leve (envio `teste 26`, 13/12/2026).** Weberson testou o `teste 25` no celular: a ficha
  funcionou bem, mas a rolagem da tela não estava tão leve quanto gostaria ("acho que o sistema está
  ficando pesado"). Pediu a explicação antes de qualquer mudança e, com ela, disse "Pode pausar".
  - A causa, medida no computador imitando um celular: a mesa 3D era desenhada em todo quadro também atrás
    da ficha, que cobre uns 90% da tela, e a rolagem usa a mesma placa de vídeo. O papel antigo não pesava
    (trocado por uma cor lisa, dava no mesmo), e o app não tinha engordado: a cena é a mesma da 1.0, e ele
    abre no mesmo tempo. O peso já existia; antes, quase não havia o que rolar por cima da mesa.
  - O conserto: com a ficha aberta no celular, a mesa dorme; atrás das outras folhas, é desenhada mais
    devagar (veja "O desenho da mesa"). De 33 a 35 atualizações por segundo, com paradas de até 0,15 s,
    para 60, quase sem quadros perdidos (de uns 40 em 400 para 0 ou 1); a placa de vídeo, de quase 100%
    ocupada para menos de 10%.
  - Weberson testou no celular no mesmo dia: "Ficou leve". O passo seguinte não foi preciso. Fica guardado,
    para o caso de um aparelho mais fraco ainda pesar (só com o OK de Weberson): deixar a própria mesa mais
    leve com os dados parados, o que pode mudar um pouco o visual: desenhá-la menos vezes (num celular de
    120 Hz, hoje são até 120 por segundo) ou com menos nitidez (com 1,5 em vez de 2, cada desenho cai para
    uns 60% do custo; a névoa é uns 20%, e a sombra, uns 12%).
  - No mesmo envio, um defeito achado junto: no iPhone com o app instalado, as últimas linhas do texto no
    fim da ficha saíam cortadas (veja "Ficha do investigador").
- **As armas e o verso da ficha (fase 4, segundo envio; `teste 25`, 13/12/2026).** Com o "Pode começar" de
  Weberson: os botões "Frente" e "Verso" no alto da ficha; as armas na frente (o Desarmado pronto, com
  Lutar (Briga)) e, no verso, os antecedentes, o equipamento e o dinheiro, na tela, no arquivo e no PDF,
  que virou uma folha frente e verso (veja "Ficha do investigador"). Testado no computador (também numa
  mesa, na de teste, e num iPhone simulado) e por Weberson no celular: funcionou bem, fora a rolagem
  pesada, consertada no `teste 26` (acima). Ficaram de fora, da ficha de papel, o quadro dos companheiros
  investigadores e as referências rápidas (texto do livro). Se Weberson mandar prints: a tabela de armas
  (para uma lista pronta) e a de dinheiro pelo Nível de Crédito (para conferir).
- **A ficha em PDF (envio `teste 23`, 13/12/2026).** Weberson aceitou a proposta de um botão para salvar
  a ficha em PDF, com fundo claro ("Sim, quero o PDF"). A recomendação era fazê-lo depois das armas e
  da página 2; foi feito antes, porque a folha já servia assim, e elas entraram no `teste 25`. Testado no
  computador e por Weberson no celular ("esta funcionando como esperado"). No envio `teste 24`, os botões de salvar
  da ficha nova, desligados até ela ganhar um nome, passaram a parecer desligados (a regra
  `.is-quiet` do `app.css` vinha depois da `:disabled` e a cobria).
- **A ficha num papel antigo (envio `teste 22`, 13/12/2026).** Weberson prefere ler em fundo claro e
  sugeriu, para a tela da ficha, um papel antigo, meio amarelado, que mantivesse o clima de Call of
  Cthulhu. Só a ficha mudou; o resto do app continua escuro (veja "Ficha do investigador"). Não é uma
  escolha de cada um: a ficha é de papel para todos. Perguntou também do arquivo em Markdown: ele só
  tem texto, e o fundo é o do programa que o abre (daí o PDF, acima).
- Dúvida dele sobre os pontos de perícia (13/12/2026), respondida: o valor inicial é de graça, e só o
  que passa dele sai dos pontos; a caixinha é a marca de evolução, não uma escolha da perícia. Ele não
  quis mudar a explicação da ficha.
- **O nome do app: BadLuck (envios `teste 20` e `teste 21`, 10/12/2026).** Weberson perguntou se
  fazia sentido manter o nome tão grande no alto da tela, pensando em tirar, e se ainda dava tempo de
  trocar o nome do app.
  - No envio `teste 20`, a pedido dele, o nome e a linha embaixo dele ("Teste percentual · d100", que
    repetia a bandeja) saíram do alto, e o nome foi, pequeno, para o canto de baixo, junto com a
    versão (veja "Atualizações e os dois endereços" e "Cabeçalho"). Em 360 px, o alto passou de 77
    para 43 px, os quatro botões cabem numa linha (também em 320 px, com o "Mesa · 7") e a mesa dos
    dados ganhou 34 px.
  - O nome novo: Weberson quer outros sistemas depois (Ordem Paranormal e talvez O Cordel do Reino do
    Sol Encantado, projetos nacionais), então o nome precisa servir para qualquer jogo. Das três
    sugestões de sorte e azar com humor (**BadLuck**, **Fumble** e **Azarão**), escolheu **BadLuck**
    (a ideia dele era BadLuck3D; o "3D" foi desaconselhado, por ser comum em apps de dados e falar só
    dos dados). Procurado na internet: nenhum rolador de dados ou app de RPG com esses nomes; há um
    jogo pequeno "Bad Luck" no itch.io, vários jogos com "Fumble" no nome e um app de vídeo chamado
    "Azar"; "azarão" é palavra comum no futebol e nas apostas.
  - No envio `teste 21`, o nome que aparece virou BadLuck: o `APP_NAME` de `src/version.js` (a aba,
    o canto, o `h1` escondido e o convite da mesa, "Mesa do BadLuck, código …"), o `index.html` (o
    título, o `og:title` e o nome no iPhone), os manifestos ("BadLuck" e "BadLuck Teste" embaixo do
    ícone) e o texto do arquivo da ficha. O `theme.title` passou a ser o nome do tema ("Arkham"), que
    ainda não aparece: vai servir quando houver outros temas. Ficaram os nomes que ninguém vê
    (`arkham-*`, `mesa-arkham`), para não perder o que está guardado, e a descrição de
    `server/package.json` (mudar `server/` pediria publicar a mesa oficial de novo).
  - O endereço mudou depois, junto com a publicação da 1.7 (veja "O endereço novo", acima).
  - Evitar "Call of Cthulhu" e "Chamado de Cthulhu" no nome (marca da Chaosium).
- **A ficha do investigador (fase 4, primeiro envio; `teste 19`, 10/12/2026).** Weberson, lendo o
  capítulo 3 do livro, decidiu criar a ficha dentro do app (o caminho B do debate, que está no plano,
  "Fase 4"), e não só carregar um Markdown pronto: um formulário com as contas feitas, preenchido
  digitando, com as duas épocas (1920 e moderna) e salvo e aberto em arquivo Markdown. Deu o "pode
  começar" em 10/12/2026. O primeiro envio tem a ficha principal, os máximos de PV, SAN, Sorte e PM
  saindo dela e a troca de "ferimento grave" por "lesão grave" nos alertas (veja "Ficha do
  investigador", abaixo). Testado no computador: as contas, as épocas, os pontos, o arquivo indo e
  voltando e, com duas abas, a ficha mudando os valores que o Guardião vê (e o alerta já com "lesão
  grave"). O segundo envio, as armas e a página 2, é o `teste 25` (acima).
- **A logo nova (versão 1.6, publicada em 15/11/2026).** Weberson pediu para trocar a logo desenhada (o d20
  de osso com o olho, os tentáculos e o círculo de sigilos, feita por `tools/icone.html`) por uma
  logo 3D do mesmo tema, que ele pôs em `icons/logo3D.jpg` (1024 × 1024). Os ícones agora saem dela
  por `tools/icones.ps1` (veja "Ícones"); o `tools/icone.html` saiu (o desenho antigo está no
  histórico, na tag `v1.5`). No envio `teste 17`. Weberson perguntou se a logo do convite da mesa
  (a prévia do link no Discord) também tinha mudado: ainda não, porque a prévia usa o ícone do
  endereço oficial. No envio `teste 18`, a prévia ganhou uma imagem própria, leve e com nome novo
  (`icons/preview.jpg`), que aparece nos convites depois de publicar. Publicada com o "pode publicar"
  dele; o servidor não mudou, e a mesa oficial ficou como estava. Conferido no endereço oficial: v1.6,
  sem erros, os ícones novos e a `preview.jpg` no ar (64 KB), e a mesa oficial respondendo. Próxima
  fase da nova ordem: a 4 (a ficha, primeiro degrau), quando Weberson pedir.
- **Ajustes depois da 1.4 (versão 1.5, publicada em 14/11/2026; envio `teste 16`).** Weberson
  pediu: os alertas não precisam ficar para sempre; o aviso no alto some sozinho depois de alguns
  segundos se ninguém tocar em "Entendi"; no histórico, o alerta só sai por uma ação de propósito do
  Guardião. E relatou um erro no PC: na folha dos valores, depois de criados, clicar num campo de
  máximo fechava a folha (pelo Tab dava certo). A causa: o campo, ao ganhar o foco, subia a folha
  (`at-top`, feito para o teclado do celular); o botão do mouse era solto já sobre o fundo escuro, e
  o Chrome manda o clique para o elemento que contém os dois pontos (o fundo), que fechava a folha.
  No celular o toque é conferido num ponto só, por isso funcionava. Feito: veja "Folhas" e "Mesa
  compartilhada: alertas e tirar um lugar". Publicado com o "pode publicar" dele; o servidor não
  mudou, e a mesa oficial ficou como estava. Conferido no endereço oficial: v1.5, sem erros, e a mesa
  oficial respondendo. Próxima fase da nova ordem: a 4 (a ficha, primeiro degrau), quando Weberson
  pedir.
- **Fase 3 da mesa compartilhada, versão enxuta (versão 1.4, publicada em 14/11/2026).** Depois da
  primeira sessão com o grupo, Weberson reviu as prioridades (o critério e a nova ordem estão em
  "Etapa atual", abaixo, e no plano) e pediu a fase 3 enxuta: alertas para o Guardião (SAN e PV, com
  lembretes da regra) e tirar um lugar da mesa, com a proteção no servidor. No envio `teste 15`, com
  a mesa de teste atualizada (teste dos aparelhos: 28 de 28), e publicada com o "pode publicar" dele:
  primeiro a mesa oficial (`npm run deploy:oficial` e o teste dos aparelhos contra ela: 28 de 28;
  outras origens recebem 403), depois o app. Conferido no endereço oficial: v1.4, sem erros, e a
  mesa oficial respondendo.
  Veja "Mesa compartilhada: alertas e tirar um lugar". Próxima fase da nova ordem: a 4 (a ficha,
  primeiro degrau), quando Weberson pedir.
- **A física dos dados (versão 1.3, publicada em 13/11/2026).** Weberson notou no celular dados
  tremendo quando quase parados e empurrõezinhos em dados quase parados; pediu menos empurrões e
  mais discretos, dados um pouco menores, sensação de mais peso e um painel de ajuste temporário
  (envio `teste 13`). Testou no celular e no PC (relatado em 13/11/2026): a redução do tamanho foi
  bastante benéfica, sem nenhum problema de 80% a 85%; não percebeu diferença no peso. Fixados
  tamanho 82% e peso 0 em `FEEL` (`src/core/physics.js`) e tirado o painel, no envio `teste 14`
  (veja "Dados e física"), e publicado com o "pode publicar" dele. Conferido no endereço oficial:
  v1.3, sem erros, e a mesa oficial respondendo (uma ligação a um código que não existe recebe
  `room-not-found`, sem gravar nada: um jeito seguro de ver se a mesa está no ar).
- A passagem da 1.0 para a 1.1 ainda dependeu do `sw.js` antigo (o da 1.0, que buscava cada
  arquivo na internet): nos primeiros minutos depois da publicação, quem abriu o app pode ter
  pegado uma página misturada e precisado fechar e abrir de novo. Da 1.1 em diante, as
  atualizações chegam inteiras.

**Etapa atual: mesa compartilhada.** O Guardião e até 6 jogadores rolando juntos, cada um no seu
aparelho, numa call do Discord. O plano de Weberson (sala com código, visibilidade aberta, privada
ou secreta protegida no servidor, o Guardião, a mesa ritual 3D e as 5 fases) está em
[`docs/plano-mesa-compartilhada.md`](docs/plano-mesa-compartilhada.md): leia antes de mexer nisso.
- **Prioridades revistas por Weberson em 14/11/2026**, depois da primeira sessão com o grupo (no
  plano, "Prioridades depois da primeira sessão", que vale mais que a lista de fases original):
  - **Critério para novas funcionalidades:** o jogo é por voz no Discord, então só vale construir o
    que faz algo que a voz não faz.
  - **Nova ordem** (na lista dele, itens 1 a 5; aqui, fases 3 a 7): 3. painel do Guardião, versão
    enxuta (alertas e remover lugar); 4. ficha, primeiro degrau (carregar a ficha em Markdown e ver
    no app; PDF só para ver; mudou em 10/12/2026: a ficha é criada no app, veja "Ficha do
    investigador"); 5. ficha, segundo degrau (perícias tocáveis com nível de sucesso e
    contadores ligados à tabela "Valores derivados"); 6. documentos e pistas (imagens reveladas a
    todos ou a jogadores escolhidos, com a visibilidade que já existe, e um "apontar" na imagem);
    7. polimento e atmosfera (velas reagindo ao jogo, trilha sonora, efeitos do Guardião). Publicadas: a 3
    (versão 1.4), a 4 (1.7), a 5 (1.8) e a 6 (1.9).
  - **Arquivada (não descartada):** a mesa ritual 3D. Na sessão, a aba de rolagens bastou.
  - **Ideias sem prioridade:** pedido de rolagem secreto do Guardião para um jogador; rolagem de
    grupo; rolar em segredo por um jogador com nível de sucesso (depende da ficha); teste de Sanidade
    guiado; Sorte do grupo (rola quem tem a menor Sorte); NPCs salvos para rolagens secretas;
    referência rápida de regras com texto próprio; criação guiada de personagem; outros temas e
    sistemas.
- Fase 1 (o plano) aprovada em 31/10/2026: as decisões e os 6 passos da fase 2 estão no fim do
  plano. Resumo: um servidor de salas no Cloudflare (Workers + Durable Objects, plano gratuito,
  sem cartão), JavaScript puro, sem biblioteca de interface.
- Fase 2, passo 1 (preparação, o app não mudou) pronto em 31/10/2026: o servidor em `server/`
  (veja "Mesa compartilhada: o servidor" abaixo). A mesa de teste está no ar em
  https://mesa-arkham-teste.mesa-arkham.workers.dev e passou no teste dos três aparelhos (12 de
  12, com o tempo sem uso reduzido a 20 s só para o teste). A mesa oficial está no ar desde
  06/11/2026 em https://mesa-arkham.mesa-arkham.workers.dev, criada com o "pode publicar".
- A conta do Cloudflare é de Weberson (plano gratuito, sem cartão). O subdomínio gratuito
  `mesa-arkham.workers.dev` foi criado pelo wrangler no primeiro envio. Este PC guarda o login do
  wrangler (fora do projeto, em `%APPDATA%\xdg.config\.wrangler`), feito só com as permissões de
  Workers: `wrangler login --scopes account:read user:read workers:write workers_scripts:write`.
  O login vence depois de muito tempo sem uso: em 14/12/2026, um mês depois do último envio (14/11), o
  Cloudflare recusou renová-lo ("400 Bad Request"; o wrangler diz "Not logged in"). Para entrar de novo, com
  o OK de Weberson: `npx wrangler@4.151.3 login` com essas permissões, dentro de `server/`, em segundo plano.
  Ele abre a página do Cloudflare no navegador de Weberson, que entra e toca em "Allow"; o wrangler espera a
  resposta na porta 8976.
- Fase 2, passo 2 (entrar na mesa) testado e aprovado por Weberson em 31/10/2026 (PC como
  Guardião, celular como jogador, `?aba` para um terceiro).
- Fase 2, passo 3 (rolagens ao vivo, com rótulo) testado e aprovado por Weberson em 31/10/2026.
- Fase 2, passo 4 (privada, secreta e suspense) testado e aprovado por Weberson em 31/10/2026: a
  escolha de quem vê perto da bandeja (o Guardião rola secreta por padrão), o sinal de suspense
  e as marcas "privada" e "secreta".
- Fase 2, passo 5 (quedas e encerramento) testado e aprovado por Weberson em 31/10/2026: a fila
  das rolagens feitas sem conexão, o aviso "Sem conexão com a mesa" perto da bandeja e o aviso de
  versão (veja "Mesa compartilhada: o app"), com a conferência de versão (`outdated`) na mesa de
  teste. "Encerrar a mesa" e a sala que se apaga sozinha já vinham dos passos 1 e 2.
- Fase 2, passo 6 (a sessão real no Discord, pelo endereço de teste) feito: Weberson, como
  Guardião, jogou uma sessão rápida com dois amigos só para testar as funções (as rolagens e a
  visão dos resultados), sem derrubar a internet de propósito, e não encontrou erro (relatado em
  06/11/2026; as quedas já tinham sido testadas no passo 5). Antes da sessão: a
  mesa cheia (o Guardião e 6 jogadores rolando ao mesmo tempo, na mesa de teste: cada rolagem
  chegou uma vez a cada um; o teste dos aparelhos agora tem esse caso, 13 de 13 com o da sala que
  se apaga sozinha pulado) e a tela com a mesa cheia e nomes compridos, que trouxe dois ajustes
  (envio `teste 10`): o rótulo que sumia no histórico e a lista de quem está na mesa, que tomava o
  lugar das rolagens. No envio `teste 11`, o convite que se perdia quando uma versão nova do app
  chegava logo depois de abrir o link (veja "Mesa compartilhada: o app").
- Risco conhecido para a sessão: cada navegador guarda a sua chave de aparelho. Quem entra por um
  caminho e volta por outro (no iPhone, o navegador de dentro do Discord, o Safari e o ícone na
  tela de início guardam coisas separadas) vira outro aparelho e ocupa mais um lugar, e ainda não
  dá para liberar um lugar (isso é do painel do Guardião, fase 3). Orientação dada: entrar e
  voltar sempre pelo link do convite; se a mesa encher, encerrar e criar outra.
- Valores do investigador (PV, SAN, Sorte e PM), pedidos por Weberson em 03/11/2026 antes da sessão
  real (envio `teste 12`): testados e aprovados por ele, com o PC como Guardião e o celular como
  jogador (relatado em 06/11/2026). A mesa de teste passou no teste dos aparelhos (22 de 22; o da
  sala que se apaga sozinha fica pulado). O
  pedido e a ideia da ficha do personagem estão no plano. Ficaram para depois: alertas para o
  Guardião, o painel completo e outras regras da mesa.
- Versão 1.2 publicada em 06/11/2026, com o "pode publicar" de Weberson. Primeiro a mesa oficial
  (`npm run deploy:oficial`; nos primeiros instantes o Cloudflare respondeu "error code: 1042" e
  logo passou), testada com os aparelhos simulados (22 de 22; outras origens recebem 403), e depois
  o app. Os valores do investigador guardados no endereço de teste não passam para o oficial (cada
  endereço guarda os seus).
- Fase 3, versão enxuta (pedida em 14/11/2026): alertas para o Guardião e tirar um lugar, no envio
  `teste 15` e publicada na versão 1.4 em 14/11/2026 (veja acima).

## Decisões tomadas (e por quê)

**Dados e física**
- O resultado é sempre a face que ficou para cima depois da física (cannon-es); nada é sorteado
  antes. As faces saem por igual (teste de qui-quadrado normal em milhares de lançamentos).
- d4 a d20, e o d100 feito de **dois d10**: dezenas (00 a 90, de pedra) e unidades (0 a 9, de
  osso). "00" com "0" vale 100.
- Dado que fica torto ou em cima de outro rola de novo. O primeiro empurrão é o menor que
  costuma resolver: escorado na borda ou num vizinho, um pulinho baixo para longe do apoio e para
  o lado mais livre; em cima de outro dado, rola para fora; de pé numa aresta, só na mesa, uma
  inclinada. Os dois seguintes são pulinhos de verdade para o lugar mais livre; depois, o dado é
  solto de novo num lugar livre. Escorado e parado (0,2 s) o empurrão vem logo, enquanto os
  outros ainda assentam; torto e se mexendo devagar, depois de 1 s. Dado deitado e quase parado
  dorme (`body.sleep()`: fica parado de vez até outro dado bater nele com força). Isso só apressa
  o fim: o número continua vindo da face.
- Com mais de 4 dados o lançamento é mais suave.
- A física da versão 1.3 (13/11/2026; o que se descobriu, com a ferramenta `tools/medir-dados.js`):
  - Tremor: a biblioteca devolvia quique de qualquer toque. A cada passo a gravidade dá ao dado
    parado uns 0,4 de velocidade, e a mesa devolvia isso como um pulinho: o dado quase parado
    tremia. Agora, no contato com a mesa, abaixo de 1,2·`pace` de velocidade de aproximação o
    quique é zero (`world.solver.solve` embrulhado). Entre dados e na borda o quique fica: sem
    ele, os dados ficavam mais escorados (medido).
  - Ritmo da tela: a física já andava em passos fixos de 1/120 s, mas a biblioteca
    (`world.step(dt, tempo, max)`) desiste dos passos quando um quadro passa de 8,3 ms de física,
    e os relógios do lance (`track`) contavam o tempo da tela uma vez por quadro. Num celular
    lento, ou num pico (no PC houve passos de 5 a 46 ms), os dados andavam em câmera lenta e os
    relógios corriam. Agora `step` faz os passos ele mesmo (até 8 por quadro), `track` roda a
    cada passo com o tempo da física e o desenho fica entre os dois últimos passos.
  - Tamanho e peso (`FEEL`, `setFeel`): `size` multiplica a forma da física e o desenho (`mesh.scale`
    em `syncMeshes`); `weight` de 0 (como na 1.2) a 10 muda gravidade (34 a 60), quique e atrito da
    mesa, freio do giro e do movimento; o lançamento acompanha a gravidade (`pace` = √(g/34)),
    para os dados ainda atravessarem a mesa. Dados e borda continuam lisos. Fixados em 13/11/2026:
    tamanho 82% e peso 0 (veja "A escolha", abaixo).
  - No envio `teste 13` (a proposta: 88% e peso 4), medido na mesa do PC (mediana até o resultado;
    lances com empurrão), antes → depois: d6 1,78 s → 1,47 s (2,3% → 4,6%); d20 2,67 → 2,08 s (5%
    → 4%); d100 com 2 de bônus 2,87 → 2,25 s (25% → 27%); 8d6 3,2 → 2,3 s (62% → 66%, tirados do
    lugar 0,18 → 0,18 por lance); 8 misturados 3,95 → 2,83 s (68% → 69%; tirados 0,37 → 0,2 por
    lance). Tremor (segundos de pulinhos por lance) de 0,08 → 0,01 com 1 dado e de 0,9 → 0,2 com 8.
    Mais peso deixa mais dados escorados (eles quicam menos e param onde caem): peso 9 tem o dobro
    de empurrões do peso 3. Experimentos que pioraram e foram desfeitos: rampinha no pé da borda e
    borda inclinada para fora (o dado fica mais escorado), empurrão leve repetido (com muitos
    dados, falha na metade).
  - A escolha (13/11/2026). Weberson testou o painel no celular e no PC: a redução do tamanho foi
    bastante benéfica, sem nenhum problema de 80% a 85%; não percebeu diferença no peso. Medido de
    500 a 1.000 lances de cada conjunto (d6, 3d6, d20, d100, d100 com 2 de bônus, 8d6 e 8
    misturados, `2d4+2d6+2d10+2d20`) em cada combinação (80%, 82% e 84% com pesos 0, 2 e 4; 82% com
    1 e 3): o peso muda mais que o tamanho. Na média dos 7 conjuntos, lances com empurrão: 23% com
    peso 0, 25% com 2, 27% com 4 (24,8% na 1.2), e o resultado 10%, 17% e 23% mais rápido que na
    1.2; de 80% a 84%, de 24,6% a 25,8%. Ficou 82% (o meio do que Weberson achou ideal) e peso 0
    (menos empurrões, o pedido dele, e ainda mais rápido que na 1.2). Com 82% e peso 0, contra a
    1.2: d6 1,83 s (1,77) e 2,9% com empurrão (4%); 3d6 2,05 s (2,0) e 12,8% (12%); d20 2,42 s
    (2,65) e 3,1% (4%); d100 2,4 s (2,63) e 9,7% (10%); d100 com 2 de bônus 2,53 s (2,85) e 22,8%
    (26,3%); 8d6 2,38 s (2,98) e 44% (56%), tirados do lugar 0,09 por lance (0,16); 8 misturados
    2,98 s (3,75) e 61% (62%), tirados 0,19 por lance (0,36). Tremor: 0,02 s por lance com 1 dado,
    0,23 com 8. A 1.2 foi medida com menos lances (de 200 a 400): a mesma medição feita duas vezes
    deu, por exemplo, 56% e 62% no 8d6.
  - Justiça conferida com o qui-quadrado, com 82% e peso 0 (de 1.500 a 3.000 lances): d4 p=0,82;
    d6 0,39; d8 0,87; d10 0,09; d12 0,12; d20 0,42; d100 dezenas 0,60 e unidades 0,98; d100 com 2
    de bônus, dezenas 0,42 e unidades 0,48. (No envio `teste 13`: d4 0,69; d6 0,25; d8 0,10; d10
    0,14; d12 0,67; d20 0,14; d100 0,58 e 0,84; com 2 de bônus, 0,26 e 0,89.)
- O painel de ajuste temporário (`src/tune-panel.js`, aberto com `?ajuste` fora do oficial: tamanho
  e peso, "Padrão", "Como era" e o tempo e os empurrões de cada lance) ficou só no envio `teste
  13` e saiu no `teste 14`, depois da escolha (está no histórico, no commit 0f84d50). Para
  comparar outros valores no computador: `__dados.table.setFeel({ size, weight })` e
  `tools/medir-dados.js`.

**Regras de Call of Cthulhu, 7ª edição (só no tema Arkham, em `rules.js`)**
- Crítico: d100 = 01 ("Sucesso crítico"). Desastre: d100 = 100. Num d100 puro é só isso; o desastre de
  96 a 99 precisa do valor, e vem nos testes pela ficha (veja "Testes pela ficha").
- Dados de bônus e de penalidade (até 2 de cada): cada um é mais um d10 de dezenas na mesa. O
  bônus fica com o menor resultado e a penalidade com o maior, sempre contando "00 + 0 = 100". A
  tela mostra todas as dezenas, com as descartadas riscadas e os dados delas apagados na mesa.
  Crítico e desastre olham o resultado final. Depois de cada lançamento a escolha volta a Normal.
- 1d3: rolado com um d6 de pedra (para não confundir com os d6 comuns); 1-2 vale 1, 3-4 vale 2
  e 5-6 vale 3. O resultado mostra a conversão ("5→3") e lembra a regra.
- Atalhos prontos: 3d6 (FOR CON DES APA POD), 2d6+6 (TAM INT EDU), 1d3 (soco), 1d4, 1d6, 1d10.

**Vários dados** (`src/core/formula.js`)
- Fórmula = grupos de dados iguais mais um número fixo (de −99 a +99). Limite de **8 dados** na
  mesa: com 10, a mesa do celular vira um amontoado e o resultado passa de 7 s.
- O d100 nunca entra numa fórmula; fica à parte, com bônus e penalidade.
- Resultado: o total grande e a conta embaixo ("5 + 3 + 6 = 14"), com a fórmula.
- Favoritas: até 12, guardadas no aparelho (`localStorage`), separadas entre oficial e teste.

**Montar e trocar dados** (`tapKind` em `src/main.js`; desenho de Weberson para a 1.1)
- **Modo dado único** (ao abrir e depois do ×): um toque em outro dado troca; toque duplo em
  outro dado soma os dois e entra no modo montagem; tocar no dado já escolhido soma mais um e
  entra no modo montagem; − e + também entram no modo montagem.
- **Modo montagem**: todo toque num dado soma; o d100 troca e sai do modo; o × sai do modo e
  volta a um dado só (o último tocado); depois de lançar, a fórmula continua montada.
- Toque duplo = dois toques no mesmo dado em menos de 350 ms (no mouse vale também o clique
  duplo do sistema). O primeiro toque já troca na hora, sem esperar; se o segundo vier, o dado
  que estava afundando volta para o mesmo lugar e os dois ficam somados. Consequência, explicada
  e aceita ("pela velocidade"): para ir de 1d4 a 2d20 é preciso uma pausa entre os dois toques.
- Saindo do d100, o toque duplo começa a montagem só com aquele dado. Atalhos de um dado só
  deixam no modo dado único; os de vários dados entram no modo montagem. Ao abrir o app, uma
  fórmula montada volta no modo montagem.
- Indicação do modo montagem: a fórmula acende e a legenda muda de "fórmula" para "somando"; o ×
  só fica ativo no modo montagem.

**Tema separado da mecânica**
- `src/core/` (física, formas, fórmulas, tela) vale para qualquer tema. `src/themes/arkham/` tem
  o visual, os sons, os textos e as regras do jogo (`rules.js`).
- O que um tema oferece (`theme.js`): `id`, `title` (o nome do tema; o do app é o `APP_NAME`, em
  `src/version.js`), `css`, `fonts`, `texts`, `view`,
  `createScene`, `createAudio`, `dieMaterial`, `dimDie`, `critical(setId, result)`, `modes`
  (rolagens especiais por conjunto: `'d100'` ou a fórmula sem espaços, como `'1d20'`), `tests` (os
  testes rolados pela ficha: `levels`, `outcome` e `read`; um tema com `sheet` precisa dele; o que se rola
  tocando na ficha é `sheet.testOf`), `kinds`
  (dados a mais, como o d3), `shortcuts`, `counters` (os valores do personagem na mesa
  compartilhada: `{ id, short, name }`), `alerts(change, memory)` (o que esses valores avisam ao
  Guardião; veja "Mesa compartilhada: alertas e tirar um lugar"), `sheet` (a ficha do investigador:
  os dados de `sheet.js`, o arquivo de `sheet-file.js` e, se quiser, o PDF de `sheet-pdf.js`, `toPdf`,
  e o papel de `paper.js`; sem ela, não há o botão "Ficha") e `haptics`.
- O caminho para vantagem e desvantagem de D&D (2d20, fica o maior ou o menor) está pronto e
  explicado no README ("Rolagens especiais"), e foi testado.

**Atualizações e os dois endereços**
- O `sw.js` guarda cada versão inteira (`badluck-v<RELEASE>` no oficial, `badluck-teste-v<RELEASE>` no
  teste; até a 1.6, no endereço antigo, `dados-de-arkham-…`) e o app sempre abre dela. A versão nova é baixada
  com `?v=<RELEASE>` (para o GitHub mandar o arquivo recém-publicado, e não uma cópia de até 10
  minutos atrás), tudo ou nada. Quando ela assume, a página recarrega antes do primeiro toque ou
  quando sai da tela; página que abriu quebrada recarrega na hora. O registro do `sw.js` fica no
  `index.html`, e não no `main.js`, para funcionar mesmo se o app quebrar.
  - Por quê: no teste da 1.1, o Chrome do PC mostrou a ★ e os botões + e − sem responder. O
    `sw.js` antigo buscava cada arquivo na internet, e logo depois de um envio o GitHub ainda
    servia alguns arquivos antigos, misturando versões.
- **A primeira visita que trava (achado em 14/12/2026; consertado no envio `teste 29`).** Na primeira visita
  não há cópia, e os arquivos vêm da internet um a um. Se um deles ficava **sem resposta**, o app parava na
  tela preta, em "Preparando a mesa…", sem erro nenhum; fechar e abrir de novo resolvia. (Com um arquivo
  **recusado**, a página já recarregava sozinha.) Foi assim da 1.1 à 1.7. Visto em 2 de
  160 visitas novas, as duas de 3 a 5 minutos depois do envio `teste 28`; não deu para saber qual arquivo
  travou, nem por quê. Não era mistura de versões (o GitHub trocou todos os arquivos de uma vez, uns 30 s
  depois do envio, e 109 de 109 visitas abriram nos 11 minutos seguintes a outro envio).
  - O conserto, no fim do registro da cópia, no `index.html`: na primeira visita, depois de 10 s **sem chegar
    nenhum arquivo** (`PerformanceObserver`) e com o app ainda fechado (o `main.js` marca `data-open` no
    `<html>` quando termina de abrir), a página abre de novo, da cópia. Se a cópia ainda não veio, começa a
    baixá-la (com um arquivo do `main.js` preso, o `load`, que a registra, nunca chega) e tenta outra vez a
    cada 10 s. Recarrega uma vez só: depois já há cópia.
  - Por que "10 s sem chegar nada", e não "10 s desde o começo", que foi a primeira tentativa: com a internet
    muito fraca (30 KB por segundo), a cópia começava a baixar junto com a página e disputava a conexão, e a
    primeira abertura ia de 21 para 29 s. A maior pausa normal entre dois arquivos é a espera do Three.js: 3 s
    com 60 KB por segundo, 5 com 30, 7 com 20 e 9,5 com 15. O próprio app, com todos os arquivos na mão,
    espera no máximo 5,5 s (o CSS do tema e as letras), e montar a cena não conta (a página só confere depois).
  - No `sw.js` (`addLibrary`): com o Three.js preso na página, o Chrome segura o pedido igual, o da cópia, por
    20 s; depois de 4 s, ela pede de novo, sem passar pela memória do navegador. Assim a recuperação caiu de
    33 para 16 s. Numa visita normal e numa atualização, nada é baixado em dobro (conferido).
  - Medido no computador: com um arquivo do app preso, o app abre sozinho em 12 s; com o Three.js, em 16 a 19.
    No endereço de teste publicado, de 14 a 16 s, com cada um de 6 arquivos preso. Sem nada preso, não muda:
    uma carga só e o mesmo tempo, também com 30 KB por segundo e com o processador 16 vezes mais lento. Num
    navegador sem 3D, a mensagem aparece e a página não fica recarregando.
  - Mexeu no começo do `index.html` ou no `sw.js`? Rode `node tools/primeira-visita.mjs`: ele acusa tanto a
    versão de antes quanto a primeira tentativa.
- **Suba o `RELEASE` do `sw.js` a cada envio que mude o app**; sem isso os aparelhos não baixam
  a versão nova. Arquivo novo do app entra em `APP_FILES`.
- Oficial e teste ficam no mesmo site (webersoncosta.github.io) e não se misturam: caminhos
  diferentes, manifesto próprio do teste (`manifest-teste.webmanifest`, "BadLuck Teste", outro
  `id`), cópias guardadas com nomes diferentes (cada um só apaga as suas) e preferências
  separadas (`arkham-dice-prefs` e `arkham-dice-prefs-teste`). O `index.html` descobre onde está
  pelo caminho e marca `data-place` (`oficial`, `teste` ou `local`).
- O nome e o número no canto (`showVersion`, em `main.js`): `BadLuck · vX.Y` no oficial; `BadLuck ·
  vX.Y · teste N` no teste, em que N é o `RELEASE` (o número chega quando o `sw.js` responde). Até a
  1.6, só o número (`v1.1`, `v1.1 · teste 5`), e o nome, Dados de Arkham, ficava grande no alto.

**O endereço antigo** (`tools/endereco-antigo/`; desde a 1.7)
- A pasta é publicada inteira na `main` dos dois repositórios antigos, por cima do que está lá (os comandos
  estão no README). O mesmo arquivo serve aos dois: descobre o destino pelo `-teste` do caminho.
- `sw.js`: assume no lugar do antigo, apaga só as cópias `dados-de-arkham-…` e se desliga. A página antiga
  (da 1.1 em diante) recarrega sozinha quando ele assume, como numa atualização: antes do primeiro toque, ou
  quando o app sai da tela. É por causa dele que as cópias novas têm outro nome: no mesmo site, um app
  apagaria a cópia do outro.
- `index.html`: no navegador, vai direto para o endereço novo, com o `?aba` e o `#mesa=CÓDIGO` do convite.
  No ícone instalado (`navigator.standalone` ou `display-mode`), fica e explica a troca do ícone, com os
  passos de cada aparelho: fora do endereço antigo, o app abriria ali dentro com uma barra do navegador por
  cima, e o ícone continuaria velho.
- O `id` dos manifestos: o da 1.6, `./`, vale a raiz do site (é contado a partir da origem, e não da pasta;
  conferido com o `Page.getAppId` do Chrome). Com o mesmo `id`, o Chrome trataria os dois como um app só, e
  quem tem o antigo poderia não conseguir instalar o novo; por isso o novo é `/badluck/`.
- Ensaiado num Chrome à parte, com um servidor imitando os quatro endereços e com as versões 1.0, 1.1, 1.6 e
  `teste 26` guardadas de verdade: a passagem, o convite antigo, o app em uso (não interrompe), o ícone, o
  teste ao lado do oficial, o endereço novo aberto antes do antigo e o uso sem internet. Na primeira vez, o
  app antigo aparece por alguns segundos antes da troca.

**Ícones** (desde o envio `teste 17`, a pedido de Weberson)
- A logo é `icons/logo3D.jpg` (1024 × 1024, dada por Weberson): o d20 de osso com o olho verde, os
  tentáculos e o anel de runas. `tools/icones.ps1` (PowerShell com um pedaço em C# e o
  `System.Drawing` do Windows: este PC não tem o Pillow do Python) gera `icon-512.png` e `icon-192.png`
  (a logo inteira), `apple-touch-icon.png` (180) e `icon-maskable-512.png` (o do Android, que recorta
  em círculo e só garante um círculo de 80% da largura: a logo vai a 80%, esfumada em círculo, sobre a
  cor média do fundo em volta do anel, que escurece para as pontas).
- Os ícones ficaram pesados (o de 512 tem 591 KB): o `APP_FILES` do `sw.js` guarda só o de 192 (a aba
  do navegador) e o do iPhone. O de 512 e o do Android só servem para instalar, com internet, e
  iriam em toda atualização (os ícones eram três quartos da cópia guardada).
- Os nomes dos ícones não mudaram (os manifestos e o `index.html` continuam iguais). Quem já
  instalou: no Android, o Chrome troca o ícone sozinho, com o tempo (às vezes pergunta); no iPhone,
  só tirando da tela de início e pondo de novo.
- A prévia dos links (o convite da mesa colado no Discord ou no WhatsApp) é o `og:image` do
  `index.html`, que aponta para `icons/preview.jpg` do endereço oficial (precisa ser o endereço
  inteiro, e os robôs das prévias não rodam o JavaScript que descobre se é teste ou oficial). É um
  JPEG de 512 × 512 e 64 KB, gerado pelo mesmo `tools/icones.ps1`: o ícone de 512 em PNG, de 591 KB,
  passaria do que o WhatsApp costuma aceitar (uns 300 KB), e o nome novo faz o Discord e o WhatsApp
  buscarem a imagem de novo, em vez de mostrar a antiga guardada. Até publicar, o arquivo não existe
  no endereço oficial: o convite do teste sai sem imagem, e o do oficial com a logo antiga.

**Mesa compartilhada: o servidor** (`server/`; o plano e o porquê em `docs/plano-mesa-compartilhada.md`)
- Cloudflare Workers + Durable Objects (SQLite), plano gratuito. Cada sala é um Durable Object
  (`Room`, em `worker.js`), achado pelo código (`idFromName`). As regras ficam em `room.js`, sem
  nada do Cloudflare, para testar com `node --test`.
- Código da sala: 6 caracteres de `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (sem 0, O, 1, I e L).
  Lugares: `g` (o Guardião, quem criou a sala) e `j1`, `j2`… na ordem de entrada, até 6 jogadores
  ao mesmo tempo. O mesmo aparelho volta sempre para o mesmo lugar. O número de um lugar nunca se
  repete numa mesa (`nextSeat`: o maior já usado mais 1): quem chega depois de um lugar tirado pelo
  Guardião não herda as rolagens privadas dele.
- Aparelho: o app sorteia uma chave (22 a 64 caracteres, base64url) e a guarda só nele; o
  servidor guarda só o SHA-256 dela, e a chave nunca volta em mensagem nenhuma.
- Conversa: `POST /rooms` cria a sala (`{ protocol, device, name, rules }` → `{ code }`);
  `/rooms/<código>` é o WebSocket. Primeira mensagem do app: `hello` (`{ protocol, device, name, app,
  join? }`; `join: true` só quando a pessoa entrou de propósito, pela folha com o código); resposta:
  `room` (o lugar, as regras, os membros e as últimas 100 rolagens, já filtrados). Depois chegam
  `members`, `roll`, `counters`, `outdated`, `removed`, `error` e `ended`; o app manda `roll`, o
  jogador manda `counters` (os dele) e o Guardião manda `remove` (`{ seat }`) e `end`. `PROTOCOL` (hoje
  1) muda quando app e servidor deixam de se entender (o `hello` é recusado com `version`). "ping"
  recebe "pong" sem acordar a sala.
- Versão do app (passo 5): o `hello` leva `app` (o `VERSION` de `src/version.js`, como '1.2';
  sem ele, ou fora do formato, conta como '0.0'), guardado junto com o lugar na conexão
  (`serializeAttachment({ seat, app })`). A cada chegada, quem está conectado com uma versão mais
  velha que a mais nova da mesa recebe `{ type: 'outdated', newest }` (`compareVersions` compara
  número, então 1.10 vem depois de 1.9). Só a versão publicada conta: os envios de teste da mesma
  versão não se avisam.
- Rolagem: `{ id, vis, set, name, total, text, label?, detail?, note?, pieces? }`. `set` é
  `'d100'` ou a fórmula sem espaços (`'2d6+6'`; guardada com `-` comum no lugar de `−`). O
  servidor confere o formato, recusa total fora do mínimo e do máximo da fórmula (`impossible`) e
  secreta de jogador (`guardian-only`); a privada do Guardião vira secreta. O crítico não viaja:
  cada app calcula com o seu tema. A mesma `id` mandada de novo conta uma vez só.
- Quem vê o quê (`seenBy`): aberta, todos; privada, quem rolou e o Guardião; secreta, só o
  Guardião. Para os outros vai só `{ id, seq, seat, at, vis }`, uma lista fechada de campos.
- Contadores (os valores do investigador): `{ type: 'counters', counters: { hp: { max, cur }, … } }`,
  só de jogador (o Guardião recebe `players-only`) e sempre do lugar da conexão: a mensagem não diz
  de quem são. O servidor confere só o formato (`readCounters`: até 8, máximo de 1 a 999, atual de 0
  ao máximo); quais são é o tema do app que diz. Ficam em `seats.counters` (JSON; null sem nenhum).
  A regra da mesa vem no `POST /rooms` e fica em `room.rules` (`cleanRules`; `counters`: `guardian`,
  o padrão, ou `all`). `seesCounters`: o próprio, o Guardião e, com `all`, todos. Quem vê recebe `{
  type: 'counters', seat, counters }` ao vivo (menos a conexão que mandou), e `members` e `room` são
  montados para cada lugar: para quem não vê, o campo `counters` nem existe. Os mesmos valores de
  novo não avisam ninguém, e mudar um contador conta como uso (`touch`).
- A sala se apaga (`deleteAll()`) 6 horas depois do último `hello` ou `roll` (o alarme;
  `IDLE_SECONDS`) ou no `end` do Guardião. Um código que não existe não grava nada: as tabelas
  só nascem no `create`.
- Pelo navegador, só a origem do app passa (`ORIGINS`; na mesa de teste, também localhost). Sem
  registros no Cloudflare (`observability` desligada) e sem métricas do wrangler
  (`send_metrics = false`).
- O wrangler roda por `npx wrangler@4.151.3` (versão fixa): fica no cache do npm, fora do
  OneDrive, e o projeto não tem `node_modules`.
- **Quanto o plano gratuito aguenta** (conta feita em 16/12/2026, quando Weberson perguntou até onde daria para
  divulgar o link; os números são da documentação do Cloudflare nessa data). Os limites são da conta inteira (a
  mesa de teste divide com a oficial) e renovam às 00:00 UTC (21h de Brasília); passou de um, a mesa recusa até
  lá, sem cobrança (a conta não tem cartão), e o resto do app continua. Por dia: 100 mil pedidos ao Worker (cada
  conexão, `POST /rooms`, `show` e `image`); nas salas, 100 mil pedidos (as mensagens recebidas contam 1 a cada 20;
  o "ping" de cada aparelho, a cada 25 s, foi contado), 13 mil GB-s (só enquanto a sala trabalha: ela hiberna, e o
  "pong" automático não a acorda), 5 milhões de linhas lidas e **100 mil linhas gravadas**, o limite mais justo; e
  5 GB guardados no total. Cada `touch` grava 2 (a sala e o despertador); uma rolagem, 4 (com o índice do `id`); um
  contador, 3; um `hello`, 2; uma pista mostrada, 4; e o fim da mesa conta cada linha apagada. Uma sessão cheia (4
  h, o Guardião e 6 jogadores, 200 rolagens, 50 mudanças de valor, 20 pistas mostradas a todos, 100 pontos e umas
  15 voltas à mesa por aparelho) grava umas 1.750 linhas: uns 50 por dia; com 4 pessoas, 3 h e 100 rolagens, perto
  de 100. Os outros limites aguentam de 3 a 10 vezes mais (uns 480 pedidos às salas por sessão, 21 mil leituras,
  20 GB-s e 20 MB guardados até a mesa acabar). O app vem do GitHub Pages (limite "suave" de 100 GB por mês), não
  do Cloudflare: medido no endereço oficial, uma cópia inteira são 326 KB comprimidos; uma pessoa nova baixa duas
  (a página e a cópia guardada), mais 0,95 MB dos ícones grandes se instalar, e cada atualização, uma. O Three.js e
  o cannon-es vêm do jsDelivr.

**Mesa compartilhada: o app** (`src/core/room-link.js`, `src/core/counters.js`, `src/room-panel.js`,
`src/room-log.js`, `src/room-label.js` e `src/room-counters.js`)
- `room-link.js` (mecânica, sem tela): `createRoom` (POST com corpo em texto simples, para o
  navegador não fazer a consulta prévia de CORS) e `connect`, que manda o `hello`, guarda um
  "ping" a cada 25 s (sem "pong" em 8 s, abre outra conexão), tenta de novo depois de 0,5, 1, 2,
  4, 8 e 15 s, e reconecta na hora quando o app volta para a tela ou a internet volta. Recusa na
  entrada (`room-not-found`, `room-full`, `version`, `name`, `invalid`) e `ended` encerram a
  ligação (`final: true`). Medido: uma queda é percebida na hora e a conexão volta em ~1 s.
- `room-panel.js` (a tela): o servidor vem do `PLACE` (`oficial` → mesa oficial; `teste` e
  `local` → mesa de teste). Guardado no aparelho em `arkham-mesa` (no teste, `arkham-mesa-teste`):
  `{ device, name, room: { code, guardian }, labels, pending, characters }`. Ao abrir o app, volta
  sozinho para `room`.
  Fora do oficial, `?aba` no endereço faz da aba um aparelho à parte (tudo da mesa em
  `sessionStorage`), e o título da aba mostra quem é quem.
- Convite: `<endereço do app>#mesa=K7QX3M` (no fim do endereço, depois do `#`: não chega ao
  GitHub nem muda a cópia guardada). Abre o painel com o código preenchido, também com o app já
  aberto (`hashchange`). Sai do endereço quando a folha termina (entrou ou fechou), e não ao ser
  lido: se uma versão nova do app chega logo depois de abrir o link, a página recarrega antes do
  primeiro toque, e a folha precisa abrir de novo com o código (passo 6). Dentro de uma mesa, ou
  com um código que não vale, sai na hora. No celular (toque e `navigator.share`) abre o
  compartilhar; no PC, copia o texto com o link.
- O Guardião entra com o nome `texts.guardian`; os nomes do papel e do personagem vêm do tema
  (`texts.guardian` = "Guardião", `texts.character` = "investigador"), porque são termos de Call
  of Cthulhu. "Sair da mesa" guarda o lugar; o "Encerrar a mesa" do Guardião (previsto para o
  passo 5, trazido antes porque o Guardião precisa de uma saída) pede confirmação e apaga a mesa.
- Cabeçalho: desde o envio `teste 20`, só os botões, à direita, numa linha (cabem em 320 px, com o
  "Mesa · 7"); o nome do app fica no canto de baixo, com a versão, e num `h1` escondido (`.sr-only`)
  para os leitores de tela. Antes, o título ficava à esquerda, numa linha só, e em tela estreita os
  botões desciam para uma segunda linha (78 px de cabeçalho em 360 px).
- Duas folhas e um painel: a folha de entrar/criar (no alto, por causa do teclado) fica aberta
  até a mesa responder ("Entrando na mesa…"; um erro aparece nela; fechar desiste de entrar). Dentro
  da mesa, o painel (código, convite, quem está, rolagens, sair) é uma gaveta no celular; com a
  tela a partir de 960 px de largura, fica à direita, sempre à vista (`body.docked`, `--side` =
  `clamp(280px, 26vw, 360px)`), e a mesa de dados, o cabeçalho, a bandeja e o resultado ocupam o
  resto (`stage.fit` usa a largura do `canvas`). No PC, o "Mesa" e o "Fechar" escondem e mostram o
  painel. Quem está na mesa virou uma fileira de etiquetas, para caber junto com as rolagens;
  cada etiqueta ocupa no máximo meia linha (passo 6: com a mesa cheia e nomes compridos, a lista
  ia a 7 linhas; com o limite, 4, e o painel do Guardião num notebook de 1366×640 passou de 2
  para 4 rolagens à vista). O nome inteiro aparece no histórico.
- Rolagens (passo 3): no toque que lança, `roomPanel.take()` pega o rótulo e quem vê
  (`{ label, vis, veil }`; null fora de uma mesa) e volta os dois ao padrão; quando os dados param,
  `showResult` → `roomPanel.share(table, roll)` manda `{ id, vis, label, set, total, text, detail,
  note, pieces }`: `note` é só a opção do d100 ("1 dado de bônus"), `pieces` as dezenas com as
  descartadas. O nome de quem rolou vem de
  `members`; o "2d6 + 6" é escrito a partir do `set` (o `name` do servidor corta em 40 letras);
  crítico e desastre são calculados em cada aparelho com `theme.critical`. A própria rolagem só
  entra no histórico quando a mesa devolve (o histórico é o que a mesa recebeu).
- Fila (passo 5): toda rolagem entra em `saved.pending` (`[{ at, msg }]`, até 20, guardada no
  aparelho) e sai quando a mesa a devolve. Enquanto espera, aparece no histórico em cima de todas,
  apagada, com "enviando…". A cada `room` (entrar, voltar de uma queda, abrir o app), as que a
  mesa já tem (pelo id, no histórico que ela manda) saem da fila e as outras vão de novo; a mesa
  conta uma rolagem repetida uma vez só. Sem conexão na hora de rolar: "Sem conexão: a rolagem vai
  para a mesa quando a conexão voltar". Se a conexão parecia aberta mas a mesa não devolve em 4 s,
  o app confere na hora (`link.check()`: um "ping"; sem "pong" em 8 s, abre outra conexão), em
  vez de esperar o próximo "ping" (até 33 s). Recusada pela mesa: sai da fila. Sair da mesa
  esvazia a fila. Testado: sem conexão, com o app fechado e aberto, com a confirmação perdida
  (não repete) e com a conexão morta sem avisar (volta em ~15 s).
- Aviso que fica perto da bandeja (`log.banner`, embaixo dos avisos que passam): "Sem conexão com
  a mesa · reconectando…" (com "· N rolagens esperando") quando a conexão some por mais de 3 s
  (as quedas rápidas passam sem aviso); "Versão nova do app · toque para atualizar" com o
  `outdated`; e, se a mesa recusar o `hello` com `version` ao voltar, "App desatualizado · toque
  para atualizar e voltar à mesa" (status `old`: a mesa e a fila continuam guardadas). Os dois de
  versão são botões: um toque recarrega a página, a versão nova chega pelo `sw.js` e o app volta
  sozinho para a mesa. Entrando pela folha, a recusa `version` continua sendo um erro na folha.
- Histórico (`room-log.js`): a mais nova em cima, até 100 (como o servidor); ao entrar ou voltar,
  o servidor manda tudo de novo. A rolagem de outra pessoa que acabou de chegar acende uma vez,
  quando aparece. Quem rolou e o rótulo ficam na mesma linha quando cabem; com um nome comprido,
  o rótulo desce inteiro para a linha de baixo ("· Ocultismo"; antes, sumia nas reticências).
- Quem vê (passo 4, em `room-panel.js`): um botão na linha perto da bandeja, que troca com um
  toque. Jogador: "Aberta" (padrão) ou "Privada"; Guardião: "Secreta" (padrão) ou "Aberta" (o
  Guardião não tem privada: para ele, a mesa já trata privada como secreta). Depois de cada
  lançamento volta ao padrão, como o bônus e o rótulo (decisão: um segredo nunca é revelado por
  esquecimento; se Weberson preferir que fique, é só não voltar). Privada e secreta ficam em
  vermelho (`--c-penalty`) e tracejadas: o botão, a marca no resultado ("Furtividade · privada"),
  a marca no histórico de quem vê e o aviso. O sinal de suspense (rolagem sem `total`, a lista
  fechada de campos do servidor) aparece como "?" e "Guardião rolou em segredo" / "Ana rolou só
  para o Guardião", no histórico e no aviso (o "?" pulsa). Testado com três abas, guardando tudo o
  que chegava ao aparelho de um jogador: nenhum número nem rótulo de rolagem que ele não podia ver,
  nem ao vivo nem no histórico mandado ao voltar.
- Aviso perto da bandeja: só das rolagens dos outros, ao vivo (não das que chegam ao voltar de uma
  queda); some em 5 s; até 3 empilhados. No celular, o botão "Rolagens" conta as que chegaram
  desde a última vez que o histórico esteve à vista (as que já estavam na mesa ao entrar contam
  como vistas).
- Rótulo (`room-label.js`): a linha "quem vê · Rótulo · Rolagens" aparece acima da bandeja só
  dentro de uma mesa (a área dos dados encolhe uns 44 px; `relayout` é chamado ao entrar e sair).
  O rótulo vai com a próxima jogada (pego no toque que lança, como o bônus) e se apaga; aparece
  também no resultado, acima do número. Escolhido, ele aparece no próprio botão, aceso; se faltar
  espaço na linha, é ele que encolhe (com reticências). Até 30 letras; os 8 últimos usados ficam
  em `saved.labels` (sem repetir, sem diferenciar maiúsculas). Sair da mesa apaga o rótulo e a
  escolha de quem vê.
- Valores do personagem (`room-counters.js`; as contas em `core/counters.js`; a lista vem de
  `theme.counters`): um botão na linha perto da bandeja mostra os dois primeiros ("PV 9 · SAN 55";
  sem valores, "PV · SAN", aceso e pulsando) e abre a folha: − atual + e o máximo de cada um,
  embaixo, perto do polegar (ela sobe só enquanto um campo está em foco, por causa do teclado). O
  máximo vale ao sair do campo, e não a cada letra; o primeiro começa cheio, quem está cheio continua
  cheio e os outros só não passam do máximo novo; vazio ou 0 apaga o contador. − e + repetem
  segurando (`holdRepeat`, agora em `lib/util.js`), com `aria-disabled` em vez de `disabled`: um botão
  desligado no meio do toque não avisaria que o dedo saiu, e a repetição não pararia. Em tela até 400
  px, os quatro botões ficam mais justos (em 360 px cabem sem cortar; em 320 px, quem encolhe é o
  rótulo). O Guardião não tem o botão.
- Guardados em `saved.characters` (`{ chave do nome: { name, counters, sheet? } }`, sem diferenciar
  maiúsculas; `sheet` é a ficha, veja "Ficha do investigador"): sobrevivem a sair da mesa e ao fim
  dela, e outro nome começa vazio. `use(name)` muda o objeto guardado no lugar, sem trocá-lo, porque
  a ficha usa o mesmo objeto. O aparelho é quem
  sabe os valores: a mesa os recebe a cada `room` (mudados sem conexão, ou de outro personagem) e, a
  cada mudança, no máximo a cada 300 ms (`shareCounters`). Quem entra pela folha com um personagem
  sem valores vai direto para a folha dos valores, em vez da gaveta da mesa.
- Ao criar a mesa (`askRules`): "Os jogadores veem os valores uns dos outros (PV, SAN, Sorte e PM)?",
  com "Não: só o Guardião vê" e "Sim: todos veem", sem padrão; a resposta já cria a mesa. A folha dos
  valores diz quem vê.
- Na lista de quem está na mesa: para quem vê os valores (o Guardião, ou todos com `all`), uma tabela
  (`renderValues`) com atual/máximo de cada um, e o título diz quem vê; para os outros, a fileira de
  etiquetas. O próprio jogador vê os valores do aparelho, que são os mais novos. Medido com a mesa
  cheia: 25 px por linha, tabela de 190 px; no notebook de 1366×640 sobram 201 px para as rolagens
  (de 3 a 4 à vista); o nome fica com 127 px no painel de 355 px e 83 px no de 280 px.

**Mesa compartilhada: alertas e tirar um lugar** (fase 3, versão enxuta, pedida em 14/11/2026;
`src/room-alerts.js`, `src/core/counter-watch.js`, `alerts` em `src/themes/arkham/rules.js`; o pedido
e o porquê no fim do plano)
- Alertas só no aparelho do Guardião, com os valores que a mesa já entrega a ele (`room`, `members`,
  `counters`): nada novo no servidor, nada para os jogadores. `room-panel.js` passa os valores dos
  jogadores a `alerts.see(seat, counters)` só quando `room.you === 'g'`.
- Toques seguidos (`counter-watch.js`, `QUIET` = 4 s): cada valor de cada lugar abre uma mudança no
  primeiro toque (`state.from`) e ela termina quando o valor fica 4 s sem mudar; vai do valor de
  antes do primeiro toque ao de depois do último. `state.top` guarda o maior valor da sessão (recomeça
  no primeiro valor visto e num máximo novo). Tudo em `saved.alerts` (`{ code, watch, memory,
  entries }`, ligado ao código da mesa): o app aberto de novo no meio de uma mudança a continua, e o
  que mudou com o Guardião fora conta como uma mudança. Sai ao encerrar a mesa (`alerts.clear()`).
- As regras (`alerts(change, memory)`, no tema): só perdas com o mesmo máximo (mexer no máximo é
  acerto da ficha). SAN: 0 → permanente (só esse lembrete); perdeu `top − atual` ≥ um quinto do `top`
  → indefinida (uma vez por jogador na mesa, `memory.indefinite`); perda ≥ 5 → teste de INT. PV: perda
  ≥ metade do máximo → lesão grave (`memory.wounded`; o termo do livro, desde a fase 4: até a 1.6, o
  app dizia "ferimento grave"); 0 → morrendo se esta perda foi lesão grave ou se já houve uma na mesa,
  senão inconsciente, mais o lembrete da morte por um golpe do PV
  máximo (o PV não desce abaixo de zero). Metades e quintos arredondam para baixo (com mínimo 1).
  Textos próprios, curtos; quem decide é o Guardião. Testes em `tests/alertas.test.js` (relógio de
  mentira).
- Regras conferidas em 14/11/2026 nas páginas de regras da Chaosium (cocwiki.chaosium.com: Sanity;
  Hit Points, Wounds and Healing) e em fontes secundárias (indefinida e permanente não estão nas
  páginas grátis). Avisado a Weberson como incerto: a base da indefinida ("SAN atual" num mesmo dia de
  jogo: o começo do dia?) e o arredondamento da metade com PV máximo ímpar.
- Tela (ajustada no envio `teste 16`, a pedido de Weberson): avisos logo abaixo do cabeçalho
  (`#alerts`, dentro do `.hud-top`, por cima da faixa das velas), o mais novo em cima; à vista até 3
  no PC e 1 até 600 px de largura (os outros esperam, com "mais N alertas esperando"). Cada aviso some
  sozinho 10 s depois de aparecer (`TOAST_MS`; com o mouse em cima, espera; ao sair, o resto do tempo,
  no mínimo 3 s), apagando devagar (`is-leaving`), ou no "Entendi". Os avisos não ficam guardados: o
  app aberto de novo não os mostra. Os elementos dos avisos à vista são reaproveitados (`cards`), para
  não piscarem quando outro aviso chega ou sai. No histórico, `log.notes(entries, onDelete)` põe os
  alertas entre as rolagens (logo acima da última que tinha chegado, `after`), com "!", "só você vê",
  o lembrete inteiro e o "Apagar": é o único jeito de um sair (fora o fim da mesa); até 200 guardados
  em `saved.alerts.entries`, só como limite de segurança. O jogador com algum alerta no histórico fica
  em vermelho com "!" na lista (`is-alert`); valores em zero ficam em vermelho na tabela.
- Tirar um lugar: o botão "Tirar alguém", ao lado de "Na mesa", só para o Guardião, mostra o × de
  cada jogador (sempre à vista, ele apertava demais os nomes no painel); o × pede `confirm` e manda
  `{ type: 'remove', seat }`. O servidor confere que é o Guardião (`guardian-only`) e que é um lugar
  de jogador ativo (`invalid`), muda o papel para `removed` (fica o nome, para o histórico; os valores
  saem) e manda `{ type: 'removed' }` às conexões daquele lugar, que são desligadas. Qualquer mensagem
  de um lugar que não está mais ativo é recusada com `removed`. No `hello`, o aparelho de um lugar
  tirado só entra com `join: true` (e com vaga: senão continua marcado e não volta sozinho quando abrir
  uma); aí o lugar antigo perde o aparelho (`removed:jN`) e ele senta num lugar novo. O app trata
  `removed` (mensagem ou erro) como final: esquece a mesa e avisa "O Guardião tirou você desta mesa".
  Na lista, os lugares `removed` não aparecem, mas continuam em `members` para o histórico dizer quem
  rolou.

**Ficha do investigador** (fase 4, `teste 19` e `teste 25`; `src/character-sheet.js`, a tela;
`src/themes/arkham/sheet.js`, os dados e as contas; `src/themes/arkham/sheet-file.js`, o arquivo; o
debate e o que ficou combinado no plano, "Fase 4")
- Um formulário só, com a época no alto (`ERAS`: `1920` e `moderna`). As contas são as mesmas; a época
  muda as perícias impressas: `printed: ['1920']` (Cavalgar: na moderna, aparece se já tiver algo
  escrito, de quando a ficha era de 1920; senão, está em "Adicionar perícia") e `only: 'moderna'`
  (Eletrônica e Usar Computadores, que não existem na de 1920; o valor fica guardado e volta se a
  ficha voltar para a moderna). Os nomes vêm das fichas da edição brasileira; os valores iniciais, da "Lista de
  Perícias" do livro (num print de Weberson), que vale mais que as fichas (as fichas têm erros de
  impressão). Nada do texto nem da imagem do livro: só números e termos.
- A ficha guardada: `{ v: 1, era, info, chars, skills: { id: { value?, check?, spec? } }, extra: [{ id,
  name, base, value?, check?, spec?, custom?, split? }], occupation: { formula, points? }, weapons: [{ id,
  name?, skill?, damage?, range?, attacks?, ammo?, malfunction? }], story: { id: texto }, gear: '', money: {
  spending?, cash?, assets?, details? } }` (uma ficha de antes do `teste 25` ganha as partes novas vazias).
  Perícia em branco = o valor inicial (não fica guardado; um valor igual ao inicial lido de um arquivo também
  não). `cleanSheet` confere tudo o que vem do aparelho ou de um arquivo (limites: valores até 999,
  pontos até 9.999, até 40 perícias a mais; ids `x1`, `x2`…). As perícias a mais (`EXTRAS`) são as
  especializações com valor próprio (Lutar, Armas de Fogo), Arte e Ofício, Ciência, Língua, Pilotar,
  Sobrevivência, Conhecimento, as incomuns, Cavalgar (na moderna) e uma de nome livre.
- As armas (`WEAPON`, `UNARMED`, `weaponSkills`, `weaponValue`): os campos da ficha do livro e a perícia,
  guardada **pelo nome** (como no arquivo); o valor, a metade e o quinto são sempre os dela. A lista traz
  primeiro as perícias de combate da ficha e as escritas à mão, e depois as de combate do livro que não
  estão nela, com o valor inicial. Trocar o nome de uma perícia escrita à mão troca também nas armas; uma
  perícia tirada deixa a arma com "—" e "(fora da ficha)". O Desarmado é fixo e não fica guardado. No
  dano, `DX` (ou `BD`) é o Dano Extra: `damageWith` mostra a conta pronta, e não mexe em "DX/2".
- O dinheiro (`WEALTH`, `wealth`): o nível de gastos, o dinheiro e o patrimônio do começo saem do Nível de
  Crédito e da época, e aparecem apagados enquanto o campo está em branco (como o valor inicial das
  perícias). A tabela foi conferida fora do livro, e avisada como incerta: as duas épocas na ajuda do
  Alchemy RPG; a de 1920, também na do Roll20.
- Os antecedentes (`STORY`) são os dez campos da ficha do livro, na ordem dela, com dicas em palavras nossas.
  Os textos de várias linhas passam por `cleanLong`.
- PV, SAN, Sorte e PM não ficam na ficha: `sheetCounters(sheet)` dá `{ max, start }` de cada um (PV =
  (CON + TAM) / 10; SAN máxima 99 − Mythos, começo = POD; Sorte 99, sem começo: o valor rolado é
  escrito como valor atual; PM = POD / 5), e o valor atual é o contador da mesa. `followSheet(atual,
  antes, depois)`: um contador que não existia nasce no começo (a Sorte, não); quem estava cheio, ou
  ainda no começo de antes, acompanha o começo novo; os outros só não passam do máximo novo. Os
  contadores acompanham só ao terminar um campo (`change`) e ao fechar a ficha, nunca a cada letra:
  escrevendo CON 55, a CON 5 do meio do caminho baixaria o PV.
- Com a ficha, a folha dos valores (`room-counters.js`) mostra os máximos que vêm dela tracejados e
  só para ler (`fixed`, `is-fixed`, fora do Tab e do `commit`), com outro texto embaixo. A ficha e os
  contadores usam o mesmo objeto de `saved.characters`; a ficha avisa uma mudança
  (`onCounters(chave)` → `counters.refresh()`, que manda para a mesa se for o personagem em uso).
  `charSheet.update()` refaz a ficha aberta quando a mesa muda (entrar, sair, acabar).
- Os nomes: a ficha é ligada ao nome do investigador (a mesma chave dos valores). Fora da mesa, dá
  para renomear uma ficha guardada; o personagem da mesa aparece como "· na mesa" e o nome dele não
  muda; renomear para o nome de outra ficha, ou do personagem da mesa, é recusado; uma ficha nova que
  ganha o nome de um personagem só com valores se junta a ele (os valores da mesa ficam). Apagar tira
  só a ficha do personagem da mesa (ou do último nome usado) e o registro inteiro dos outros.
- As contas que não estão na ficha editável nem foram conferidas no livro (as tabelas dele não foram
  vistas), avisadas a Weberson como incertas: Dano Extra e Corpo pela soma FOR + TAM (até 64: −2 e
  −2; até 84: −1 e −1; até 124: "Nenhum" e 0; até 164: +1d4 e 1; até 204: +1d6 e 2; depois, mais 1d6
  e 1 de Corpo a cada 80); Movimento 7 (FOR e DES menores que o TAM), 9 (as duas maiores) ou 8, menos
  1 por década a partir dos 40 anos (até −5); pontos de ocupação EDU × 4 ou EDU × 2 + (APA, DES, FOR
  ou POD) × 2, ou "Outro valor". Batem com a ficha editável: PV, SAN inicial e máxima. Os pontos
  distribuídos são a soma do que passa do inicial, sem o Mythos de Cthulhu (o Nível de Crédito conta).
- O arquivo (`toMarkdown`, `fromMarkdown`, `fileName(nome, tipo)`): Markdown com tabelas (Identificação,
  Características com metade e quinto, "Valores derivados" com "Máximo" e "Atual", Outros, Perícias
  com metade, quinto, inicial e melhoria, Pontos de perícia, Armas, Dinheiro e recursos), os antecedentes
  em títulos ("### …") e o equipamento em itens. A leitura acha cada tabela pelo cabeçalho e cada texto
  pelo título, sem acento e sem maiúsculas, aceita "55%" e "x"/"sim" na melhoria, e o arquivo pode ter
  sido mudado num editor; o Desarmado e o dinheiro igual ao do começo não contam como escritos. O que não
  reconhece, ignora, e um arquivo sem nada de ficha é recusado
  ("Esse arquivo não parece uma ficha do app."). Até 300 KB.
- Salvar (`deliver`, em `character-sheet.js`; o arquivo e o PDF): no iPhone e no iPad
  (`APPLE_TOUCH`), o compartilhar do sistema, que é como se salva um arquivo lá; nos outros, um
  download. Até o `teste 22`, o arquivo tentava o compartilhar em qualquer celular, mas no Android o
  Chrome só deixa um site compartilhar certos tipos, e `.md` não é um deles (conferido no código do
  Chromium): lá ele já caía no download. O compartilhar só abre logo depois de um toque; se o PDF
  demorou (a primeira vez baixa as letras), vem um `NotAllowedError` e o app pede outro toque
  (`waited`); recusado de novo, download.
- O PDF (`toPdf`, em `sheet-pdf.js`; o gerador é `src/lib/pdf.js`, feito aqui, sem biblioteca: texto,
  linhas, caixas, JPEG e letras TrueType dentro do arquivo): uma folha A4, frente e verso, uns 230 KB, com o
  texto de verdade (dá para procurar e copiar). Por que não o imprimir do navegador: ele tira os fundos, põe
  cabeçalho e rodapé e, no app instalado no iPhone, não é garantido.
  - As letras são as da tela, em `.woff` do pacote `@fontsource` (jsDelivr, versão fixa; 150 KB), porque
    o `.woff2` das fontes do Google não se abre sem biblioteca. Baixadas no primeiro PDF e guardadas pelo
    `sw.js` como as outras fontes (passam de uma versão para a outra). Sem internet no primeiro PDF, a
    folha sai com a Courier, que todo leitor tem.
  - O papel é um JPEG da folha inteira (`page()`, em `paper.js`), um pouco mais claro que o da tela, numa
    camada que não é impressa (`screenLayer`: "optional content" com `PrintState /OFF`). O pdf.js, do
    Firefox, respeita (conferido); outros leitores podem imprimir o papel junto. As tintas foram
    conferidas contra os pontos mais escuros do texto em 10 papéis: no mínimo 4,6:1.
  - A frente (`front`): com mais perícias ou mais armas, as linhas das perícias ficam mais baixas (até as 40
    a mais, com letra de 7 pontos); se ficariam baixas demais, as armas passam para o alto do verso. O
    quadro das armas tem no mínimo 4 linhas (as em branco são para escrever à mão). Os valores escritos
    saem em tinta escura e os iniciais, mais claros.
  - O verso (`overleaf`): os textos sobre linhas. Com textos compridos, as linhas ficam mais juntas, para
    tudo caber numa página; se nem assim couber, a ficha continua em outras, com as linhas folgadas. O fim
    da última página é de linhas em branco. O papel do verso é o mesmo, espelhado.
  - `theme.js` importa tudo de uma vez, e não só na hora do PDF: com uma versão nova do app já guardada,
    um `import()` tardio misturaria arquivos de duas versões.
- A tela: ocupa a altura que se vê (`fit()`, com o `visualViewport`: com o teclado do celular aberto, ela
  encolhe acima dele, e o campo em uso continua à vista; num texto mais alto que a tela, a linha do cursor,
  achada com uma cópia do texto até ele). Essa altura conta as margens (`box-sizing: border-box`, desde o
  `teste 26`): antes elas sobravam para fora da tela e, no iPhone com o app instalado, o fim da ficha saía
  cortado. Com o teclado aberto, a margem de baixo, que é a do traço do iPhone, encolhe para 8 px. O alto,
  com "Frente", "Verso", "Fechar" e os avisos, fica sempre à vista, e cada lado volta para onde tinha
  parado; os textos crescem com o que se escreve só com CSS (uma
  cópia escondida, `data-text`, em `.cs-grow`); campos com letra de 16 px (o iPhone não aproxima); o Enter
  passa para o próximo campo (nos textos, quebra a linha); no
  celular (até 480 px) as características ficam só com a sigla; perícias em duas colunas a partir de
  720 px. O cabeçalho do app ganhou o botão "Ficha" (antes do "Mesa"); desde o envio `teste 20`, sem
  o nome no alto, os quatro cabem numa linha.
- O papel (envio `teste 22`): `.char-card`, no `theme.css`, troca as cores só dentro da ficha (as
  variáveis `--c-…` e `color-scheme: light`, para as listas e os campos do navegador saírem claros); o
  `app.css` continua neutro, e um tema sem papel fica com a cor lisa. `paper.js` pinta num `<canvas>`
  três imagens, que `character-sheet.js` põe em `--paper-grain`, `--paper-stains` e `--paper-ring`: as
  fibras e os pontinhos (repetidos a cada 320 px), as manchas (a cada 890 px) e a marca de xícara (duas
  por ficha). Pintado uma vez, depois de a ficha já estar na tela: uns 60 ms neste PC (as manchas
  grandes em cada quadrado de 512 px e o grão ponto por ponto no papel inteiro levavam 150). Nada para
  baixar, e cada vez que o app abre o papel é outro. O papel fica no conteúdo (`.char-body`) e não no
  `.char-card`, que é quem rola: assim ele anda junto com o texto.
  - As tintas foram conferidas contra o ponto mais escuro do papel, em 8 papéis sorteados: texto 10:1,
    notas 5,9:1, vermelho e verde 5:1 (mínimo 4,5:1). Se escurecer o papel, confira de novo.
- Testes: `tests/ficha.test.js` (as contas nos limites, as épocas, os pontos, as armas, o dinheiro, os
  contadores acompanhando a ficha, `cleanSheet` e o arquivo indo e voltando, também com CRLF e mudado à
  mão) e `tests/pdf.test.js` (lê o PDF como um leitor faria: os objetos no lugar certo, as letras, o texto
  dentro das margens, também com tudo comprido, 40 perícias a mais e 12 armas, sem perder nenhuma palavra).

**Testes pela ficha** (fase 5, `teste 28`; `tests` em `src/themes/arkham/rules.js`, `testOf` em `sheet.js`,
`roller`/`prepare`/`tell`/`mark` em `src/character-sheet.js`, `showTest` em `src/main.js`; o combinado e as
regras do livro no plano, "Fase 5")
- O caminho: um toque num nome (`data-roll`, com os ids de `testOf`: `skill:spot`, `extra:x1`, `char:str`,
  `cur:san`, `cur:luck`) → `prepare` guarda `ready = { key, id }` (de qual ficha e o quê) e fecha a ficha →
  `onTest` → `showTest` põe o d100 na mesa e mostra a faixa (`#ready`). O valor é sempre lido na hora
  (`look`): mudou na ficha ou na mesa, a faixa acompanha. O lance em andamento fica com o teste e o valor de
  quando saiu (`testing`).
- O teste continua pronto depois de rolar (para forçar, ou atacar de novo) até o × da faixa, outro dado ou o
  d100 da bandeja (que é o d100 puro). Bônus, rótulo e quem vê voltam ao padrão, como sempre. Ao abrir o app
  de novo, não volta.
- Os níveis, com os nomes do livro (páginas 82 a 91): crítico (01), extremo (até 1/5), **sólido** (até a
  metade), regular, **Fracasso** e Desastre. "Difícil" é a dificuldade, e "sólido", o sucesso que passa nela.
  O desastre olha o número de que o teste precisava: 100 sempre; de 96 a 99 se ele é menor que 50. O app não
  pergunta a dificuldade: usa o valor inteiro e, de 96 a 99 com valor 50 ou mais, lembra (`hint`) "desastre, se
  o teste era Difícil ou Extremo" (o exemplo do livro: 55% num Difícil pede 27). SAN e Sorte (`plain`): só
  "Sucesso" ou "Fracasso", além do crítico e do desastre, pelo valor atual.
- A evolução (página 94): num sucesso, o app marca a caixinha (`earns`), com o aviso "✓ marcada para
  evoluir" só se ela ainda não estava marcada; com dado de bônus, não; Mythos e Nível de Crédito não têm. A
  caixinha aparece também na faixa, porque o app não sabe se o teste era Difícil e saiu só regular, ou
  resistido e perdido: um toque desmarca.
- Na mesa: **o servidor não mudou.** O nome do teste vai no `label` (até 40 letras: o que foi escrito à mão
  fica inteiro, e quem encolhe é o nome do teste), e o nível, no começo do `note` ("Sucesso sólido · 1 dado
  de bônus"); `tests.read` o reconhece no histórico e no aviso. O crítico do 01 e o desastre do 100 não vão
  escritos (cada aparelho calcula, como antes). A 1.7 mostra o nível como texto, sem cor (conferido). O valor
  da perícia nunca vai.
- De quem é (`whose`): o nome da ficha vai na frente só quando há dúvida (não é a do investigador da mesa; ou,
  fora dela e para o Guardião, há mais de uma ficha no aparelho). Numa rolagem **aberta** do Guardião, nunca:
  os jogadores podem ainda não conhecer aquele personagem (`labelOf`, em `room-panel.js`).
- Na ficha, o nome é um botão com um dadinho (`.cs-roll`, um desenho em `mask`), fora do Tab, para quem
  preenche no computador continuar indo de campo em campo. Numa perícia de nome livre o nome é um campo, e só
  o dadinho rola. Sem valor, a ficha avisa e não fecha. Com os 60 e poucos dadinhos, a rolagem da ficha
  continuou leve (`tools/medir-rolagem.mjs`: de 0 a 2 quadros perdidos em mais de 200).
- A faixa: no celular, o nome em cima e o resto embaixo (52 px; 71 com "Rifles/Espingardas" em 360 px); a
  partir de 620 px, uma linha. A área dos dados encolhe com ela (`relayout`, que conta sempre o lugar do aviso
  "Toque na mesa para lançar", mesmo com ele escondido). Com o celular deitado (até 460 px de altura), o
  número é menor e a faixa clareia enquanto o resultado está por cima.
- Do capítulo 5, conferido e ainda sem uso no app: a dificuldade contra um ser vivo pela perícia dele (abaixo de
  50, Regular; 50 ou mais, Difícil; 90 ou mais, Extremo); nos testes resistidos vence o melhor nível, e no
  empate, a perícia maior; a evolução no fim da aventura (1D100 acima do valor, ou acima de 95, dá +1D10;
  chegando a 90%, +2D6 de SAN); gastar Sorte, ponto por ponto, num teste de perícia ou de característica que
  falhou (opcional, e sem a marca da evolução). A idade tira 1 do Movimento por década a partir dos 40, também
  depois dos 80; o app para em −5 (ninguém joga com 90 anos; a tabela da criação não foi vista).
- Testes: `tests/niveis.test.js` (cada número do d100, os exemplos do livro, a marca, a nota e o que se toca).

**As armas pela ficha** (fase 5, `teste 30`; `src/themes/arkham/damage.js`, do texto do dano aos dados;
`weaponRoll`, em `sheet.js`; `outcome`, em `rules.js`; `weaponRolls`, `turn` e `rolled`, em
`character-sheet.js`; `showTest` e `putFormula`, em `main.js`; as regras e de onde vieram no plano, "Fase 5")
- Os ids: `weapon:w1` (o ataque), `damage:w1` (o dano), `damage:w1:2` (a terceira distância de uma espingarda),
  `damage:w1:extreme` e `damage:w1:normal` (as duas opções depois de um ataque extremo); `unarmed` no lugar de
  `w1` é o Desarmado.
- O ataque é um teste como os outros, com o nome da arma e o valor da perícia dela; `marks` diz de qual perícia é
  a caixinha (nenhuma, se a perícia não está na ficha). O dano não é um teste: traz `formula` (os dados que vão
  para a mesa), `part` ("dano"), `choices` e `rest`, e o resultado não tem nível.
- `damageRolls(texto, DX)`: o campo do dano é livre, e o app rola o que entende. O resto vai para `rest` ("fora
  da conta: fogo"): textos, o que está entre parênteses, o DX sem FOR e TAM, e a metade do DX (nenhuma regra vista
  diz como rolar meio dado). `/` e "ou" separam opções. Mais de 8 dados, ou um dado que não existe: o botão
  aparece, e o toque explica.
- **O dano extremo** (`harm`, no ataque; `aside` e `next`, no resultado): o máximo e, se há uma opção só, `pierce`,
  o máximo mais uma jogada do dano da arma, sem o DX. O app não sabe se a arma perfura (a ficha não tem esse
  campo, e nada foi acrescentado a ela): mostra os dois, deixa o extremo escolhido no botão "Dano", e o "normal"
  ao lado desfaz. O Desarmado (`blunt`) só tem o máximo.
- A faixa: o botão `btnReadyTurn` troca o ataque pelo dano, e de volta. A altura é a mesma nos dois (82 px no
  celular; uma linha a partir de 620 px), para a mesa não mudar de tamanho; cresce com um nome comprido em tela
  muito estreita. Com os dados rolando, o botão e as opções esperam (`is-busy`).
- O que deixa o dano de lado: outro dado num toque só, o × (da faixa ou da fórmula), um atalho e o d100. O que
  soma a ele: o + e o −, mais um dado na montagem e o toque duplo (o primeiro toque tira o dano, e o segundo o
  devolve: `swap.damage`). Se o dano ou o DX mudam na ficha, os dados da mesa acompanham, a não ser que já
  tenham sido somados à mão.
- Na mesa: **o servidor não mudou.** O rótulo é "Faca" ou "Faca · dano"; apertado por um rótulo comprido, sai o
  "· dano". `take()` devolve `discreet` numa rolagem aberta do Guardião: os jogadores não recebem o nome da ficha
  nem o `aside` (o dano da arma); na tela dele, o lembrete aparece.
- O que o app não faz, de propósito: contar munição, tirar PV, escolher a distância, saber quem revida.
- O que todas as armas leem da ficha (as perícias e o Dano Extra) é calculado uma vez só a cada letra escrita
  (`armed`, em `character-sheet.js`). Cada arma fazendo a sua conta, com 12 armas e um processador 6 vezes mais
  lento, uma letra passava de 24 a 28 para 43 ms; assim, fica em uns 25.
- Testes: `tests/armas.test.js` (o texto do dano, os exemplos da página de regras, o ataque, o defeito e a
  conferência de cada fórmula pelas regras do servidor).

**Documentos e pistas** (fase 6, `teste 31` e, com o apontar, `teste 32`; `src/room-clues.js`, a tela;
`src/image-view.js`, a imagem em tela cheia; `src/lib/picture.js`, a redução; `src/core/clue-store.js`, o que
fica no aparelho; `showClue` e `clueImage`, em `src/core/room-link.js`; no servidor, `readShow`, `widen`,
`seesClue`, `clueFor` e `readPoint`, em `room.js`, e `clueRequest`, `recall` e `point`, em `worker.js`; o
combinado e o porquê no plano, "Fase 6")
- **No servidor.** As imagens não passam pela conexão ao vivo (numa internet fraca, uma imagem seguraria as
  rolagens): `POST /rooms/<código>/show` (um formulário: `data`, com `{ device, id, title, to }`, e `image`, o
  JPEG, só na primeira vez) e `POST /rooms/<código>/image` (`{ device, id }` em texto; a resposta é o JPEG). O
  `worker.js` recusa pelo `Content-Length` antes de ler (`too-big`, 413; até 1,5 MB + 4 KB no `show`, 1 KB no
  `image`). A sala confere o aparelho pela chave, como no `hello` (fora da mesa, 403; lugar tirado, `removed`).
  - Tabela `clues` (`id, at, title, sees, image BLOB, gone`): até `MAX_CLUES` (40) à vista, imagens até
    `MAX_IMAGE` (1.500.000 bytes, só JPEG: `isJpeg` olha o começo) e nomes até `MAX_TITLE` (40). `to`: `'all'`
    ou os lugares (`['j1', 'j3']`). Mostrar de novo só acrescenta gente (`widen`) e não precisa da imagem; sem
    ela, a uma pista que a mesa não tem, `no-image` (409).
  - Ao vivo: `{ type: 'clue', clue, shown }` a todos, em que `shown` é a quem ela foi agora e `clue` vem filtrado
    (`clueFor`): `{ id, at, title, to }` para quem pode ver, `{ id, at, to }` para os outros (o sinal). A
    imagem de quem não pode ver, ou de uma que não existe, dá a mesma resposta (404 `not-found`).
  - Recolher: `{ type: 'recall', id }`, só do Guardião, pela conexão ao vivo. Apaga o nome e a imagem e deixa
    `gone = 1` (a marca), e todos recebem `{ type: 'recalled', id }`. O `room` traz `clues` (as que aquele
    lugar vê) e `recalled` (as marcas), para quem volta. Mostrar de novo uma recolhida pede a imagem outra vez.
  - Apontar (`teste 32`): `{ type: 'point', id, x, y }`, pela conexão ao vivo, de qualquer lugar que vê a pista
    (o Guardião, ou um jogador a quem ela foi mostrada). `x` e `y` vão de 0 a 1 na imagem inteira (`readPoint`
    arredonda para 4 casas): valem em qualquer tela e ampliação. A sala repassa `{ type: 'point', id, seat, x, y }`
    a quem vê a pista, menos à conexão que mandou; não grava nada e não conta como uso (`touch`). Numa pista que o
    lugar não vê, ou recolhida, `not-found`, a mesma resposta de uma que não existe.
  - `PROTOCOL` continua 1: um app 1.8 ignora `clue` e `recalled` (testado), e o `teste 31` ignora `point`.
  - Plano gratuito (documentação, 14/12/2026): 5 GB guardados na conta, 100 MB por pedido, 8 MB por valor no
    SQLite. O processamento de cada pedido: 10 ms nos Workers gratuitos; para as salas, a documentação se
    contradiz (30 s numa tabela, "os mesmos limites dos Workers" noutra). O tempo de espera (ler o pedido, o
    disco) não conta. Conferido na mesa de teste publicada (14/12/2026): dez imagens de 1,48 MB foram e
    voltaram inteiras, sem nenhuma recusa.
- **No aparelho** (`clue-store.js`): um banco IndexedDB, `badluck-pistas` (no teste, `badluck-pistas-teste`),
  com `clues` (`{ id, kind, title, thumb, … }`: `mine`, as preparadas, e `got`, as recebidas) e `images` (os
  bytes). Com `?aba`, um banco por aba (`…-aba-<hora>`, guardado em `saved.clues`), e os de mais de um dia se
  apagam (`sweepTabs`). Uma pista recebida guarda a imagem quando ela é baixada; recolhida, sai do aparelho.
  - **Abrir o banco não tem prazo.** Na primeira versão, abrir disputava com um relógio de 3 s, e o relógio
    ganhava: logo depois de abrir, o app passa segundos montando a mesa 3D, e o relógio dispara assim que ela
    termina, antes da resposta do banco, que chega na fila. Sem banco, nada se guardava. Agora só a lista tem
    um prazo (`LIST_WAIT`, 15 s, para a tela não esperar para sempre), e guardar sempre espera o banco.
- **A imagem** (`picture.js`): `packPicture` reduz para até 3 milhões de pontos (`AREA`) e faz um JPEG de até
  1,4 MB (`LIMIT`), com qualidade 0,82, 0,7 e 0,6 e, se ainda não couber, 60% da área de cada vez. O fundo é
  branco (um PNG transparente não fica preto). A miniatura é a imagem inteira, em até 144 px (`THUMB`), mostrada
  sem cortar (`object-fit: contain`). Um formato que o navegador não abre (o HEIC, no computador) é recusado.
- **A imagem em tela cheia** (`image-view.js`): cabe inteira na tela, aumentada no máximo 2 vezes; amplia até
  `clamp(2,5 / escala, 4, 12)`. Dois dedos, arrastar, dois toques (2,5 vezes no ponto, e de volta) e a roda do
  mouse (com Ctrl, a pinça do touchpad). Nunca sobra faixa vazia de um lado com parte escondida do outro
  (`bounded`). No iPhone, `gesturestart` e `gesturechange` são cancelados (a pinça não amplia a página). O Esc
  fecha só a imagem (na fase de captura), e o voltar do Android também (`CloseWatcher`). Fundo opaco: com a
  imagem aberta, a mesa não é desenhada (`rest()` devolve `Infinity`). No PC, com o painel da mesa ao lado, a
  imagem fica só sobre a mesa de dados.
- **Apontar** (`teste 32`; `spotOf`, `placeOf`, `onScreen`, `mark` e `settle`, em `image-view.js`; `live`, `pointAt`,
  `pointed` e `hueOf`, em `room-clues.js`):
  - Um toque só aponta: o que não é o primeiro de dois (espera `TAP_MS`, 300 ms, por um segundo perto), nem
    arrastar, nem a pinça. `spotOf` dá o ponto na imagem (fora dela, nada), e o `point(spot)` que `room-clues.js`
    passou ao abrir a manda. Sem `point` (a pista não está à vista nesta mesa), o toque não aponta.
  - Quem aponta (`live`): o Guardião, numa pista dele mostrada (em "Ver grande"); o jogador, numa recebida desta
    mesa. A nota da imagem diz "toque para apontar" (no PC, "clique", e a seta vira mira, `can-point`); na folha
    do Guardião, uma pista mostrada tem a linha "Em "Ver grande", um toque na imagem aponta…" (`#clueAimHint`).
  - O círculo (`mark`, em `#clueMarks`): um por lugar (`key`), 6 s (`MARK_MS`), apagando no último segundo (a
    animação `mark-out`, com o `animation-delay` contado desde a chegada); a cor pelo lugar (`hueOf`: o Guardião 0,
    os jogadores 1 a 6, repetindo do sétimo em diante); o nome embaixo (em cima, perto do pé da tela; puxado para
    dentro perto dos lados, `--pull`). O próprio diz "Você" (sem conexão, "Você · sem conexão": ninguém viu).
  - Fora do que está à vista (a imagem ampliada em outro pedaço), `onScreen` o põe na borda (`EDGE`, 36 px), na
    direção do ponto, com a seta (`--turn`); um toque nele leva até o ponto. Um ponto que chega com a imagem ainda
    vindo aparece quando ela chega (`reveal`). Abrir outra imagem apaga os círculos.
  - `room-panel.js` passa o `point` direto a `clues.pointed`, sem redesenhar o painel.
- **A tela** (`room-clues.js`):
  - O Guardião: o botão **Pistas**, na linha perto da bandeja, dentro da mesa; fora dela, **Preparar as pistas
    da sessão**, na folha de entrar (que fecha antes de a lista abrir). Escolher (várias de uma vez; no PC,
    também colar e arrastar), cada uma com o nome provisório "Pista N"; o Enter passa ao nome da próxima. Uma
    pista aberta na lista mostra o nome, **Quem vê** (**Todos** e cada jogador, "· fora" quem está fora) e
    **Mostrar a …** / **Mostrar de novo a …**, **Ver grande**, **Recolher** (com `confirm`) e **Apagar** (só
    para as que não estão à vista). Embaixo do nome, "mostrada a Ana", "recolhida" ou "ainda não mostrada"
    (`statusOf`). As linhas são feitas uma vez (`rows`), e o campo do nome não perde o foco.
  - O Guardião em outro momento (o app aberto de novo, os dados do navegador apagados): as pistas à vista que
    não estão no aparelho voltam para a lista dele, com a imagem da mesa (`enter`).
  - O jogador que pode ver: a imagem abre sozinha (`view`), com "só para você", "para todos" ou "para você e
    Bento" (`forPlayer`). Ocupado (`busy`, que é `occupied()` em `main.js`: dados rolando, ou alguma folha
    aberta fora o painel da mesa, a lista das pistas e a própria imagem): um aviso no alto, que fica até o
    toque ("O Guardião mostrou: Carta · toque para ver"; com várias, "mostrou N pistas"). Voltando à mesa (abrir
    o app, uma queda): a mais nova que ele ainda não abriu abre sozinha, se foi mostrada há menos de 10 minutos
    (`RECENT`).
  - O jogador que não pode ver: "O Guardião mostrou algo a Ana" (6 s, `TOLD_MS`); se já tinha a pista, com o
    nome. Recolhida: sai da lista, com "O Guardião recolheu …".
  - Reler: no painel da mesa, as miniaturas das desta mesa (`#clueStrip`, a partir da primeira recebida, com
    "ver todas"); na folha de entrar, **Reler as pistas recebidas · N**. A lista diz "nesta mesa" ou a data, e
    para quem foi; **Apagar** só nas de mesas passadas.
- **Os eventos em ordem**: o que chega da mesa (`enter`, `shown`, `recalled`) espera a lista guardada
  (`later`, uma fila de promessas), para uma pista não entrar duas vezes nem ser apagada antes de existir.
- Testes: `tests/pistas.test.js` (o que cada um lê, o tamanho da imagem, o ampliar, o ponto na imagem, a borda e
  as cores) e, no servidor, `test/room.test.js` e as pistas em `test/three-devices.test.js` (quem recebe o quê,
  quem baixa, o recolher, o lugar tirado, o fim da mesa, dez imagens de 1,48 MB indo e voltando inteiras e quem
  recebe o ponto de quem aponta).

**Folhas** (as que sobem por cima da tela: atalhos, entrar na mesa, o painel da mesa no celular, o
rótulo, os valores, a ficha, as pistas e a imagem de uma pista)
- Fechar tocando fora (no fundo escuro) é `closeOnBackdrop` (`src/lib/util.js`): só fecha se o toque
  começou e terminou no fundo. Por quê (envio `teste 16`): no PC, clicar no campo de máximo da folha
  dos valores subia a folha no meio do clique, o botão era solto sobre o fundo, e o Chrome manda o
  clique para o elemento que contém os dois pontos, o fundo; a folha fechava. No celular o toque é
  conferido num ponto só.
- A folha dos valores sobe (`at-top`) com um campo em foco só com `(pointer: coarse)` (celular e
  tablet, que têm o teclado na tela); no PC ela fica parada.

**O desenho da mesa** (desde o envio `teste 26`; `rest()` e `frame()`, em `src/main.js`, e `render(rest)`, em
`src/core/stage.js`)
- Desenhar a mesa 3D é o que mais pesa no app (de 30 a 50 ms por desenho na placa de vídeo deste PC, um
  Intel HD 4000, numa tela de celular; uma tela lisa pede 16), e tudo o que rola divide a placa com ela. O
  que custa é a quantidade de pontos pintados, não as formas. Por isso ela é desenhada conforme o que se vê:
  - mesa à vista, também com o painel da mesa compartilhada ao lado, no PC: a cada quadro, como sempre;
  - ficha aberta numa tela de até 860 px de largura, que ela cobre de um lado ao outro: nada. Com os dados
    parados, a mesa toda dorme, com a física e o cenário, e o laço só confere, dez vezes por segundo, se
    a ficha já fechou. Um lance em andamento segue até o fim sem ser desenhado, e o resultado sai e vai
    para a mesa compartilhada como sempre;
  - a imagem de uma pista aberta (fundo opaco): nada, em qualquer tela;
  - outra folha por cima, ou a ficha numa tela larga (a mesa fica à vista dos lados): 12 vezes por segundo,
    para as velas continuarem vivas; nada enquanto a folha rola e até 0,25 s depois; com dados rolando, a
    cada quadro.
- Uma folha nova (`.sheet`, no `index.html`) entra na conta sozinha.
- Mudar o tamanho da tela apaga o desenho: depois de um `fit()`, o próximo `render` desenha sem esperar,
  mesmo com a mesa dormindo.
- O tempo do cenário (`time`) para junto com a mesa: ao voltar, as velas e a névoa seguem de onde estavam.
- O que pulsa por baixo da ficha ("Toque na mesa para lançar", "Mesa …") também para (`animation-play-state`,
  no `app.css`): sozinho, ele fazia o navegador refazer a tela 60 vezes por segundo. Com a ficha aberta e
  ninguém tocando, nada é refeito.

## Fluxo: desenvolver, testar e publicar

- Repositório principal: https://github.com/WebersonCosta/badluck (`main` = oficial,
  publicada pelo GitHub Pages; `desenvolvimento` = trabalho novo).
- Repositório do teste: https://github.com/WebersonCosta/badluck-teste (só a `main`,
  publicada no endereço de teste; no git local, o atalho `teste`).
- Repositórios antigos: `Dados-de-Arkham` e `Dados-de-Arkham-teste` (os atalhos `antigo` e
  `antigo-teste`), só com a página que leva ao endereço novo. Não recebem mais versões do app.
- A cada etapa: trabalhar na `desenvolvimento` → subir o `RELEASE` → commit → `git push origin
  desenvolvimento` → atualizar o teste com um commit novo por cima (comandos no README, "Para
  quem mexe no código") → conferir o endereço de teste no navegador (o canto mostra o envio
  novo; pode levar alguns minutos) → mandar o link e explicar como testar.
- O guia de uso (`docs/guia-de-uso.md`, pedido por Weberson em 31/10/2026) descreve, para quem
  usa, as funções e as limitações atuais. Atualizá-lo junto com o README a cada etapa que mude o
  que o app faz, inclusive a data e as versões do alto e a tabela de versões.
- Publicar, só depois do "pode publicar": a `main` vira cópia exata da `desenvolvimento`
  (`git restore --source=desenvolvimento ...`), commit "Versão X.Y", tag `vX.Y`, push da `main`
  e da tag, conferir o endereço oficial, voltar para a `desenvolvimento` e subir `VERSION`. Da 1.2
  em diante, a mesa oficial vai antes (`npm run deploy:oficial` e o teste dos aparelhos contra ela,
  com `MESA_ORIGEM=https://webersoncosta.github.io`, a única origem que ela aceita), para o botão
  "Mesa" do app oficial já encontrá-la. Um servidor recém-criado pode responder "error code: 1042"
  por alguns instantes. Isso só quando `server/` mudou desde a última publicação (`git diff --stat
  vX.Y desenvolvimento -- server/`); na 1.3 não mudou, e a mesa oficial ficou como estava.
- Voltar a uma versão anterior ("volte o app oficial para a versão 1.0"): `git restore
  --source=vX.Y ...` na `main`, commit e push. Os comandos estão no README.
- Servidor da mesa (dentro de `server/`): a mesa de teste (`npm run deploy:teste`, que roda os
  testes das regras antes) vai junto com o envio para o endereço de teste que precisar dela;
  depois, o teste dos três aparelhos contra ela (`MESA_URL=... npm run test:mesa`). A mesa oficial
  (`npm run deploy:oficial`) só com o "pode publicar", junto com o app oficial.

## Testar no computador

- `python tools/servidor-local.py` → http://localhost:8766 (sem cópia guardada: cada mudança
  aparece na hora). Há uma configuração "dados" em `.claude/launch.json` (fora do git).
- `python tools/servidor-caminhos.py` (a configuração "caminhos", no mesmo lugar) →
  http://localhost:8767/badluck-teste/ ou `/badluck/`: como publicado, com a cópia guardada (e, nos endereços antigos, a página que leva aos novos). Para testar uma atualização, suba o
  `RELEASE` e chame `registration.update()`; depois volte o número e apague as cópias e os
  registros de teste.
- Em `localhost` a página expõe `window.__dados` (`tapKind`, `setFormula`, `showResult`,
  `table`, `tick`…) para testes. Para simular a física rápido: pare o laço
  (`window.requestAnimationFrame = () => 0`) e chame `__dados.tick(1/60)` quantas vezes precisar. Ele não
  desenha: para ver a mesa, `__dados.stage.render()`. Quantas vezes ela já foi desenhada:
  `__dados.stage.renderer.info.render.frame`.
- `tools/medir-dados.js` (no console de http://localhost:8766): centenas de lances direto na
  física, com tempo até o resultado, empurrões e o motivo de cada um, tremor, custo de cada passo,
  um celular imitado (`celular: 12`) e o qui-quadrado (`justica: true`). Os lances rodam sem pausa:
  com o painel de navegador escondido, a página fica lenta para as pausas, e uma chamada passa de
  45 s com muitos lances (divida). Outro tamanho ou peso: `__dados.table.setFeel({ size, weight })`
  antes. Para medir muito: abrir duas ou três abas do localhost e, em cada uma, rodar os lotes em
  segundo plano, com uma pausa de `MessageChannel` entre eles (as pausas de `setTimeout` de uma
  aba escondida demoram), guardando os resultados numa variável da página para ler depois; uma
  aba ocupada só responde quando o lote dela termina.
- `node tools/medir-rolagem.mjs` (com o servidor local ligado): a rolagem da ficha numa tela de celular, num
  Chrome à parte, sem janela, com um dedo simulado: atualizações por segundo, a maior parada, os quadros
  perdidos, a placa de vídeo e quantas vezes a mesa foi desenhada. Com `4` no fim, imita um processador 4
  vezes mais lento. A placa deste PC alterna entre dois ritmos: para comparar duas versões, alterne as
  medições e olhe os quadros perdidos. Na versão de antes (`teste 25`): de 33 a 120 perdidos em uns 350, e a
  placa de 87% a 98% ocupada; no `teste 26`: 0 ou 1, e de 3% a 9%.
- `node tools/primeira-visita.mjs` (não precisa de servidor ligado; uns 4 minutos): como o app abre numa pessoa
  nova, com um arquivo sem resposta, parado no meio ou recusado e com a internet fraca, e também a chegada de
  uma versão nova e o uso sem internet. Só uma parte: `node tools/primeira-visita.mjs "sem resposta"`.
- No painel de navegador do Claude, se o painel estiver escondido, as capturas de tela podem vir
  atrasadas (tire duas). As capturas saem encolhidas para caber no painel; para ver detalhes, um Chrome
  à parte, sem janela (`--headless=new --remote-debugging-port`, com um perfil temporário), comandado
  por um script de Node (que já tem `WebSocket`), tira fotos de qualquer tamanho, e nele o `sw.js`
  registra (dá para conferir a cópia guardada, também sem internet). Os avisos "Blocked call to
  navigator.vibrate" nos testes são normais.
- Desde 10/12/2026 (envio `teste 20`), o painel de navegador do Claude recusa o registro do `sw.js`
  ("An unknown error occurred when fetching the script."), também no endereço oficial, que não mudou:
  o `sw.js` publicado vem com 200 e igual ao da pasta. Sem ele, o canto mostra "teste" sem o número
  do envio. Para conferir um envio: o `RELEASE` do `sw.js` publicado (`curl`) e a página aberta no
  painel. Logo depois de um envio, o GitHub pode responder 503 em alguns arquivos por alguns
  segundos: recarregue.
- Para ver um PDF: `tools/ver-pdf.ps1` desenha as páginas em PNG, com o leitor do Windows. Para
  conferir com outro leitor, e como sai na impressão, o pdf.js numa página (`getOptionalContentConfig({
  intent: 'print' })`). `toPdf` roda no Node: `face` e `paper` trocam de onde vêm as letras e o papel.
- Alertas do Guardião, ficha, níveis de sucesso, armas, PDF e pistas: `node --test tests/alertas.test.js
  tests/ficha.test.js tests/niveis.test.js tests/armas.test.js tests/pdf.test.js tests/pistas.test.js` (na pasta do projeto; o Node 24 lê os arquivos do app como módulos sem precisar de
  package.json, mas não aceita só a pasta `tests/`: liste os arquivos). Para testar o "Salvar em
  arquivo" e o "Salvar em PDF" no navegador sem baixar nada, troque `HTMLAnchorElement.prototype.click` por uma função que guarda o `href`; para o "Abrir
  arquivo", ponha um `File` no `#charFile` com um `DataTransfer` e dispare `change`. No navegador: uma aba com `?aba` cria
  a mesa (Guardião) e outras com `?aba` entram; o − e o + respondem a `click()` (o `holdRepeat` aceita
  o clique sem `detail`), e o `confirm` do "Tirar alguém" pode ser trocado por `() => true`.
- Um teste da ficha sem esperar a física: com a ficha aberta, `click()` em `[data-roll="skill:spot"]` (ou
  `weapon:w1`, `damage:w1`) e depois `__dados.showResult([90, 7], { id: 'normal' }, __dados.roomPanel.take(),
  __dados.test)` (fora de uma mesa, `take()` devolve null; no dano, um número para cada dado da fórmula).
- Vários navegadores de teste ao mesmo tempo, cada um comandado pela porta de depuração: deixe o Chrome escolher
  a porta (`--remote-debugging-port=0`, e ela fica no arquivo `DevToolsActivePort`, dentro do perfil). Com a
  porta sorteada pelo script, dois às vezes caíam na mesma, e um comandava a página do outro.
- Um perfil de Chrome guardado para depois (`--user-data-dir`, para ver uma atualização chegar) precisa ficar numa
  pasta de caminho curto: com 128 letras, a cópia do app não se guardava, sem erro nenhum, e parecia defeito do
  `sw.js`; com 114, sim. Deve ser o limite do Windows para o caminho de um arquivo (260).
- Um arquivo do app recusado (`ERR_CONNECTION_REFUSED`) com vários navegadores abrindo juntos era a fila do
  servidor de testes (5 pedidos, o padrão do Python; no Windows, o resto é recusado): desde o `teste 28`, 128.
- O teclado do celular na ficha, no computador: redefina `visualViewport.height` (com um `get` que
  devolve uns 360) e dispare `resize` nele, com o campo em foco.
- Com o painel do navegador escondido, a página não tem o foco da janela (`document.hasFocus()` é
  false): `elemento.focus()` por comando não dispara `focus`/`focusin`. Para testar o que acontece
  quando um campo ganha o foco, use um clique de verdade (`computer`, `left_click` com a `ref` do
  `find`), que também reproduz o caminho do mouse (foi assim que o erro da folha dos valores
  apareceu).
- Servidor da mesa: `npm test` (dentro de `server/`) testa as regras da sala sem servidor.
- A mesa no próprio PC (desde a fase 6): `node tools/mesa-local.mjs` (há a configuração "mesa" no
  `.claude/launch.json`) → http://localhost:8787, a mesa de teste no simulador do Cloudflare (`wrangler dev`,
  com as salas guardadas nos temporários). O simulador (`workerd`) precisa de um Visual C++ mais novo que o
  deste Windows (de 2017, 14.16; sem ele, "access violation" ao abrir): o script copia o `workerd.exe` e os
  três arquivos do Visual C++ que vêm com o Firefox ou o Edge para uma pasta nos temporários, sem instalar
  nada. Com ela ligada, dentro de `server/`: `MESA_URL=http://localhost:8787 npm run test:mesa`. O simulador
  não limita o processamento como o Cloudflare de verdade.
- O app falando com a mesa do PC: uma cópia do app com o `SERVERS.teste` de `room-panel.js` trocado por
  `http://localhost:8787`. Servida pelo próprio Chrome (`Fetch.requestPaused`, pela porta de depuração), a
  página não é do localhost, e o Chrome recusa que ela chame o PC ("Permission was denied for this request
  to access the `loopback` address space"), a não ser com
  `--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights`.
- No Chrome de teste, "offline" (`Network.emulateNetworkConditions`) não derruba uma conexão ao vivo já aberta:
  as mensagens ficam presas e chegam quando volta. Para testar uma queda, feche a página ou pare a mesa.

## Ideias para o futuro

- **Outros temas**: por exemplo um de fantasia para D&D, com crítico no d20 (20 é crítico, 1 é
  falha) e vantagem/desvantagem (o exemplo está no README). Copiar `src/themes/arkham`, trocar
  visual, sons, textos e `rules.js`, e registrar o tema em `src/themes/index.js`. Weberson quer,
  depois, sistemas nacionais: Ordem Paranormal e talvez O Cordel do Reino do Sol Encantado (dito em
  10/12/2026). Como no Arkham, só os termos e os números das regras, com textos e visual próprios: os
  jogos têm donos. É por isso que o nome novo do app precisa servir para qualquer jogo (veja "O nome
  do app", em "Estado atual").
- **Nível de sucesso**: publicado na 1.8, com a ficha (veja "Testes pela ficha" e "As armas pela ficha"). Depois,
  talvez: a evolução guiada no fim da aventura, gastar Sorte num teste que falhou por pouco e comparar um teste
  resistido.
- **Mesa compartilhada**: virou a etapa atual (veja "Estado atual" e
  `docs/plano-mesa-compartilhada.md`). A mesa ritual 3D ficou arquivada em 14/11/2026, e as ideias
  sem prioridade (rolagem de grupo, teste de Sanidade guiado, Sorte do grupo…) estão em "Etapa
  atual".
- **Ficha do personagem**: a fase 4 foi publicada na 1.7 (veja "Ficha do investigador"). Depois, talvez: uma lista
  pronta de armas (com um print da tabela do livro), preencher com as rolagens dos
  dados 3D, guiar a idade e a ocupação, o Guardião ver as fichas, ler uma ficha em PDF já preenchida
  (a ficha editável que Weberson achou tem campos com nome; o caminho D do plano).
- **Névoa no mapa**: esconder partes do mapa e revelar aos poucos. Weberson pediu, em 18/12/2026, que fique no
  projeto como atualização futura do mapa com marcadores (no plano, "Mapa com marcadores").
