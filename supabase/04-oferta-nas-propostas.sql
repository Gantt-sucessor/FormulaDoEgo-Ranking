-- Rode DEPOIS do 03. Guarda quanto cada time oferece (em $) numa proposta. Pode rodar mais de uma vez.
alter table public.propostas add column if not exists oferta_a bigint not null default 0 check (oferta_a >= 0);
alter table public.propostas add column if not exists oferta_b bigint not null default 0 check (oferta_b >= 0);
