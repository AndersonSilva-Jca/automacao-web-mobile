const fs = require("fs");
const path = require("path");
const https = require("https");
const xml2js = require("xml2js");

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
const REPORT_FOLDER = process.env.REPORT_FOLDER;
const BRANCH = process.env.GITHUB_REF_NAME || "main";
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");

if (!REPORT_FOLDER) {
  console.error("❌ REPORT_FOLDER não definida. Abortando para não misturar relatórios.");
  process.exit(1);
}

function enviarParaAppsScript(payload) {
  return new Promise((resolve, reject) => {
    const dados = JSON.stringify(payload);
    const url = new URL(APPS_SCRIPT_URL);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(dados) },
      },
      (res) => {
        let corpo = "";
        res.on("data", (c) => (corpo += c));
        res.on("end", () => resolve(corpo));
      },
    );
    req.on("error", reject);
    req.write(dados);
    req.end();
  });
}

function listarScreenshots(dir) {
  if (!fs.existsSync(dir)) return [];
  const resultados = [];
  function percorrer(atual) {
    for (const entry of fs.readdirSync(atual, { withFileTypes: true })) {
      const fullPath = path.join(atual, entry.name);
      if (entry.isDirectory()) percorrer(fullPath);
      else if (entry.name.toLowerCase().endsWith(".png")) {
        resultados.push({
          name: entry.name,
          relPath: path.relative(dir, fullPath).split(path.sep).join("/"),
          mtime: fs.statSync(fullPath).mtimeMs,
        });
      }
    }
  }
  percorrer(dir);
  return resultados.sort((a, b) => b.mtime - a.mtime);
}

function encontrarPrint(nomeTeste, screenshots) {
  if (!screenshots.length) return null;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const alvo = norm(nomeTeste);
  return screenshots.find((s) => norm(s.relPath).includes(alvo) || norm(s.name).includes(alvo)) || screenshots[0];
}

function montarPayload(label, total, passou, falhou, duracao, falhas) {
  return {
    run_id: `${RUN_ID}`,
    marca: label,
    plataforma: "mobile",
    data_hora: new Date().toISOString(),
    total_testes: total,
    total_passou: passou,
    total_falhou: falhou,
    duracao_seg: duracao,
    branch: BRANCH,
    url_mochawesome: falhou > 0 ? `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/index.html` : "",
    falhas,
  };
}

async function enviar(label, payload) {
  try {
    const resposta = await enviarParaAppsScript(payload);
    console.log(`${payload.total_falhou > 0 ? "⚠️" : "✅"} [${label}] enviado (passou:${payload.total_passou} falhou:${payload.total_falhou}) ->`, resposta);
  } catch (err) {
    console.error(`❌ [${label}] falhou ao enviar:`, err.message);
  }
}

// Usado quando não existe XML válido: o device caiu antes de o teste terminar.
// Sem isso, a marca sumia do dashboard e a falha não contava.
function payloadInfra(label, motivo) {
  const link = `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/index.html`;
  return montarPayload(label, 1, 0, 1, 0, [
    {
      nome_teste: `${label} - execução`,
      mensagem_erro: `⚡ INFRA: ${motivo}`,
      url_print_tentativa1: link,
      url_print_tentativa2: "",
      url_print_tentativa3: "",
    },
  ]);
}

async function processarMarca(appSlug, appDir) {
  const labelFile = path.join(appDir, "marca_label.txt");
  const label = fs.existsSync(labelFile) ? fs.readFileSync(labelFile, "utf-8").trim() : `(APP) ${appSlug}`;
  const outputXml = path.join(appDir, "output.xml");
  const baseUrl = `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/${appSlug}`;

  if (!fs.existsSync(outputXml)) {
    await enviar(label, payloadInfra(label, "output.xml não foi gerado (device caiu antes de concluir o teste)"));
    return;
  }

  let parsed;
  try {
    const parser = new xml2js.Parser();
    parsed = await parser.parseStringPromise(fs.readFileSync(outputXml, "utf-8"));
  } catch (err) {
    await enviar(label, payloadInfra(label, `output.xml corrompido (${err.message})`));
    return;
  }

  let suites = [];
  if (parsed.testsuites?.testsuite) suites = [].concat(parsed.testsuites.testsuite);
  else if (parsed.testsuite) suites = [].concat(parsed.testsuite);

  const screenshots = listarScreenshots(appDir);
  let total = 0,
    passou = 0,
    falhou = 0,
    duracao = 0;
  const falhas = [];

  for (const suite of suites) {
    for (const tc of [].concat(suite.testcase || [])) {
      const nomeTeste = tc.$?.name || suite.$?.name || "Maestro Flow";
      total += 1;
      duracao += Math.round(parseFloat(tc.$?.time || "0"));

      const failureNode = tc.failure || tc.error;
      if (!failureNode) {
        passou += 1;
        continue;
      }
      falhou += 1;
      const failItem = Array.isArray(failureNode) ? failureNode[0] : failureNode;
      const msg = (typeof failItem === "string" ? failItem : failItem._ || failItem.$?.message) || "Falha na execução do fluxo Maestro";

      const print = encontrarPrint(nomeTeste, screenshots);
      const caminho = print ? print.relPath.split("/").map(encodeURIComponent).join("/") : "";
      const urlAnexo = caminho ? `${baseUrl}/${caminho}` : `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/index.html`;

      falhas.push({
        nome_teste: `${label} - ${nomeTeste}`,
        mensagem_erro: msg.replace(/\n/g, " ").replace(/\r/g, "").trim(),
        url_print_tentativa1: urlAnexo,
        url_print_tentativa2: "",
        url_print_tentativa3: "",
      });
    }
  }

  await enviar(label, montarPayload(label, total, passou, falhou, duracao || 30, falhas));
}

async function main() {
  if (!APPS_SCRIPT_URL) {
    console.error("❌ APPS_SCRIPT_URL não configurada. Abortando envio.");
    process.exit(1);
  }
  const baseDir = "upload";
  const marcas = fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  for (const appSlug of marcas) {
    await processarMarca(appSlug, path.join(baseDir, appSlug));
  }
}

main();
