# Braillenário

**Seis tampinhas, 64 segredos.** Braille e números binários com tampinhas de garrafa. Tampinha fechada vale 1, tampinha oca vale 0. Cada letra em braille tem 6 lugares, com valores 1, 2, 4, 8, 16 e 32. Virar a tampinha é virar o bit.

Jogar: https://alejandroprojects1.github.io/braillenario/

- **Jogo na tela:** 40 fases em 4 mundos (Vire, Some, Mensagem secreta e Detetive). Tem só sons: cada lugar da cela toca uma nota.
- **Bincarro (corrida 3D):** https://alejandroprojects1.github.io/braillenario/corrida/ . Acelere de 0 a 1. Corra, desvie, pule e resolva desafios dos 4 mundos. Nas configurações, escolha o veículo: Bincarro, Binmoto, Binbike ou a Tampinha sozinha. Todos são feitos de tampinhas, garrafas PET, canudos e palitos. Um dos desafios é escrever em binário o resultado de uma soma. A pista faz curvas, sobe e desce morros, atravessa uma montanha de papel por um túnel com uma palavra em braille acesa em cada mundo, passa por uma ponte de palitos com buracos para pular, desce ladeiras em que o carrinho acelera, sobe uma subida com salto no alto e corre numa montanha-russa. Tem loop, poças de tinta que escorregam, turbo que enche com as moedas e pista que se divide com uma pergunta, faixas de aceleração, molas, pêndulo e um piso e um céu diferentes em cada mundo. Cada acerto sobe a marcha, que o carro mostra em binário. Tem rampa de régua, ímã, bolha de sabão e, em cada palavra perfeita, um voo de aviãozinho de papel. O recorde fica só no aparelho.
- **Apostila:** [braillenario-apostila.pdf](braillenario-apostila.pdf), A4 deitada. Imprima em tamanho real (100%). Cada grupo usa 24 tampas de água ou refrigerante.
- **Conferir a folha:** a câmera do celular lê as tampinhas. Falar em voz alta é opcional. A imagem não sai do aparelho.

Um link com `#m3f1` no fim abre direto o Mundo 3, fase 1. No teclado, F D S J K L viram as tampinhas, como na máquina braille.

## Cuidados

As tampinhas são um braille gigante e não substituem a leitura do braille real, em que o ponto vazio é liso. O material ainda não foi avaliado por quem lê braille. O leitor da folha foi testado só com imagens simuladas.

## Arquivos

| Pasta | O que é |
|---|---|
| `index.html` | O jogo (gerado, não edite direto) |
| `arte/` | Figuras da página inicial (geradas). Chegam depois do texto, para a página abrir logo |
| `corrida/` | O jogo Bincarro, em um arquivo só (gerado). `previa.webp` é a prévia em movimento do início |
| `aplicativo/corrida/` | Código do Bincarro. `npm i && node montar.js` gera a página; os veículos ficam em `veiculos.js` e `node fotos.js` tira as fotos deles e a imagem que aparece enquanto o 3D carrega (rode de novo se mudar o começo do jogo, e depois `node montar.js`); `node ambiente.js` calcula a luz do ambiente; `som.js` mistura motor, pista, vento, efeitos e as quatro músicas, e `node testar-som.js` grava e mede tudo sem caixa de som; `node testar.js` põe um robô para jogar `node testar-bugs.js` tenta quebrar o jogo e `node testar-batida.js` compara cada desenho com a batida. Usa three.js (MIT) e madeira do Poly Haven (CC0) |
| `aplicativo/sons.js` | Os sons dos dois jogos, calculados na hora (nenhum arquivo de áudio) |
| `aplicativo/` | Código do jogo e do leitor. `node montar.js` gera o `index.html`; `node testar-jogo.js <pasta>` joga as 40 fases; `node testar-bugs.js` confere falhas antigas e tamanhos de tela; `node testar.js <pasta>` mede o leitor |
| `gerador/` | `fases.json` tem as fases. `node apostila.js ../braillenario-apostila.pdf` gera o PDF. `arte_pdf.py` recorta as figuras 3D. `python3 logos.py` desenha os nomes dos dois jogos (precisa de `fonttools` e `brotli`; depois rode os dois `montar.js`). `python3 confere.py pt-pt-g1.utb` confere o braille com o Unicode e o liblouis |

Precisa de Node com Playwright. As imagens 3D usam Python 3.11 com `bpy`. Ao publicar uma versão nova, aumente o número em `sw.js`.
