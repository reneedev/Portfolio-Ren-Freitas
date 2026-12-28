# Renê Freitas — Portfolio

Primeira versão independente do portfólio, construída com React + Vite + TypeScript.

## Requisitos
- Node.js 20 ou superior
- npm

## Instalação
```bash
npm install
npm run dev
```
Abra o endereço local indicado pelo Vite (normalmente http://localhost:5173).

## Build de produção
```bash
npm run build
npm run preview
```

## Como adicionar fotos (jeito mais fácil)
1. Coloque as fotos novas, com qualquer nome (`IMG_0001.jpg`, `Moda Azul.png`...), na pasta `novas-fotos/`.
2. No terminal, dentro do projeto, rode:
   ```bash
   npm run fotos
   ```
3. O script converte para `.webp` (lado maior 2200 px, qualidade 82), renomeia na sequência (`07-...`, `08-...`) e move para `src/photos/`. Os originais ficam em `novas-fotos/processadas/`.

Para dar o mesmo nome a todas de uma vez: `npm run fotos -- --nome=moda-azul`.
Nomes genéricos de câmera (IMG_, DSC_, PXL_...) viram `foto`; nomes descritivos são mantidos (`Moda Azul.png` vira `moda-azul`).

## Como funciona a pasta de fotos
O site lê tudo que está em `src/photos/` automaticamente (carrossel e grade). Você também pode colocar arquivos direto lá, sem o script.

- **Ordem:** segue o nome do arquivo (`01-`, `02-`, `10-`...).
- **Legenda:** vem do nome do arquivo (`07-moda-azul.webp` vira "Moda azul").
- **Legenda e texto alternativo personalizados (opcional):** edite `src/photos/info.json`:
  ```json
  "07-moda-azul.webp": { "alt": "Descrição da imagem", "caption": "Moda / Azul" }
  ```
- **Remover:** apague o arquivo de `src/photos/`.
- A grade repete o layout a cada 4 fotos. Com mais de 12 fotos, os pontinhos do carrossel somem e fica só o contador.

## Comportamento do carrossel
- Avança automaticamente a cada 3 segundos.
- Transição fade de 950 ms.
- Pausa quando o cursor está sobre a área no desktop.
- Indicadores permitem selecionar uma imagem manualmente.
- As imagens usam `object-fit: contain` para evitar cortes.

## Próximas etapas
- Revisar dimensões do hero com o navegador real.
- Refinar a versão mobile.
- Desenvolver páginas individuais para cada série.
- Adicionar links reais de redes sociais e e-mail.
- Configurar domínio e hospedagem.
