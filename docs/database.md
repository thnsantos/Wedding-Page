# Banco de dados

A migration inicial contém `events`, `guests`, `rsvps`, `gift_categories`, `gifts`, `gift_reservations`, `messages` e `site_settings`.

Todas as tabelas usam RLS. Dados públicos limitam-se a eventos, categorias, presentes ativos e mensagens aprovadas. Convidados, confirmações, reservas e mensagens pendentes não têm política de leitura anônima.

## Reservas

`reserve_gift` adquire um advisory lock por presente, calcula a disponibilidade considerando reservas ainda válidas e cria a reserva com expiração de 48 horas. Chamadas devem ocorrer somente no servidor e o fluxo de pagamento externo não muda o status para pagamento verificado: `purchase_reported` significa apenas que o convidado informou a compra.

Antes da produção, adicionar trigger de `updated_at`, papéis administrativos, views públicas com mínimo de campos e limpeza agendada de reservas expiradas.
