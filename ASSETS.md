# GRAND CRIMINAL 2 — modelos e limitações técnicas

Os modelos externos são carregados como GLB pelo navegador. As páginas da coleção Tevy identificam os modelos listados abaixo como **CC0 1.0**. As versões LOD são selecionadas para equilibrar detalhe e desempenho.

| Uso no jogo | Modelo | Página de origem |
|---|---|---|
| Protagonista | Casual Walker — rig humanoide de 56 ossos, idle/walk/wave/look_around | https://tevy.dev/models/casual-walker |
| Personagens da história e pedestres | Hiker — rig humanoide de 56 ossos; Road Worker — rig humanoide de 56 ossos | https://tevy.dev/models/hiker · https://tevy.dev/models/road-worker |
| Prédios altos | Office Tower | https://tevy.dev/models/office-tower |
| Prédios estreitos | Pencil Building | https://tevy.dev/models/pencil-building |
| Mercado | Supermarket Building | https://tevy.dev/models/supermarket-shell |
| Carros | Family Sedan e City Taxi | https://tevy.dev/models/family-sedan · https://tevy.dev/models/city-taxi |
| Moto | Sport Motorcycle | https://tevy.dev/models/sport-motorcycle |

## Carregamento

- Os GLBs são carregados em runtime; é necessária conexão com a internet e permissão CORS dos servidores de origem.
- Se um modelo não carregar, o jogo mantém os modelos procedurais de fallback.
- Os personagens principais usam versões de maior detalhe em computadores; os modelos de pedestres e as versões móveis usam LODs reduzidos.
- As dimensões dos modelos de prédios e veículos são normalizadas para o espaço da cidade.

## Limitações honestas desta versão

- A colisão usa volumes aproximados (caixas e círculos), não simulação física completa por malhas.
- O trânsito segue rotas simples em faixas. Os motoristas aparecem sentados nos veículos, mas ainda não há sistema avançado de tráfego, regras de cruzamento ou navegação dinâmica.
- Os efeitos de motor, ambiente e passos são gerados pelo Web Audio; ainda não são gravações de áudio de estúdio.
- O interior e as compras das três lojas são funcionais, mas o catálogo e as atividades ainda são pequenos.
- Antes de publicar, recomenda-se hospedar os GLBs em `public/assets/` no próprio repositório para reduzir a dependência de serviços externos e testar PC e celular.
