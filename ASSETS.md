# GRAND CRIMINAL 2 — fontes de modelos 3D

Os modelos externos usados no protótipo são carregados como GLB pelo navegador. Todos os modelos listados abaixo são publicados sob CC0 1.0, conforme as páginas de origem.

| Uso | Modelo | Origem |
|---|---|---|
| Fachadas urbanas | Realistic City Building (19.750 triângulos, 3 texturas) | https://mint.gg/free-3d-models/realistic-city-building |
| Personagem base | Realistic Human (19.602 triângulos, 3 texturas) | https://mint.gg/free-3d-models/realistic-human |
| Trânsito | Realistic Modern Car (19.326 triângulos, 3 texturas) | https://mint.gg/free-3d-models/realistic-modern-car |

## Observações técnicas

- Os arquivos GLB são carregados em runtime. É necessária conexão com a internet e que o servidor de origem permita carregamento cross-origin.
- Os modelos de personagem e automóvel estáticos melhoram a aparência, mas não substituem rigs, animações de movimento, rodas articuladas ou física veicular.
- Os modelos procedurais permanecem como fallback se um GLB falhar ao carregar.
- Antes de publicar o jogo, recomenda-se copiar os arquivos GLB para `public/assets/` no próprio repositório, guardar esta licença e testar os tamanhos/LOD para PC e celular.
- A cidade ainda usa colisores aproximados em caixas; eles não são malhas físicas detalhadas.
