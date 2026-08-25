# Clube do Livro — Painel de Gestão

Sistema web interno de gestão de assinantes para clube do livro de uma editora.

## ✨ Telas
1. Login (e-mail/senha via Supabase Auth)
2. Dashboard — total de assinantes ativos, pendentes, cancelados, receita prevista
3. Lista de participantes — tabela com busca, filtro, status
4. Detalhe/edição — dados, histórico de pagamentos, isenção, cupom
5. Cadastro de novo participante
6. Configurações — nome do clube, valor da mensalidade

## 🛠️ Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Postgres + Auth) — schema SQL incluído em `supabase/schema.sql`
- API Routes para webhook de pagamento

## 📋 Integração de pagamento (preparada, não implementada)
- `src/app/api/webhooks/pagamento/route.ts` — handler com TODO comentado
- `src/lib/pagamentos.ts` — stubs `criarAssinatura()`, `cancelarAssinatura()`, `aplicarCupom()`
- Variáveis de ambiente: `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_PUBLIC_KEY` (ou Stripe)
- Dados mockados para demonstração visual

## 🚀 Deploy
1. Push para GitHub
2. Conectar repo no Vercel
3. Criar projeto no Supabase e executar `supabase/schema.sql`
4. Configurar variáveis de ambiente no Vercel

## 👨‍💻 Desenvolvido por NATSKY
[github.com/Kronos1027](https://github.com/Kronos1027) · [Portfólio](https://kronos1027.github.io/portifolio/)
