# Arquitetura

O App Router concentra rotas em `src/app`. Componentes compartilhados ficam em `src/components`, conteúdo editável em `src/lib/site-content.ts`, validações Zod em `src/lib/validations.ts` e endpoints de escrita em `src/app/api`.

As imagens oficiais são mantidas em `public/images`. Os tokens de identidade visual residem em `src/app/globals.css`: não espalhe códigos de cor arbitrários pelos componentes.

## Fluxo de dados futuro

Formulário público → validação Zod no servidor → rate limit → Supabase RPC/insert por service role → resposta mínima. Leituras públicas devem usar views ou consultas com seleção explícita; nunca `select *` em convidados ou reservas.

`/admin` não está no menu público e exige sessão Supabase Auth + `app_metadata.role === "admin"` no servidor. Esse campo deve ser definido somente com a service role ou pelo painel do Supabase; nunca via metadados editáveis pelo usuário.
