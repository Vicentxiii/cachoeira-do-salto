# Restaurante e Empório Cachoeira do Salto

Landing page estática do restaurante em Extrema, MG. Feita em HTML, CSS e JavaScript puros, sem frameworks e sem etapa de build.

## Visualizar localmente

Abra esta pasta no VS Code e clique em **Go Live** (extensão Live Server). Também funciona com qualquer servidor estático simples. Evite abrir o `index.html` diretamente com `file://`, porque o mapa embutido e o botão de copiar podem não funcionar.

## Estrutura

- `index.html` — páginas, seções e JSON-LD
- `css/style.css` — cores, layout e animações
- `js/main.js` — dados editáveis, calculadora, reserva pelo WhatsApp, selo de horário e mapa 3D com Mapbox GL JS
- `images/` — fotos originais, os vídeos originais/cortados e `images/otimizadas/` (WebPs, `hero-video*.mp4` e `carrossel-*`)

## Vídeo de fundo da Hero

O LCP da página continua sendo `images/otimizadas/hero.webp`, pré-carregado no `<head>` com `fetchpriority="high"`. Os vídeos **nunca** entram no caminho crítico: `js/main.js` só atribui o `src` depois de `window.load` + `requestIdleCallback`, usa `preload="none"`, começa invisível e faz fade-in quando o evento `playing` dispara. Eles também pausam quando a Hero sai da tela ou a aba fica em segundo plano, e são ignorados em `prefers-reduced-motion` e Save-Data/2G.

São dois cortes de ~9 s, um para cada orientação:

| Arquivo usado | Origem | Tamanho | Quando |
| --- | --- | --- | --- |
| `images/otimizadas/hero-video.mp4` | `images/Video cortado para Hero.mp4` | 0,66 MB, 1280×720 | desktop (> 800px) |
| `images/otimizadas/hero-video-mobile.mp4` | `images/Video cortado para Mobile.mp4` | 0,64 MB, 720×1280 | celular (≤ 800px) |

Os originais foram mantidos em `images/`. Ambos foram convertidos sem áudio, 30 fps, H.264 `crf 32`, `yuv420p` e `faststart`, por exemplo:

```
ffmpeg -i "images/Video cortado para Hero.mp4" -map 0:v:0 -an \
  -vf "scale=1280:-2,fps=30" -c:v libx264 -preset slow -crf 32 \
  -pix_fmt yuv420p -movflags +faststart "images/otimizadas/hero-video.mp4"
```

Para trocar os clipes, substitua os arquivos em `images/otimizadas/` mantendo os nomes. O breakpoint e os nomes ficam em `srcAtual()` no `js/main.js`; o enquadramento no celular é ajustado por `object-position` em `.hero-video`.

## Vídeos do cardápio

Logo abaixo dos pratos 01–06 existe um carrossel com os cinco clipes verticais filmados no salão. Os originais continuam em `images/`; as versões da página ficam em `images/otimizadas/` (`carrossel-*.mp4`, 540×960, sem áudio) junto com os posters `carrossel-*.webp`, usados enquanto o vídeo não carrega.

No desktop (≥ 1024px) os cinco cards ficam em uma única fileira, reduzidos, sem rolagem lateral. Para não ligar cinco decodificadores de vídeo ao mesmo tempo, só o primeiro clipe toca sozinho; os demais começam ao passar o mouse (ou ao receber foco) e param ao sair. No celular continua o carrossel com snap, setas abaixo e uma seta flutuante "Deslize" na lateral — toca apenas o card visível.

Os cards vêm com `preload="none"` e `data-src`: o `js/main.js` só atribui o `src` e reproduz o vídeo que estiver visível (via `IntersectionObserver`), pausando os demais e ao trocar de aba. Em `prefers-reduced-motion` ou Save-Data/2G, só os posters aparecem. Títulos e descrições estão diretos no `index.html`, e o botão **Reservar minha mesa** leva à seção `#grupo`.

Para trocar um clipe, substitua o `carrossel-*.mp4` e o `carrossel-*.webp` correspondentes mantendo os nomes.

## Seção "Conheça nosso espaço em detalhes"

Fica logo depois de "Planeje a visita". O vídeo completo fica com um botão **Assistir ao vídeo**: nada é baixado até o clique, quando o `src` é atribuído, os controles nativos aparecem e o botão sai de cena. Os arquivos são `images/otimizadas/conheca-video.mp4` (4,27 MB, 1280×720, com áudio, `faststart`) e `conheca-video.webp` (77 KB) como capa. O original permanece em `images/`.

## Mapa 3D sob demanda

O CSS e o JS do Mapbox GL JS não estão mais no `<head>`/final do body. `js/main.js` injeta os dois somente quando a seção `#chegar` está a 400 px da viewport, e só então faz o geocoding e monta o mapa. Isso tira um dos recursos mais pesados do carregamento inicial.

## Edição rápida

O número de WhatsApp, os horários de funcionamento (`HORARIOS`), os feriados (`FERIADOS_FIXOS`), os preços do self-service (`PRECOS`) e o prato do dia ficam no topo de `js/main.js`, com comentários explicando como atualizar.

Horários confirmados: aberto todos os dias; almoço das 11h às 15h de segunda a sexta e das 11h às 17h aos sábados, domingos e feriados. Self-service à vontade: R$ 40 em dia de semana e R$ 50 no fim de semana ou feriado. Crianças de 5 a 12 anos pagam metade do preço; a calculadora soma adultos e crianças separadamente.

Para incluir um feriado local no selo "Aberto agora", adicione a data no formato `MM-DD` em `FERIADOS_FIXOS`. Feriados móveis (Carnaval, Sexta-feira Santa e Corpus Christi) são calculados automaticamente pela Páscoa.

O mapa 3D usa Mapbox GL JS via CDN (projeto sem build) e precisa de internet. O token público e as coordenadas ficam no topo da seção "Mapa 3D" em `js/main.js`. Se o geocoding não encontrar a Estrada Bela Vista, o mapa usa as coordenadas exatas `-22.848289, -46.2699398`.
