# frontend-eventos — frontend de TESTE do Módulo 2 (Eventos)

> **Versão 1.0.0** · Casa São Domingos Sávio · Projeto PSI
>
> Este frontend serve para **testar a API** (`backend-eventos`) pelo navegador, seguindo os wireframes do Figma e o
> guia de identidade visual. A interface oficial do módulo está sendo feita por outro membro da equipe: use estas telas
> como referência de fluxo e de chamadas à API.

Mesma base do modelo dos professores (`CasaSaoDomingos/frontend-csds`): Next.js 16.4.6, React 19.3, Tailwind 4.3
(com `@tailwindcss/turbopack`), `cacheComponents` e `partialPrefetching` ligados, fonte Plus Jakarta Sans e as cores do
guia em `app/globals.css`.

## Como rodar

Pré-requisitos: Node 24 e o `backend-eventos` rodando em `http://localhost:3002`.

```bash
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:3002
npm run dev                     # http://localhost:3003
```

| Script              | O que faz                                   |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | modo desenvolvimento na porta 3003          |
| `npm run build`     | build de produção (gera `.next/standalone`) |
| `npm start`         | sobe o build na porta 3003                  |
| `npm run lint`      | ESLint (regras do Next + React Compiler)    |
| `npm run typecheck` | confere os tipos sem gerar nada             |
| `npm run format`    | Prettier                                    |

Docker (o `docker-compose.yaml` do backend já tem o serviço `eventos-frontend`, perfil `completo`):

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:3002 -t frontend-eventos .
docker run -p 3003:3003 frontend-eventos
```

## Telas

### Cliente (público, sem login)

| Rota                        | Tela do Figma                     | O que faz                                                                                             |
| --------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/`                         | Eventos abertos                   | cards dos eventos publicados                                                                          |
| `/eventos/[id]` (bazar)     | Bazar Beneficente de Natal        | filtros por categoria e faixa de preço, busca, ordenação, páginas, "Adicionar ao carrinho"            |
| `/eventos/[id]` (apadrinh.) | Escolha um pedido para apadrinhar | abas Disponíveis / Já apadrinhados, busca por tag ou código                                           |
| `/itens/[id]`               | Casaco infantil 8 anos            | carrossel de fotos, Comprar agora, Adicionar ao carrinho, box de retirada                             |
| `/apadrinhamentos/[id]`     | Apadrinhamento · Pedido AP-01     | obras da criança, tags, bilhete, "O que está incluso", Apadrinhar                                     |
| `/carrinho`                 | Carrinho                          | marcar/desmarcar, selecionar todos, remover selecionados, total dinâmico                              |
| `/checkout`                 | Finalizar compra (etapa 2 de 2)   | nome, e-mail, telefone, CPF; retirada na Casa (transporte "em breve")                                 |
| `/pedidos/[token]`          | Pagamento / Pagamento confirmado  | QR Code Pix, copia e cola, contagem de 30 min, "Já paguei, verificar", consulta automática a cada 5 s |

O **carrinho não tem login**: o token dele fica no `localStorage` (`eventos.carrinho.token`). O **pedido** também é
acessado por um token (UUID) na URL — é o link que vai no e-mail.

### Admin (ADMIN e COORDENADOR)

| Rota                                                                      | O que faz                                                                              |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `/admin`                                                                  | Eventos para arrecadação (filtro Todos / Bazar / Apadrinhamento)                       |
| `/admin/eventos/novo`                                                     | Etapas 1 e 2: tipo + dados (o evento nasce como rascunho)                              |
| `/admin/eventos/[id]/editar?etapa=2..4`                                   | Etapa 2 dados · 3 produtos ou pedidos · 4 revisão e publicar                           |
| `/admin/eventos/[id]`                                                     | painel do evento: números, encerrar, cancelar, excluir rascunho                        |
| `/admin/eventos/[id]/itens/novo`, `/admin/itens/[id]`                     | cadastro de produto com até 5 fotos                                                    |
| `/admin/eventos/[id]/apadrinhamentos/novo`, `/admin/apadrinhamentos/[id]` | pedido escolar (sem dados da criança — LGPD), entregar, cancelar                       |
| `/admin/pedidos`, `/admin/pedidos/[id]`                                   | pedidos e pagamentos, histórico de e-mails, consultar Asaas, retirada, reenviar e-mail |

**Login:** o login de verdade é do sistema principal (core). Para testar, o backend roda com `AUTH_MODO=local` e o
painel mostra um seletor de perfil (Administrador, Coordenação, Professor — este último recebe 403, de propósito).
Com `AUTH_MODO=core`, o painel pede o token do login do core. O token fica no `localStorage` (`eventos.admin.token`).

## Prints

A pasta `docs/telas/` tem um print de cada tela, tirados de um teste automático que percorre o fluxo inteiro
(comprar no bazar, apadrinhar, criar e publicar evento, retirada e entrega), e o e-mail de pagamento confirmado.

## Organização

```
app/            telas (App Router). Cada tela é um Client Component ("use client")
components/ui   peças da identidade visual: Botao, Cartao, Campos, Avisos, Carrossel, Etapas, EnvioDeImagens...
components/layout  cabeçalhos (cliente e admin) e o ProvedorCarrinho
services/       uma função por rota da API (api.ts faz o fetch, trata erro e põe o token)
hooks/          useCarregar (carregando/erro) e useCarrinho
types/          formatos das respostas da API (iguais ao contrato OpenAPI do backend)
constants/      rotas das telas e rótulos em português dos enums
lib/            formatação (reais, datas no fuso America/Fortaleza, máscaras de CPF/telefone)
```

Regras que o frontend respeita (quem garante é sempre a API):

- **Dinheiro em centavos**: a API recebe e devolve `4990`; a tela mostra `R$ 49,90`.
- **Datas** no fuso `America/Fortaleza`; os campos de data mandam `AAAA-MM-DD`.
- **O valor do pedido não é enviado**: a API calcula a partir dos itens. O resumo do checkout é só uma prévia.
- **Erros**: a API responde `{ status: "error", message }` e a tela mostra a `message` como está.

## Observações

- Com `cacheComponents` (igual ao modelo), telas que leem a URL precisam de `<Suspense>`; o `app/layout.tsx` já envolve
  todas as telas.
- O Next 16 mantém a tela anterior escondida na memória ao navegar (para o botão voltar ficar instantâneo). Em testes
  automatizados, procure elementos **visíveis**.
