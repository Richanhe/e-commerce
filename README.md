# 🛒 E-commerce

Um projeto de e-commerce moderno desenvolvido como uma Prova de Conceito (POC) para um processo seletivo. O projeto foi construído com as mais recentes tecnologias do ecossistema React, incluindo um design premium, tema claro/escuro com suporte nativo ao Tailwind v4, gerenciamento robusto de estado Global e um backend *serverless* completo hospedado no Supabase.

![Screenshot de capa (Opcional)](#)

---

## 🚀 Tecnologias Utilizadas

Este projeto foi construído pensando em extrema performance, tipagem estrita e uma incrível Experiência de Usuário (UX):

- **[React 19](https://react.dev/)**: A mais nova versão da biblioteca para interfaces modernas e rápidas.
- **[Vite 7](https://vitejs.dev/)**: Um *bundler* super-rápido focado na experiência de desenvolvimento (DX).
- **[Tailwind CSS v4](https://tailwindcss.com/)**: O mais recente e eficiente motor CSS utilitário (já utilizando a nova sintaxe de `@theme` e configurações sem a necessidade de um arquivo `tailwind.config.js`).
- **[TypeScript](https://www.typescriptlang.org/)**: Tipagem escalável e manutenível.
- **[Zustand 5](https://zustand-demo.pmnd.rs/)**: Gerenciamento minúsculo, mas formidável de estado global (Tema, Autenticação, Carrinho).
- **[React Router DOM v7](https://reactrouter.com/)**: O padrão para navegação e rotas de aplicações *Single Page*.
- **[Supabase](https://supabase.com/)**: Um BAAS open-source (backend as a service) em cima de Postgres para Banco de Dados, Autenticação e Storage (armazenamento de imagens de produtos).
- **[Sonner](https://sonner.emilkowal.ski/)**: Biblioteca para notificações visuais elegantes e modernas.
- **[Lucide React](https://lucide.dev/)**: Conjunto de ícones premium consistentes.

---

## 💻 Pré-requisitos

Para rodar o projeto localmente é necessário possuir instalado:
- **Node.js** (versão 20 ou superior recomendada)
- **NPM** (ou Yarn, pnpm, bun)

---

## 🛠️ Como rodar o projeto localmente

Siga o passo a passo abaixo para ligar a loja na sua própria máquina e acessar todas as features do banco de dados (o Supabase já foi configurado em nosso ambiente de testes e as chaves estão livres para seu uso!).

**1. Clone o repositório:**
```bash
git clone https://github.com/Seu-Usuario/e-commerce.git
cd e-commerce
```

**2. Instale todas as dependências:**
```bash
npm install
```

**3. Configure as Variáveis de Ambiente:**
Crie um arquivo na raiz do projeto chamado exato `.env.local` e insira as credenciais do Supabase de acesso público. Copie e cole o código abaixo dentro deste arquivo recém criado:

```env
VITE_SUPABASE_URL=https://gqspsrrnjadndlllfggx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdxc3BzcnJuamFkbmRsbGxmZ2d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTg0NTQsImV4cCI6MjA4ODM5NDQ1NH0.8P3X3hI-0YUEsYfrOJ1MQ2_nN0LxPhYOIIGiNZdkF-k
```

> **Aviso:** Estas chaves (`ANON_KEY`) são projetadas para estarem no *client-side*. O nível de segurança dos seus dados ocorre atráves do **RLS (Row Level Security)** diretamente no banco de dados do Supabase.

**4. Inicie o servidor em modo de desenvolvimento:**
```bash
npm run dev
```

E pronto! Basta acessar a URL disponibilizada (geralmente `http://localhost:5173`) no seu navegador e você poderá explorar o sistema.

---

## 🎨 Funcionalidades de Destaque

- **Catálogo de Imagens Vivas**: A listagem de produtos busca descrições e URLs do Banco de Dados em tempo real para compor uma loja atrativa com *Storage Assets* do próprio Supabase.
- **Carrinho de Compras Persistente**: Usando `localStorage` atráves do Zustand, o estado do carrinho é preservado inclusive após o fechamento da guia. 
- **Checkout Seguro Simulador**: O passo de finalização executa funções remotas (*RPC*) simulando transações no banco, incluindo regras duras que descontam o equivalente de estoque apenas quando a compra valida com sucesso no PostgreSQL!
- **Modo Escuro (Dark Mode)**: Comutador Lua/Sol fluído de altíssimo contraste via controle `@custom-variant dark` do **Tailwind v4**, trazendo fundos verdes únicos baseados no ecossistema e persistindo a preferência do usuário sem dor de cabeça.
- **Micro-interações fluidas**: Passar os mouses pelos botões da loja exibe tooltips informativas, notificações do carrinho, entre animações exclusivas como `.hover:scale-105` ou `.active:scale-98` dando mais "peso" físico ao e-commerce de eletrônicos.

--- 

## ⚙️ Scripts Disponíveis

* `npm run dev` - Roda em localhost com *Hot Module Replacement* para dev.
* `npm run build` - Transpila TypeScript (`tsc -b`) e cria a *Production-ready Build*.
* `npm run lint` - Executa a detecção de potenciais descuidos com base nas regras globais do React e JS V9.

Feito com 💚. Divirta-se codando!
