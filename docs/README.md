# Documentação do ADV-EMU

- [Executar, verificar e publicar](build.md)
- [Teclado e botões](controls.md)
- [Módulos JavaScript e API M5](firmware.md)
- [Contribuir](../.github/CONTRIBUTING.md)

## Organização do código

| Caminho | Conteúdo |
| --- | --- |
| [`index.html`](../index.html) e [`css/`](../css/) | Painel virtual, editor e console |
| [`src/main.js`](../src/main.js) | Inicialização, seleção de exemplos e loop do simulador |
| [`src/board/`](../src/board/) | Definição da placa e layout do teclado |
| [`src/hw/`](../src/hw/) e [`src/ui/`](../src/ui/) | Periféricos simulados e teclado virtual |
| [`src/api/`](../src/api/) e [`src/peripherals/`](../src/peripherals/) | API M5 e registro de extensões de periféricos |
| [`src/firmware/`](../src/firmware/) | Carregamento de módulos JavaScript e pacotes ZIP |
| [`firmware/examples/`](../firmware/examples/) | Exemplos incluídos no seletor |

## Melhorias propostas

- Carregar pacotes ZIP com vários módulos e imports relativos.
- Modelar a IMU com DeviceMotion e adicionar um periférico para o conector GPIO.
- Exportar e importar o estado do microSD simulado.
