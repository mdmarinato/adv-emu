# Executar o ADV-EMU

Sirva os arquivos estáticos com Python 3. O projeto usa HTML, CSS e módulos JavaScript ES.

Na raiz do repositório, execute:

```sh
python3 -m http.server 3001 --bind 127.0.0.1
```

Abra a raiz do servidor local na porta 3001 em um navegador moderno. O servidor HTTP permite que a interface carregue os módulos e exemplos.

## Verificar no navegador

1. Selecione `hello.js` e pressione **Rodar**. Confirme que o display mostra `ADV-EMU ok` e que o contador avança.
2. Selecione `keyboard_test.js` e pressione **Rodar**. Pressione Enter fora do editor e confira `enter apertado` no console.
3. Selecione `buttons_test.js` e pressione **Rodar**. Use F1 para acionar G0 e confira a mensagem no console.
4. Selecione `storage_test.js` e pressione **Rodar**. Use **S** e **R** para gravar e ler o valor de teste no armazenamento do navegador.
5. Use **Abrir** para testar um módulo `.js` ou `.mjs`. Para testar um ZIP, use um arquivo com `main.js` e permita o acesso do navegador a `cdnjs.cloudflare.com` para carregar o JSZip 3.10.1.

## Publicar no GitHub Pages

No GitHub, selecione **Settings → Pages → Deploy from a branch** e escolha `main` com a pasta `/ (root)`. A raiz contém o site e seus módulos. A pasta `docs/` contém os guias do projeto.
