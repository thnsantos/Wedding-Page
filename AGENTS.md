# Orientações do projeto

- Preserve a identidade visual: marfim, verde oliva, ilustrações botânicas e bastante respiro.
- Nunca inclua endereço, horário ou história pessoal sem conteúdo fornecido pelos noivos.
- Não exponha `SUPABASE_SERVICE_ROLE_KEY`, dados de convidados, reservas nem mensagens pendentes ao cliente.
- Todo formulário deve validar no servidor e ser protegido contra spam/rate limiting antes de persistir.
- Mudanças no banco exigem uma migration nova; nunca altere uma migration aplicada.
- Reserve presentes exclusivamente pela função transacional `reserve_gift`.
