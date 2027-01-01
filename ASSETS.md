# GRAND CRIMINAL 2 — modelos 3D e superfícies

Os modelos são carregados como GLB e as superfícies PBR como KTX2 pelo navegador. Os recursos listados abaixo são publicados sob CC0 1.0 nas páginas da coleção Tevy.

## Personagens

| Uso | Modelo | Recursos |
|---|---|---|
| Protagonista | Casual Walker | Rig humanoide de 56 ossos; animações idle, walk, wave e look-around |
| Personagens da história e pedestres | Hiker e Road Worker | Personagens rigados com animações |

## Cidade e trânsito

| Uso | Modelo | Dimensões aproximadas |
|---|---|---:|
| Torres comerciais | Office Tower | 46,6 × 70,9 × 29,3 m |
| Edifícios residenciais | Korean Apartment Tower | 42,24 × 63,2 × 18,5 m |
| Edifícios estreitos | Pencil Building | 8,24 × 36,45 × 13,81 m |
| Mercado | Supermarket Shell | Ajustado ao lote da loja |
| Carros | Family Sedan e City Taxi | Sedã: 2,1 × 1,45 × 4,91 m |
| Picape | Pickup Truck | 1,9 × 1,82 × 5,3 m |
| Motocicleta | Sport Motorcycle | 0,7 × 1,09 × 2,05 m |
| Ônibus urbano | Low-Floor City Bus | 2,89 × 3,1 × 12,4 m |
| Luminárias viárias | City Street Lamp | 0,47 × 9,12 × 3,42 m |
| Semáforos de pedestres | Traffic Light | 0,58 × 3,51 × 0,73 m |
| Abrigo de ônibus | Glass Bus Shelter | 4,64 × 2,5 × 1,66 m |
| Bancos, jardineiras e hidrantes | Park Bench, Concrete Planter e Fire Hydrant | Modelos CC0 LOD2 |

Páginas de origem: https://tevy.dev/models/casual-walker · https://tevy.dev/models/hiker · https://tevy.dev/models/road-worker · https://tevy.dev/models/office-tower · https://tevy.dev/models/korean-apartment-tower · https://tevy.dev/models/pencil-building · https://tevy.dev/models/supermarket-shell · https://tevy.dev/models/family-sedan · https://tevy.dev/models/city-taxi · https://tevy.dev/models/pickup-truck · https://tevy.dev/models/sport-motorcycle · https://tevy.dev/models/city-bus · https://tevy.dev/models/city-street-lamp · https://tevy.dev/models/traffic-light · https://tevy.dev/models/glass-bus-shelter · https://tevy.dev/models/park-bench · https://tevy.dev/models/concrete-planter · https://tevy.dev/models/fire-hydrant

## Materiais PBR

- Worn Asphalt: asfalto de vias, repetição real de 4 m.
- Concrete Paving Slabs: calçadas, repetição real de 2 m.
- Worn Concrete: base urbana, repetição real de 2 m.
- Green Runoff Turf: áreas verdes do parque, não o terreno da cidade.

Páginas de origem: https://tevy.dev/materials/asphalt · https://tevy.dev/materials/paving-slabs · https://tevy.dev/materials/worn-concrete · https://tevy.dev/materials/runoff-turf

## Carregamento e desempenho

- O GLTFLoader usa MeshoptDecoder e KTX2Loader, necessários para os modelos e texturas comprimidos.
- Os modelos escolhem LODs diferentes para computador e celular; fachadas e marcações de rua usam InstancedMesh quando há repetição.
- Os GLBs e mapas KTX2 são carregados de tevy.dev; a conexão com a internet é necessária. Se um modelo falhar, ficam os modelos alternativos do jogo.
- O build do projeto é verificado pelo GitHub Actions.

## Estado real das simulações

- A direção usa um modelo cinemático de bicicleta com aceleração progressiva, marcha à ré, frenagem e direção dependente da velocidade; não é ainda uma simulação completa de suspensão e pneus.
- As colisões de pedestres, prédios e veículos usam círculos e caixas orientadas (OBB/SAT), não corpos rígidos com deformação.
- O trânsito segue rotas em faixas e reduz a velocidade diante de obstáculos; ainda não é uma simulação completa de regras, semáforos ou navegação urbana.
- O áudio de motor, passos e ambiente é sintetizado via Web Audio, não gravações de estúdio.
- Lojas, compras, oficina e duas sequências iniciais de missões estão implementadas; sistemas de conteúdo maiores ainda precisam ser desenvolvidos.
