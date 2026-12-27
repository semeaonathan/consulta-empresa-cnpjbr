# Consulta de CNPJ

Aplicação web para consultar informações cadastrais de empresas brasileiras a
partir do CNPJ. O projeto foi criado como exercício de aprendizado de React e
TypeScript.

## Funcionalidades

- Formulário para informar o CNPJ.
- Validação local de CNPJ numérico: verifica 14 dígitos, rejeita sequências
  repetidas e confere os dígitos verificadores.
- Consulta à API da ReceitaWS após a validação.
- Exibição de dados da empresa, incluindo razão social, CNPJ, nome fantasia,
  situação e município/UF, quando disponíveis na resposta.
- Indicação de carregamento e mensagens para erros ou respostas inválidas.
- Interface escura, minimalista e responsiva para desktop e dispositivos móveis.

Esta versão aceita somente CNPJs numéricos tradicionais; CNPJs alfanuméricos
não estão contemplados.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- CSS
- Nginx
- Docker e Docker Compose
- API da [ReceitaWS](https://www.receitaws.com.br/)
- ESLint para análise estática do código

## Executar com Docker

É necessário ter Docker Engine e Docker Compose instalados e em execução. Node.js
e npm não precisam estar instalados na máquina: as dependências são instaladas
dentro da etapa de build da imagem.

Na raiz do projeto, execute:

```bash
docker compose up --build -d
```

Abra [http://localhost:8080](http://localhost:8080) no navegador. Para parar e
remover o container, execute:

```bash
docker compose down
```

O primeiro build precisa de acesso à internet para baixar as imagens Docker e
instalar as dependências do projeto. A aplicação também precisa de acesso à
internet para consultar a ReceitaWS.

O `Dockerfile` usa uma etapa Node para compilar o front-end e uma imagem Nginx
menor para servir os arquivos de produção. O Compose publica o serviço na porta
8080 do computador; se essa porta já estiver ocupada, altere o lado esquerdo do
mapeamento `8080:80` em `compose.yaml`.

## Executar em desenvolvimento

Para desenvolver sem Docker, é necessário ter Node.js e npm instalados:

```bash
npm install
npm run dev
```

O Vite mostrará no terminal o endereço local para abrir no navegador.

Comandos adicionais:

```bash
npm run build   # verifica os tipos TypeScript e gera a versão de produção
npm run lint    # executa o ESLint
npm run preview # serve localmente a versão gerada pelo build
```

## Proxy da API

No desenvolvimento, o proxy configurado em `vite.config.ts` encaminha
requisições feitas para `/api/receita/:cnpj` à ReceitaWS.

No container, o Nginx serve a aplicação e encaminha essa mesma rota à API usando
a configuração em `nginx.conf`. Assim, o navegador faz uma chamada à mesma
origem da aplicação, sem chamar a ReceitaWS diretamente.

Os dados são fornecidos pela ReceitaWS e podem estar sujeitos a atualização e
às condições de uso e disponibilidade do serviço.
