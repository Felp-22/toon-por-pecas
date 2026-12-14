# Armadilhas técnicas

Problemas que já custaram tempo, com a correção. Número entre colchetes = insight de origem.

- [I-02] Módulos ES do three.js: os addons importam `'three'`, então a página precisa de `<script type="importmap">` apontando `three` para `./node_modules/three/build/three.module.js`.
- [I-02] Filmar a página: relógio controlado por `window.frame(t)`, que desenha e devolve um JPEG (qualidade 0,92) para o ffmpeg por `image2pipe`; nunca gravar a tela em tempo real.
