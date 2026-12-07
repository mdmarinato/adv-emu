# ADV-EMU para Cardputer ADV

ADV-EMU é um simulador do M5Stack Cardputer ADV no navegador. Execute exemplos ou carregue módulos JavaScript para testar lógica de interface e de firmware com o display, as 56 teclas, os botões G0 e SIDE, o alto-falante e um microSD simulado.

- [Executar e publicar](docs/build.md)
- [Controles](docs/controls.md)
- [API de firmware](docs/firmware.md)
- [Visão geral do projeto](docs/README.md)

## Compatibilidade

O simulador executa módulos JavaScript pela API `M5`. Binários ESP32-S3 (`.bin` e `.elf`) exigem outro ambiente. O armazenamento usa `localStorage`, o infravermelho tem uma implementação provisória, e o tempo de execução, a IMU e o GPIO precisam ser verificados no hardware.

## Créditos

O fluxo de experimentar firmware no navegador foi inspirado no emulador do FM-1 de Joakim Eriksson. [fm1-emu](https://github.com/joakimeriksson/fm1-emu)
