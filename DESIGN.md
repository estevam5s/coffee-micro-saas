# 🎨 Design System — Côra · Café SaaS

Identidade visual canônica do produto. **Prioridade máxima.** Inspirado na ESTRUTURA do
documento Starbucks (`mqvs359a-DESIGN.md`) — ritmo de blocos, pílulas, sombras whisper-soft,
bandas color-block — mas com **paleta, tipografia e marca 100% próprias da Côra** (já definidas
na landing page original). Todo componente novo deve parecer parte do sistema desde o início.

## Marca & atmosfera
Café artesanal premium: **canvas creme quente**, **caramelo** como cor de ação, **espresso**
para bandas profundas e **ouro** reservado à cerimônia (fidelidade, selos, notas). Serif
editorial nos títulos + sans humanista no corpo. Calor de cafeteria, nunca frio/clínico.

## Tokens (CSS vars em `globals.css`, mapeados no Tailwind)
- **Superfícies:** `--bg #F4EEE2` · `--bg-2 #EFE7D6` · `--surface #FCF9F2` · `--surface-2 #F7F1E5`
- **Tinta:** `--ink #241B14` · `--ink-2` (66%) · `--ink-3` (46%) · `--border #E7DCC9`
- **Bandas:** `--espresso #211913` · `--forest #2C3A30` (verde escuro discreto)
- **Ação:** `--caramel #A4633A` (primária) · `--caramel-d #8B4F2B` (hover)
- **Cerimônia:** `--gold #C2A36B` (fidelidade/selos) — nunca acento genérico
- **Sobre escuro:** `--on-dark #F3EADB` · `--on-dark-2` (72%)
- Modo escuro = "noturno da cafeteria" (superfícies espresso).

## Tipografia
- **Display (títulos):** Cormorant Garamond (serif) — `var(--font-display)` / `.font-display`
- **Corpo:** Manrope — `var(--font-body)`. Tracking levemente negativo (`-0.005em`).

## Forma & elevação
- **Pílula universal** (`rounded-pill` 999px) em todo botão; `active:scale-[0.96]` (micro-interação assinatura).
- **Cards:** raio 16px (`rounded-lg`), `shadow-card` (whisper-soft em camadas). `shadow-lift` p/ destaque, `shadow-fab` p/ FAB.
- **Banding color-block:** seções creme/brancas intercaladas com bandas espresso (`.band-espresso`) — profundidade sem gradiente estrutural.

## Componentes
shadcn/ui adaptado à Côra: Button (variantes primary/ghost/light/gold/soft/destructive),
Input, Card, Dialog, Dropdown, Tabs, Badge (default/gold/success/warning), Switch, Progress,
Avatar, Separator, Sonner. `.kicker` (rótulo caramelo com traço). Placeholders fotográficos
de café (`.ph-espresso/-crema/-latte/-green`).

## Motion & experiência premium
framer-motion (scroll reveal, fade-up), skeleton shimmer, glassmorphism (`.glass` na navbar),
empty states premium. Respeita `prefers-reduced-motion`. Nunca prejudica FPS.

## Do / Don't
- ✅ Canvas creme (não branco puro) · caramelo p/ ação · ouro só p/ fidelidade · pílula + scale(0.96) universal · serif só em títulos.
- ❌ Branco puro de canvas · ouro como acento geral · cantos retos em botões · gradiente estrutural · serif no fluxo operacional do PDV.
