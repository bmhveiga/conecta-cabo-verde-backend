# Development 11 — Aulas e Atividades Recorrentes

Aulas regulares (dança, desporto, explicações, música, oficinas e outras) são distintas de negócios, classificados, experiências pontuais, eventos e cursos gravados. A publicação é gratuita; o instrutor e o participante combinam diretamente inscrições e pagamentos externos. Não existem reservas, cobrança, comissões, controlo de presença ou streaming.

## Ativação e demo

- `CONECTA_ACTIVITIES_MODE=hidden` (predefinição de produção) ou `functional` no backend.
- START-DEMO.cmd ativa o módulo. O perfil Spring `demo` cria 30 atividades identificadas como fictícias, sem contactos reais, reutilizando fotografias de demonstração.
- O superadministrador pode alterar o estado em Administração → Módulos; o bloqueio de emergência existente aceita o ID `atividades`. A API continua a aplicar o estado, mesmo quando se tenta aceder diretamente a um URL.
- Rotas: /atividades, /atividades?view=agenda, /atividades/{id}, /atividades/publicar, Área pessoal e Administração.
- Os módulos futuros mantêm os seus estados e não são implementados aqui.

## Dados e recorrência

Tabelas aditivas geradas pelo mecanismo Hibernate schema-update já usado no projeto: activities, activity_rules, activity_exceptions, activity_contacts, activity_photos, activity_categories, activity_subcategories, activity_favorites, activity_reports. Nenhum registo existente é alterado pela criação do esquema; faça backup antes de atualizar uma instalação. Não há geração infinita de sessões: regras semanais são expandidas, no fuso IANA da atividade, para intervalos de até 32 dias, com exceções de cancelamento ou mudança de hora. Horários inexistentes durante mudanças de hora são omitidos; horas ambíguas usam o primeiro offset válido. Sessões e capacidade são informativas, não representam reservas. Preços são indicativos na moeda local, não convertidos.
- Utilizador comum cria rascunho sem negócio obrigatório; associado opcionalmente a negócio aprovado que lhe pertence.
- Publicação requer contacto e aprovação de moderador. Alterações de dados e novas fotos regressam à análise. Pausa, rejeição, arquivo e bloqueio de moderação retiram o item público; arquivo elimina fotos. Remoção de conta limpa contactos e fotos.
- Imagens: armazenamento e otimização reutilizados, limite 10 fotografias, ordenação com primeira como capa.
- Mapa mostra localidade aproximada para atividades presenciais/híbridas; as exclusivamente online não têm marcador. A pesquisa e listagem pública aplicam o mesmo filtro de visibilidade.
- Limite de pesquisa: 2.000 candidatos, resultado indica truncagem. Agenda paginada até 200 atividades. As categorias e subcategorias são editáveis por administradores.

## API

Base /api/atividades: GET catalog, GET listings (q, categoryId, subcategory, context, country, region, city, locality, format, groupType, level, priceMode, max, weekday, time, from, to, size, page), GET listings/{id}, GET listings/{id}/images/{photo}[/thumbnail]; GET/POST mine, GET/PUT mine/{id}, PUT mine/{id}/action (publish/pause/archive), POST mine/{id}/images, DELETE mine/{id}/images/{photo}, PUT mine/{id}/images/order, GET favorites, PUT/DELETE favorites/{id}, POST listings/{id}/reports. Sessão obrigatória para gestão, favoritos e denúncias.
Base /api/admin/activities: GET (listagem), PUT {id}/status, GET/PUT catalog, GET reports, PUT reports/{id}, GET stats. Funções de administração e moderação existentes; alteração de modo por superadministrador via /api/admin/modules/atividades.

## Verificação

`mvn test` executa testes JUnit incluindo ActivityTests; `npm ci --prefix frontend`, `npm run build --prefix frontend`, `cd frontend && node --experimental-strip-types --test scripts/*.test.mjs`. O workflow de CI executa também activity-flow.mjs contra demo conectado, com registo, publicação, aprovação, favoritos e pausa. Use START-DEMO.cmd no Windows para explorar agenda, pesquisa, filtro, mapa e painel.
