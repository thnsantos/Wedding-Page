# Ana Carolina & Thiago

Site de casamento em Next.js, com visual toscano/Toile de Jouy e base preparada para Supabase.

## Executar localmente

1. Instale Node.js 20.19+ (LTS recomendado).
2. Copie `.env.example` para `.env.local` e inclua as credenciais do Supabase quando disponíveis.
3. Execute `npm install` e `npm run dev`.
4. Acesse `http://localhost:3000`.

Sem as variáveis do Supabase, o projeto opera em **modo demonstração**: os formulários validam dados, mas não persistem nada.

## Supabase

1. Crie um projeto Supabase e preencha as variáveis de `.env.local`.
2. Execute `supabase/migrations/202612190001_initial_schema.sql` no SQL Editor ou pelo CLI.
3. Configure um usuário administrador no Supabase Auth antes de liberar `/admin`.
4. Implemente as Server Actions/RPCs com `reserve_gift`, usando a service role somente no servidor.

Detalhes em `docs/database.md` e `docs/architecture.md`.

## Comandos

- `npm run dev` — desenvolvimento
- `npm run lint` — checagem estática
- `npm run build` — build de produção

## Estado atual

As páginas públicas, os componentes compartilhados, o modo demonstração, validação de entrada e a migration base estão prontos. A persistência real, autenticação administrativa e listagens públicas serão ativadas somente após a configuração das credenciais.
