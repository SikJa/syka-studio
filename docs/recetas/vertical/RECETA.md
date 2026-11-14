# Receta de fábrica: video vertical

Un video de 15 a 90 s en 9:16 para TikTok, Reels o Shorts: gancho en el primer
segundo, subtítulos grandes y ritmo rápido.

Se usa con `syka_receta action:usar slug:vertical`, que arma en `00 Plan` los documentos que el agente completa y cambia a su manera: `BRIEF.md`, y `SPEC.md`
(gancho, desarrollo, remate y cierre).

La receta define una **zona segura**: de 168 a 1330 px de alto, y libres el 6 %
de la izquierda y el 15 % de la derecha, donde la app pone sus botones y su
texto. El gate marca todo texto que quede fuera: arriba o abajo es un error; a
los costados, un aviso. Las reglas
completas están en `receta.json`.
