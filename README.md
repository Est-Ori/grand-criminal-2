# GRAND CRIMINAL 2

**Alameda City** é a nova cidade aberta de GRAND CRIMINAL 2, uma sequência independente feita com Three.js e Vite para computador e celular.

## Rodar no GitHub Codespaces

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Abra a porta **5173** no painel *Ports* do Codespaces.

Para validar a versão de produção:

```bash
npm run build
npm run preview -- --host 0.0.0.0
```

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Movimentar | WASD | Direcional na tela |
| Olhar | Mouse | Arrastar o lado direito |
| Interagir / entrar / sair | E | Botão E |
| Correr | Shift | RUN |
| Frear | Espaço | Botão ■ |
| Trocar câmera | V | CAM |
| Buzina (em veículo) | H | BUZINA |
| Sirene de emergência (veículos de serviço) | G | SIRENE |
| Pausar | Esc | Botão Ⅱ |

Nos veículos, W/S aceleram e dão ré; A/D esterçam. A câmera pode ser alternada entre primeira e terceira pessoa.

## Sistemas do jogo

- Cidade em malha urbana com zonas comerciais, residenciais, industriais e prédios públicos, fachadas com janelas iluminadas à noite.
- Ciclo de dia e noite com relógio no HUD, iluminação dinâmica, céu HDR, materiais PBR e períodos de chuva com asfalto molhado.
- Carros, táxis, SUVs, hatches, picapes, vans, motocicletas, ônibus e veículos de serviço, com ocupantes sentados e passageiros no ônibus.
- Trânsito com faixas, semáforos, frenagem, colisões e consulta de linhas nos pontos de ônibus.
- Pedestres e personagens da história com modelos rigados, ciclos de animação e rotas de caminhada nas calçadas.
- Mercado, oficina, ateliê e posto com interiores e serviços.
- Hospital, prefeitura, quartel e delegacia com interiores acessíveis e funcionários.
- Campanha principal com quatro capítulos e quatro atividades opcionais repetíveis: inspeção de serviços públicos ($650), conferência de transporte ($850), objetos perdidos ($500) e inspeção preventiva de hidrantes ($700), com marcadores, recompensas e salvamento automático.
- Minimap com objetivo, comércio, hospital, prefeitura, quartel, delegacia, pontos de ônibus e veículos próximos.
- HUD veicular com velocidade, marcha, combustível e condição mecânica; buzina por H no PC e botão contextual no celular; colisões reduzem o desempenho até a revisão na oficina.
- Opções de qualidade gráfica, volume e idioma (português, inglês e espanhol).

O progresso é salvo neste navegador. O jogo carrega modelos e materiais externos quando há conexão; modelos alternativos permanecem disponíveis quando um recurso externo falha.

## Tecnologia e escopo

O projeto usa Three.js, GLTFLoader, MeshoptDecoder, KTX2Loader e Web Audio. As colisões são aproximações geométricas e a direção dos veículos usa um modelo cinemático; ainda não é uma simulação completa de suspensão, pneus, deformação ou navegação urbana autônoma. A qualidade final dos modelos externos depende de disponibilidade, CORS e desempenho do dispositivo.
