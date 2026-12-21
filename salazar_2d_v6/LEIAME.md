# Salazar 2D (ESTILO_V6), motor da linha Quem manda (cópia)

Código do vídeo heroi_08_salazar refeito só em 2D, sobre a cópia do motor Quem manda (base Pinochet do vilaoxvilao).
A pasta de trabalho é `C:\Trabalho\producao-nullnuclear\2d_salazar` (com fonts/, sons/ e node_modules, que não vão para o git).

- `pecas_salazar.js`, `planos_a/b/c.js`, `elenco.js`, `tempos.js`: o que é do Salazar (37 planos).
- `mix2.py`: roleta em laço sem buraco e `--trilha-ini` (no gancho só o som da roleta).
- `noite_2d.py`: render noturno pelas vagas 2/3 (Shared/render/trava.py), mix, junção h264_nvenc -cq 21, md5, picote e conferência.
- `conferir_2d.py`: folha de quadros (2 por plano), trava x nome, tabela narração → ação e auditoria.
