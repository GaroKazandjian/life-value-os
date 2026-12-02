# Life Value OS

Transformando tempo de vida em dinheiro. App React (Vite) de consciência financeira, em PT/EN/ES, com tema claro e escuro.

Grátis e sem limite para quem usa: todos os cálculos e análises rodam no navegador.

## Rodar localmente

```bash
npm install
npm run dev
```

## Assistentes de análise

Cada módulo tem um assistente com duas camadas:

1. **Análise automática** (`src/localInsights.js`): calculada no próprio navegador, sem API, sem custo e sem limite. É sempre a garantia.
2. **Análise com IA** (opcional): se a variável `ANTHROPIC_API_KEY` estiver configurada no Vercel, o app pede uma análise ao Claude via `/api/claude`. Se a IA não estiver configurada, falhar ou atingir o limite anti-robô, o usuário recebe a análise automática, nunca um erro.

O selo no topo de cada resultado mostra qual das duas foi usada.

Sem a chave configurada, o app inteiro funciona de graça, sem custo para ninguém.

### Se ativar a IA

O custo de cada análise com IA é cobrado na conta da Anthropic dona da chave. Proteções da função `/api/claude`:

- A chave fica só no servidor.
- Os prompts são montados no servidor a partir de modelos fixos; o navegador envia só números e nomes curtos, então a função não serve como acesso livre ao Claude.
- Modelo e limite de tokens fixos; listas limitadas a 12 itens; nomes cortados e tratados como dados.
- Chamadas de outros sites são bloqueadas; cada IP tem até 15 análises com IA por minuto (acima disso o usuário recebe a análise automática).
- Recomendado: limite de gastos na conta da Anthropic e regra de rate limit no Vercel Firewall para `/api/claude`.
