# Wasn't Me! • Twin Tails

[**Jogar no navegador**](https://lochesystem.github.io/wasnt-me/)

Faça o maior estrago possível em três minutos. Quando ouvir os passos, segure o botão de sentar até o humano ir embora. O prejuízo pode valer até 5× nos últimos instantes. A 100% de suspeita a partida acaba. A cada fase escolha uma nova vantagem. Desbloqueie talentos e coleiras com os biscoitos do relatório final.

| Ação | Teclado | Gamepad padrão / GameSir | Tela |
|---|---|---|---|
| Mover | A/D ou setas | Analógico ou direcional | Setas |
| Morder | Espaço | A | Morder |
| Fingir inocência | Segure Shift | Segure B | Segure Sentar |
| Latir | E | X | Au |
| Zoomies | Q | Y | Raio |
| Pausa | Esc | Start | II |
| Navegar e confirmar | Setas, Enter | Direcional, A | Toque |

Para usar um controle, conecte em um modo reconhecido pelo navegador como gamepad padrão e pressione um botão. Alguns navegadores exigem um toque ou tecla para permitir áudio. No celular, use em paisagem.

## Desenvolvimento

Versão 1.3.0. JavaScript, Canvas 2D, Gamepad API, Pointer Events, Web Share API e localStorage. Sem serviço externo, dependências em tempo de execução ou etapa de compilação. Execute `python3 -m http.server 8080` na raiz e abra http://localhost:8080. Para publicar, sirva o conteúdo da raiz por HTTPS. GitHub Pages usa a raiz da branch main.

- index.html define a tela e as áreas seguras.
- sprites.js desenha as folhas de animação em memória, com 8 quadros por ação e 11 ações.
- game.js contém controles, estados, objetos, melhorias, desenho, som e persistência. Ajuste os objetos em things e os efeitos em bite, update e inspect.
- art contém a capa, a vinheta Twin Tails Pixel, os quatro cenários e a fonte Jersey 10 com sua licença OFL. audio contém a trilha e os efeitos originais.
- As estatísticas e compras ficam no navegador, na chave wasntMe.

## Teste rápido

Inicie o tutorial, destrua o chinelo, aguarde sentado até o humano sair e ative os Zoomies. Verifique a escolha de uma vantagem depois de cumprir a meta e passar por três inspeções, a volta do menu de pausa, o encerramento por suspeita e por tempo, a exportação do cartão e a manutenção do recorde após recarregar.


## Versão 1.1.0

A vinheta de cinco segundos pode ser pulada por tecla, toque ou botão do controle. Quando o navegador exige interação para tocar som, o vídeo inicia mudo com a opção de ativar o som. A partida alterna sala, cozinha, quarto e quintal. A partir da segunda volta, os objetos variam. As fases avançam ao fim de uma inspeção depois de cumprir os objetivos abaixo. O tutorial não conta como inspeção da fase.

Segure o botão de morder perto dos lanches. Frango, queijo, biscoito e hambúrguer aceleram a carga de Zoomies. Maçã, melancia e cenoura diminuem a suspeita. No quarto as mordidas fazem metade do barulho e no quintal o cão corre 20% mais rápido. Os recordes e desbloqueios anteriores são mantidos.

## Versão 1.2.0

Cada ambiente tem nove itens exclusivos, sete por visita. Comer e destruir contam para a meta. Os três pontos ao lado de Alvos mostram as inspeções. Para avançar, complete a meta e termine pelo menos três inspeções, ou limpe os sete alvos e aguarde a próxima inspeção. A cada volta a meta sobe um alvo, até seis.

| Ambiente | Meta inicial | Como evitar suspeita |
|---|---:|---|
| Sala | 2 | Pare de andar, latir e morder ou sente quando o robô passar. |
| Cozinha | 3 | Quando o vapor subir, morda apenas itens fora da faixa laranja. |
| Quarto | 4 | Intercale mordidas e pausas para baixar o barulho. Encher a barra chama o humano. |
| Quintal | 5 | Saia da faixa antes do jato. Se molhado, o cão fica mais lento por 2,5 segundos. |

O tutorial e as inspeções interrompem os perigos do ambiente. Na segunda volta, a posição dos objetos muda e dois novos itens entram em cada fase.

## Versão 1.3.0

Em Criar cachorro ou Meu cachorro, escolha um dos três espaços e edite o nome, porte, pelagem, marcas, orelhas, cauda, coleira e talento. Salve o cão selecionado antes de editar o próximo. A primeira partida de um novo jogador abre o criador. O perfil fica no navegador, junto dos recordes e desbloqueios existentes.

Use cima e baixo para trocar de opção e esquerda e direita para alterar o valor. No controle, X sorteia o visual e Y muda a pose. O teclado na tela permite escolher um nome com até 12 caracteres. As aparências são independentes dos talentos. Os bônus e as coleiras já comprados valem para os três perfis.
