// const fs = require("fs");
// const path = require("path");
// const https = require("https");
// const xml2js = require("xml2js");

// const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
// const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
// const RUN_NUMBER = process.env.GITHUB_RUN_NUMBER || "0"; // já vem como "159-wemobi" do workflow
// const BRANCH = process.env.GITHUB_REF_NAME || "main";
// const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");

// const RESULTS_DIR = process.env.RESULTS_DIR || "results";
// const OUTPUT_XML = path.join(RESULTS_DIR, "output.xml");

// // A marca desta execução vem direto do workflow (matrix.label), não é mais adivinhada.
// // Ex: "(APP) Wemobi", "(APP) 1001", "(APP) Cometa", "(APP) Catarinense"
// const MARCA_LABEL = process.env.MOBILE_MARCA_LABEL || "(APP) Mobile";

// function enviarParaAppsScript(payload) {
//   return new Promise((resolve, reject) => {
//     const dados = JSON.stringify(payload);
//     const url = new URL(APPS_SCRIPT_URL);
//     const req = https.request(
//       {
//         hostname: url.hostname,
//         path: url.pathname + url.search,
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "Content-Length": Buffer.byteLength(dados),
//         },
//       },
//       (res) => {
//         let corpo = "";
//         res.on("data", (c) => (corpo += c));
//         res.on("end", () => resolve(corpo));
//       },
//     );
//     req.on("error", reject);
//     req.write(dados);
//     req.end();
//   });
// }

// // Lê os screenshots direto do disco local -- nesta etapa do job, o results/ desta
// // marca ainda está no mesmo runner (roda logo após o "Deploy para Cloudflare R2",
// // na mesma VM), então não precisa consultar o R2 via API pra achar os prints.
// // E como cada job da matrix só processa UMA marca, não existe mais risco de
// // pegar o print de outra marca -- a pasta só contém o que essa execução gerou.
// function listarScreenshotsLocal(dir) {
//   if (!fs.existsSync(dir)) return [];
//   const resultados = [];

//   function percorrer(atual) {
//     for (const entry of fs.readdirSync(atual, { withFileTypes: true })) {
//       const fullPath = path.join(atual, entry.name);
//       if (entry.isDirectory()) {
//         percorrer(fullPath);
//       } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".png")) {
//         const relPath = path.relative(dir, fullPath).split(path.sep).join("/");
//         resultados.push({
//           name: entry.name,
//           relPath,
//           mtime: fs.statSync(fullPath).mtimeMs,
//         });
//       }
//     }
//   }

//   percorrer(dir);
//   return resultados.sort((a, b) => b.mtime - a.mtime);
// }

// function encontrarScreenshotParaTeste(nomeTeste, screenshotsDisponiveis) {
//   if (!screenshotsDisponiveis.length) return null;
//   const nomeNorm = nomeTeste.toLowerCase().replace(/[^a-z0-9]/g, "");

//   const matchDireto = screenshotsDisponiveis.find(
//     (s) =>
//       s.relPath
//         .toLowerCase()
//         .replace(/[^a-z0-9]/g, "")
//         .includes(nomeNorm) ||
//       s.name
//         .toLowerCase()
//         .replace(/[^a-z0-9]/g, "")
//         .includes(nomeNorm),
//   );
//   if (matchDireto) return matchDireto;

//   // Fallback: pega o print mais recente -- seguro agora, porque todos os prints
//   // nesta pasta pertencem, com certeza, a esta mesma marca.
//   return screenshotsDisponiveis[0];
// }

// async function main() {
//   if (!APPS_SCRIPT_URL) {
//     console.error("❌ APPS_SCRIPT_URL não configurada. Abortando envio.");
//     process.exit(1);
//   }

//   if (!fs.existsSync(OUTPUT_XML)) {
//     console.error(`❌ Arquivo ${OUTPUT_XML} não encontrado. Nenhuma métrica enviada.`);
//     process.exit(1);
//   }

//   const xmlData = fs.readFileSync(OUTPUT_XML, "utf-8");
//   const parser = new xml2js.Parser();
//   const parsed = await parser.parseStringPromise(xmlData);

//   const baseUrlR2 = `${R2_PUBLIC_URL}/reports/maestro-run-${RUN_NUMBER}`;
//   const screenshots = listarScreenshotsLocal(RESULTS_DIR);

//   const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
//     timeZone: "America/Sao_Paulo",
//     day: "2-digit",
//     month: "2-digit",
//     year: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//   });

//   let suites = [];
//   if (parsed.testsuites && parsed.testsuites.testsuite) {
//     suites = Array.isArray(parsed.testsuites.testsuite) ? parsed.testsuites.testsuite : [parsed.testsuites.testsuite];
//   } else if (parsed.testsuite) {
//     suites = Array.isArray(parsed.testsuite) ? parsed.testsuite : [parsed.testsuite];
//   }

//   // Como esta execução é de UMA marca só, não existe mais "resultadosPorMarca" --
//   // tudo que o XML trouxer pertence à mesma marca (MARCA_LABEL).
//   let total = 0,
//     passou = 0,
//     falhou = 0,
//     duracao = 0;
//   const falhas = [];

//   for (const suite of suites) {
//     const testcases = suite.testcase ? (Array.isArray(suite.testcase) ? suite.testcase : [suite.testcase]) : [];

//     for (const tc of testcases) {
//       const nomeTeste = tc.$?.name || suite.$?.name || "Maestro Flow";

//       total += 1;
//       duracao += Math.round(parseFloat(tc.$?.time || "0"));

//       const failureNode = tc.failure || tc.error;
//       if (!failureNode) {
//         passou += 1;
//         continue;
//       }

//       falhou += 1;
//       const failItem = Array.isArray(failureNode) ? failureNode[0] : failureNode;
//       const msgBruta = (typeof failItem === "string" ? failItem : failItem._ || failItem.$?.message) || "Falha na execução do fluxo Maestro";

//       const printEncontrado = encontrarScreenshotParaTeste(nomeTeste, screenshots);
//       const caminhoEncoded = printEncontrado
//         ? printEncontrado.relPath
//             .split("/")
//             .map((parte) => encodeURIComponent(parte))
//             .join("/")
//         : "";
//       const urlAnexoR2 = caminhoEncoded ? `${baseUrlR2}/${caminhoEncoded}` : `${baseUrlR2}/index.html`;

//       falhas.push({
//         nome_teste: `${MARCA_LABEL} - ${nomeTeste}`,
//         mensagem_erro: msgBruta.replace(/\n/g, " ").replace(/\r/g, "").trim(),
//         url_print_tentativa1: urlAnexoR2,
//         url_print_tentativa2: "",
//         url_print_tentativa3: "",
//       });
//     }
//   }

//   const urlRelatorioFinal = falhou > 0 ? `${baseUrlR2}/index.html` : "";

//   const payload = {
//     run_id: `${RUN_ID}`,
//     marca: MARCA_LABEL,
//     plataforma: "mobile",
//     data_hora: new Date().toISOString(),
//     data_hora_formatada: dataHoraFormatada,
//     total_testes: total,
//     total_passou: passou,
//     total_falhou: falhou,
//     duracao_seg: duracao || 30,
//     branch: BRANCH,
//     url_mochawesome: urlRelatorioFinal,
//     falhas,
//   };

//   try {
//     const resposta = await enviarParaAppsScript(payload);
//     if (falhou > 0) {
//       console.log(`⚠️ [FALHA REGISTRADA] [${MARCA_LABEL}] enviado — falhou:${falhou} ->`, resposta);
//     } else {
//       console.log(`✅ [SUCESSO REGISTRADO] [${MARCA_LABEL}] enviado — passou:${passou} ->`, resposta);
//     }
//   } catch (err) {
//     console.error(`❌ [${MARCA_LABEL}] falhou ao enviar:`, err.message);
//   }
// }

// main();
const fs = require("fs");
const path = require("path");
const https = require("https");
const xml2js = require("xml2js");

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
const RUN_NUMBER = process.env.GITHUB_RUN_NUMBER || "0";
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
  const baseUrlR2 = `${R2_PUBLIC_URL}/reports/maestro-run-${RUN_NUMBER}/${appSlug}`;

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
      const urlAnexo = caminho ? `${baseUrlR2}/${caminho}` : `${R2_PUBLIC_URL}/reports/maestro-run-${RUN_NUMBER}/index.html`;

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
    url_mochawesome: falhou > 0 ? `${R2_PUBLIC_URL}/reports/maestro-run-${RUN_NUMBER}/index.html` : "",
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
