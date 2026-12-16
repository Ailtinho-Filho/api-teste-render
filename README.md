# API de teste do Ailton

API nativa em Node.js, sem framework, para aprender e hospedar no Render gratuito.

## Rotas
- GET / — mensagem inicial e lista de rotas
- GET /api/status — status online com data e hora
- GET /api/tarefas — lista as tarefas
- POST /api/tarefas — cria tarefa, corpo: { "titulo": "minha tarefa" }
- DELETE /api/tarefas/:id — apaga uma tarefa

## Rodar local
node server.js
