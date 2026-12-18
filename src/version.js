// O nome do app: na aba do navegador, no canto de baixo (junto com a versão) e no convite da mesa.
// Até a versão 1.6 ele se chamava Dados de Arkham. O nome também está escrito no index.html, nos dois
// manifestos (o nome embaixo do ícone) e no texto do arquivo da ficha (themes/arkham/sheet-file.js).
export const APP_NAME = 'BadLuck';

// Número da versão do app, mostrado discretamente no canto de baixo da tela.
// Na linha de desenvolvimento ele já é o da próxima versão a publicar.
export const VERSION = '1.10';

// Onde o app está aberto: 'oficial' (o endereço dos amigos), 'teste' (o endereço de teste) ou
// 'local' (o computador). Quem descobre é o index.html, pelo endereço da página.
export const PLACE = document.documentElement.dataset.place || 'oficial';
