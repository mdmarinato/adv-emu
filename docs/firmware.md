# Módulos de firmware para o ADV-EMU

Exporte `setup(M5)`, `loop(M5)` ou as duas funções de um módulo JavaScript.

```js
export function setup(M5) {
  M5.Display.println('Oi');
}

export function loop(M5) {
  if (M5.BtnA.wasPressed()) M5.Serial.println('G0');
}
```

Coloque o código no editor ou abra um arquivo `.js` ou `.mjs`. Em um ZIP, inclua um único `main.js` com o código do módulo. O carregador atual exige que o módulo seja autocontido. Use módulos de fontes confiáveis, pois o navegador executa o JavaScript da entrada.

| API | Operações |
| --- | --- |
| `M5.Display` | Display de 240 × 135 com texto, cores RGB565, linhas, retângulos e círculos |
| `M5.Keyboard` | `isKeyPressed`, `wasKeyPressed`, `wasKeyReleased` e `keysState` |
| `M5.BtnA` e `M5.BtnB` | `isPressed` e `wasPressed` para G0 e SIDE |
| `M5.Speaker` | `tone`, `beep` e `setVolume` |
| `M5.Sd` | `write`, `read`, `exists`, `remove` e `list` |
| `M5.Serial` | `print` e `println` no console |
| `M5.millis()` | Tempo desde a inicialização da API na página |

Veja [os exemplos](../firmware/examples/), [a definição da API](../src/api/m5.js) e [o layout do teclado](../src/board/cardputer-adv.js).

## Portar lógica do Arduino

Mantenha a lógica de estado em `loop(M5)`. Adapte as chamadas de display e teclado à API do simulador. Use `M5.millis()` para agendar ações, pois `M5.delay()` apenas registra um aviso. Use `M5.Sd` para testar fluxos de leitura e gravação e confirme o comportamento final no Cardputer ADV com a biblioteca oficial.
