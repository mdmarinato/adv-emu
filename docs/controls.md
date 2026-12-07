# Controles do ADV-EMU

O teclado virtual e o teclado físico compartilham o mesmo estado. O teclado físico usa a posição das teclas pelo código do navegador, inclusive em QWERTY e AZERTY. Saia do editor antes de enviar comandos ao firmware.

| Controle | No teclado do computador | Na API |
| --- | --- | --- |
| G0 | F1 | `M5.BtnA` |
| SIDE | F2 | `M5.BtnB` |
| fn | Esc | `M5.Keyboard` com o nome `fn` |
| OK | Enter | `M5.Keyboard` com o nome `enter` |

**Rodar** executa o módulo do editor. **Parar** interrompe o loop. **Reset** limpa o display e reinicia o módulo carregado.
