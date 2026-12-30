const http = require("http");

const port = process.env.PORT || 3000;

let tarefas = [
  { id: 1, titulo: "Aprender API nativa", feita: false },
  { id: 2, titulo: "Subir no Render gratuito", feita: false },
];
let proximoId = 3;

function enviarJson(res, status, dados) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(dados, null, 2));
}

function lerCorpo(req) {
  return new Promise((resolve) => {
    let corpo = "";
    req.on("data", (parte) => { corpo += parte; });
    req.on("end", () => {
      try { resolve(corpo ? JSON.parse(corpo) : {}); }
      catch { resolve({}); }
    });
  });
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/") {
    return enviarJson(res, 200, {
      mensagem: "API do Ailton funcionando",
      rotas: ["GET /api/status", "GET /api/tarefas", "POST /api/tarefas", "DELETE /api/tarefas/:id", "PUT /api/tarefas/:id"],
    });
  }

  if (req.method === "GET" && url.pathname === "/api/status") {
    return enviarJson(res, 200, { online: true, agora: new Date().toISOString() });
  }

  if (req.method === "GET" && url.pathname === "/api/tarefas") {
    return enviarJson(res, 200, tarefas);
  }

  if (req.method === "POST" && url.pathname === "/api/tarefas") {
    const dados = await lerCorpo(req);
    if (!dados.titulo) {
      return enviarJson(res, 400, { erro: "Envie um titulo para a tarefa" });
    }
    const tarefa = { id: proximoId++, titulo: dados.titulo, feita: false };
    tarefas.push(tarefa);
    return enviarJson(res, 201, tarefa);
  }

  const apagar = url.pathname.match(/^\/api\/tarefas\/(\d+)$/);
  if (req.method === "DELETE" && apagar) {
    const id = Number(apagar[1]);
    const antes = tarefas.length;
    tarefas = tarefas.filter((t) => t.id !== id);
    if (tarefas.length === antes) {
      return enviarJson(res, 404, { erro: "Tarefa nao encontrada" });
    }
    return enviarJson(res, 200, { apagada: id });
  }

  const editar = url.pathname.match(/^\/api\/tarefas\/(\d+)$/);
  if (req.method === "PUT" && editar) {
    const id = Number(editar[1]);
    const tarefa = tarefas.find((t) => t.id === id);
    if (!tarefa) {
      return enviarJson(res, 404, { erro: "Tarefa nao encontrada" });
    }
    const dados = await lerCorpo(req);
    if (!dados.titulo) {
      return enviarJson(res, 400, { erro: "Envie um titulo para a tarefa" });
    }
    tarefa.titulo = dados.titulo;
    return enviarJson(res, 200, tarefa);
  }

  return enviarJson(res, 404, { erro: "Rota nao encontrada" });
});

servidor.listen(port, () => {
  console.log(`API rodando na porta ${port}`);
});
