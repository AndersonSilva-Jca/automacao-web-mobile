const fs = require("fs");
const path = require("path");
const https = require("https");
const xml2js = require("xml2js");

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
const RUN_NUMBER = process.env.GITHUB_RUN_NUMBER || "0";
const REPORT_FOLDER = process.env.REPORT_FOLDER; // ex: mobile-wemobi-1001-123456789
if (!REPORT_FOLDER) {
  console.error("❌ REPORT_FOLDER não definida. Abortando para não misturar relatórios.");
  process.exit(1);
}
const BRANCH = process.env.GITHUB_REF_NAME || "main";
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");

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

function listarScreenshotsLocal(dir) {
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

function encontrarScreenshotParaTeste(nomeTeste, screenshots) {
  if (!screenshots.length) return null;
  const nomeNorm = nomeTeste.toLowerCase().replace(/[^a-z0-9]/g, "");
  return (
    screenshots.find(
      (s) =>
        s.relPath
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .includes(nomeNorm) ||
        s.name
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .includes(nomeNorm),
    ) || screenshots[0]
  );
}

async function processarMarca(appSlug, appDir) {
  const labelFile = path.join(appDir, ".marca_label");
  const label = fs.existsSync(labelFile) ? fs.readFileSync(labelFile, "utf-8").trim() : `(APP) ${appSlug}`;

  const outputXml = path.join(appDir, "output.xml");
  if (!fs.existsSync(outputXml)) {
    console.error(`⚠️ [${label}] output.xml não encontrado, pulando.`);
    return;
  }

  const parser = new xml2js.Parser();
  const parsed = await parser.parseStringPromise(fs.readFileSync(outputXml, "utf-8"));

  let suites = [];
  if (parsed.testsuites?.testsuite) suites = [].concat(parsed.testsuites.testsuite);
  else if (parsed.testsuite) suites = [].concat(parsed.testsuite);

  const screenshots = listarScreenshotsLocal(appDir);
  const baseUrlR2 = `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/${appSlug}`;

  let total = 0,
    passou = 0,
    falhou = 0,
    duracao = 0;
  const falhas = [];

  for (const suite of suites) {
    const testcases = suite.testcase ? [].concat(suite.testcase) : [];
    for (const tc of testcases) {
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
      const msgBruta = (typeof failItem === "string" ? failItem : failItem._ || failItem.$?.message) || "Falha na execução do fluxo Maestro";

      const print = encontrarScreenshotParaTeste(nomeTeste, screenshots);
      const caminho = print ? print.relPath.split("/").map(encodeURIComponent).join("/") : "";
      const urlAnexo = caminho ? `${baseUrlR2}/${caminho}` : `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/index.html`;

      falhas.push({
        nome_teste: `${label} - ${nomeTeste}`,
        mensagem_erro: msgBruta.replace(/\n/g, " ").replace(/\r/g, "").trim(),
        url_print_tentativa1: urlAnexo,
        url_print_tentativa2: "",
        url_print_tentativa3: "",
      });
    }
  }

  const payload = {
    run_id: `${RUN_ID}`,
    marca: label,
    plataforma: "mobile",
    data_hora: new Date().toISOString(),
    total_testes: total,
    total_passou: passou,
    total_falhou: falhou,
    duracao_seg: duracao || 30,
    branch: BRANCH,
    url_mochawesome: falhou > 0 ? `${R2_PUBLIC_URL}/reports/${REPORT_FOLDER}/index.html` : "",
    falhas,
  };

  try {
    const resposta = await enviarParaAppsScript(payload);
    console.log(`${falhou > 0 ? "⚠️" : "✅"} [${label}] enviado (passou:${passou} falhou:${falhou}) ->`, resposta);
  } catch (err) {
    console.error(`❌ [${label}] falhou ao enviar:`, err.message);
  }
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
