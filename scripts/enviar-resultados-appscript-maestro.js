// const fs = require("fs");
// const path = require("path");
// const https = require("https");
// const xml2js = require("xml2js");

// const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
// const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
// const RUN_NUMBER = process.env.GITHUB_RUN_NUMBER || "0";
// const BRANCH = process.env.GITHUB_REF_NAME || "main";
// const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");

// const RESULTS_DIR = process.env.RESULTS_DIR || "results";
// const OUTPUT_XML = path.join(RESULTS_DIR, "output.xml");

// const MAPA_MARCAS_MOBILE = {
//   wemobi: "(APP) Wemobi",
//   1001: "(APP) 1001",
//   catarinense: "(APP) Catarinense",
//   cometa: "(APP) Cometa",
//   giro: "(APP) Clube Giro",
// };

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

// function listarScreenshots(dir) {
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

//   // Fallback: retorna o print mais recente capturado na execução
//   return screenshotsDisponiveis[0];
// }

// function identificarMarca(textoContexto) {
//   const lower = textoContexto.toLowerCase();
//   for (const key of Object.keys(MAPA_MARCAS_MOBILE)) {
//     if (lower.includes(key)) {
//       return MAPA_MARCAS_MOBILE[key];
//     }
//   }
//   return `(APP) ${textoContexto}`;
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
//   const screenshots = listarScreenshots(RESULTS_DIR);

//   const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
//     timeZone: "America/Sao_Paulo",
//     day: "2-digit",
//     month: "2-digit",
//     year: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//   });

//   // Normaliza estrutura JUnit (<testsuites> -> <testsuite> ou <testsuite> raiz)
//   let suites = [];
//   if (parsed.testsuites && parsed.testsuites.testsuite) {
//     suites = Array.isArray(parsed.testsuites.testsuite) ? parsed.testsuites.testsuite : [parsed.testsuites.testsuite];
//   } else if (parsed.testsuite) {
//     suites = Array.isArray(parsed.testsuite) ? parsed.testsuite : [parsed.testsuite];
//   }

//   // Agrupa resultados por marca identificada
//   const resultadosPorMarca = {};

//   for (const suite of suites) {
//     const testcases = suite.testcase ? (Array.isArray(suite.testcase) ? suite.testcase : [suite.testcase]) : [];

//     for (const tc of testcases) {
//       const nomeTeste = tc.$?.name || suite.$?.name || "Maestro Flow";
//       const className = tc.$?.classname || "";
//       const contexto = `${nomeTeste} ${className} ${suite.$?.name || ""}`;
//       const marcaFormatada = identificarMarca(contexto);

//       if (!resultadosPorMarca[marcaFormatada]) {
//         resultadosPorMarca[marcaFormatada] = {
//           total: 0,
//           passou: 0,
//           falhou: 0,
//           duracao: 0,
//           falhas: [],
//         };
//       }

//       const grupo = resultadosPorMarca[marcaFormatada];
//       grupo.total += 1;
//       grupo.duracao += Math.round(parseFloat(tc.$?.time || "0"));

//       const failureNode = tc.failure || tc.error;
//       if (!failureNode) {
//         grupo.passou += 1;
//       } else {
//         grupo.falhou += 1;
//         const failItem = Array.isArray(failureNode) ? failureNode[0] : failureNode;
//         const msgBruta = (typeof failItem === "string" ? failItem : failItem._ || failItem.$?.message) || "Falha na execução do fluxo Maestro";

//         const printEncontrado = encontrarScreenshotParaTeste(nomeTeste, screenshots);
//         const caminhoEncoded = printEncontrado
//           ? printEncontrado.relPath
//               .split("/")
//               .map((parte) => encodeURIComponent(parte))
//               .join("/")
//           : "";
//         const urlAnexoR2 = caminhoEncoded ? `${baseUrlR2}/${caminhoEncoded}` : `${baseUrlR2}/index.html`;

//         grupo.falhas.push({
//           nome_teste: `${marcaFormatada} - ${nomeTeste}`,
//           mensagem_erro: msgBruta.replace(/\n/g, " ").replace(/\r/g, "").trim(),
//           url_print_tentativa1: urlAnexoR2,
//           url_print_tentativa2: "",
//           url_print_tentativa3: "",
//         });
//       }
//     }
//   }

//   for (const [marcaFormatada, dados] of Object.entries(resultadosPorMarca)) {
//     const urlRelatorioFinal = dados.falhou > 0 ? `${baseUrlR2}/index.html` : "";

//     const payload = {
//       run_id: `${RUN_ID}`,
//       marca: marcaFormatada,
//       plataforma: "mobile",
//       data_hora: new Date().toISOString(),
//       data_hora_formatada: dataHoraFormatada,
//       total_testes: dados.total,
//       total_passou: dados.passou,
//       total_falhou: dados.falhou,
//       duracao_seg: dados.duracao || 30,
//       branch: BRANCH,
//       url_mochawesome: urlRelatorioFinal,
//       falhas: dados.falhas,
//     };

//     try {
//       const resposta = await enviarParaAppsScript(payload);
//       if (dados.falhou > 0) {
//         console.log(`⚠️ [FALHA REGISTRADA] [${marcaFormatada}] enviado — falhou:${dados.falhou} ->`, resposta);
//       } else {
//         console.log(`✅ [SUCESSO REGISTRADO] [${marcaFormatada}] enviado — passou:${dados.passou} ->`, resposta);
//       }
//     } catch (err) {
//       console.error(`❌ [${marcaFormatada}] falhou ao enviar:`, err.message);
//     }
//   }
// }

// main();
const fs = require("fs");
const path = require("path");
const https = require("https");
const xml2js = require("xml2js");
const AWS = require("aws-sdk"); // Adicione o SDK da AWS para listar objetos no R2

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const RUN_ID = process.env.GITHUB_RUN_ID || `local_${Date.now()}`;
const RUN_NUMBER = process.env.GITHUB_RUN_NUMBER || "0";
const BRANCH = process.env.GITHUB_REF_NAME || "main";
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
const R2_BUCKET_NAME = process.env.R2_BUCKET || "maestro-report"; // Nome do bucket

// Configuração do cliente S3 para R2
const s3 = new AWS.S3({
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  accessKeyId: process.env.R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  signatureVersion: "v4",
  region: "auto",
});

const RESULTS_DIR = process.env.RESULTS_DIR || "results";
const OUTPUT_XML = path.join(RESULTS_DIR, "output.xml");

const MAPA_MARCAS_MOBILE = {
  wemobi: "(APP) Wemobi",
  1001: "(APP) 1001",
  catarinense: "(APP) Catarinense",
  cometa: "(APP) Cometa",
  giro: "(APP) Clube Giro",
};

function enviarParaAppsScript(payload) {
  return new Promise((resolve, reject) => {
    const dados = JSON.stringify(payload);
    const url = new URL(APPS_SCRIPT_URL);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(dados),
        },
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

async function listarScreenshotsR2(prefixo) {
  try {
    const params = {
      Bucket: R2_BUCKET_NAME,
      Prefix: prefixo,
      Delimiter: "/",
    };
    const data = await s3.listObjectsV2(params).promise();
    const resultados = [];

    if (data.Contents) {
      for (const obj of data.Contents) {
        if (obj.Key.toLowerCase().endsWith(".png")) {
          resultados.push({
            name: path.basename(obj.Key),
            relPath: obj.Key.replace(`${prefixo}/`, ""),
            mtime: obj.LastModified.getTime(),
            fullKey: obj.Key, // Inclua a chave completa
          });
        }
      }
    }

    return resultados.sort((a, b) => b.mtime - a.mtime);
  } catch (error) {
    console.error(`⚠️ Erro ao listar screenshots do R2 para o prefixo ${prefixo}:`, error.message);
    return [];
  }
}

function encontrarScreenshotParaTeste(nomeTeste, screenshotsDisponiveis) {
  if (!screenshotsDisponiveis.length) return null;
  const nomeNorm = nomeTeste.toLowerCase().replace(/[^a-z0-9]/g, "");

  const matchDireto = screenshotsDisponiveis.find(
    (s) =>
      s.relPath
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .includes(nomeNorm) ||
      s.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .includes(nomeNorm),
  );
  if (matchDireto) return matchDireto;

  // Fallback: retorna o print mais recente capturado na execução da marca
  return screenshotsDisponiveis[0];
}

function identificarMarca(textoContexto) {
  const lower = textoContexto.toLowerCase();
  for (const key of Object.keys(MAPA_MARCAS_MOBILE)) {
    if (lower.includes(key)) {
      return MAPA_MARCAS_MOBILE[key];
    }
  }
  return `(APP) ${textoContexto}`;
}

function identificarMarcaDoDiretorio(key) {
  // Extrai a marca da chave do S3: maestro-report/reports/maestro-run-159/data/1001/screenshots/print.png
  const partes = key.split("/");
  // A estrutura esperada é reports/maestro-run-#{run_number}/#{data}/#{marca}/screenshots/
  // A marca está 3 níveis acima de "screenshots" se tiver timestamp na data, ou 2 se não tiver
  const screenshotIndex = partes.indexOf("screenshots");
  if (screenshotIndex > 0) {
    const possivelMarca = partes[screenshotIndex - 1];
    if (MAPA_MARCAS_MOBILE[possivelMarca]) {
      return possivelMarca;
    }
    // Se não encontrar na lista, usa o nome do diretório como fallback
    return possivelMarca;
  }
  return null;
}

async function main() {
  if (!APPS_SCRIPT_URL) {
    console.error("❌ APPS_SCRIPT_URL não configurada. Abortando envio.");
    process.exit(1);
  }

  if (!fs.existsSync(OUTPUT_XML)) {
    console.error(`❌ Arquivo ${OUTPUT_XML} não encontrado. Nenhuma métrica enviada.`);
    process.exit(1);
  }

  const xmlData = fs.readFileSync(OUTPUT_XML, "utf-8");
  const parser = new xml2js.Parser();
  const parsed = await parser.parseStringPromise(xmlData);

  const baseUrlR2 = `${R2_PUBLIC_URL}/reports/maestro-run-${RUN_NUMBER}`;

  // Passo 1: Listar todos os screenshots do R2 para esta RUN, organizados por marca
  // Prefixo base da run no R2
  const prefixoRun = `reports/maestro-run-${RUN_NUMBER}`;
  console.log(`📂 Listando todos os screenshots do R2 para o prefixo: ${prefixoRun}...`);

  // Listar recursivamente todos os objetos para encontrar a estrutura de diretórios
  const todosObjetosR2 = await s3.listObjectsV2({ Bucket: R2_BUCKET_NAME, Prefix: prefixoRun }).promise();

  const screenshotsPorMarcaR2 = {};
  if (todosObjetosR2.Contents) {
    for (const obj of todosObjetosR2.Contents) {
      if (obj.Key.toLowerCase().endsWith(".png")) {
        const marcaDoObjeto = identificarMarcaDoDiretorio(obj.Key);
        if (marcaDoObjeto) {
          if (!screenshotsPorMarcaR2[marcaDoObjeto]) {
            screenshotsPorMarcaR2[marcaDoObjeto] = [];
          }
          screenshotsPorMarcaR2[marcaDoObjeto].push({
            name: path.basename(obj.Key),
            relPath: obj.Key.replace(`${prefixoRun}/`, ""), // Caminho relativo ao prefixo da run
            mtime: obj.LastModified.getTime(),
            fullKey: obj.Key,
          });
        }
      }
    }
  }

  // Ordenar screenshots por data de modificação (desc)
  for (const marca in screenshotsPorMarcaR2) {
    screenshotsPorMarcaR2[marca].sort((a, b) => b.mtime - a.mtime);
  }

  const dataHoraFormatada = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  let suites = [];
  if (parsed.testsuites && parsed.testsuites.testsuite) {
    suites = Array.isArray(parsed.testsuites.testsuite) ? parsed.testsuites.testsuite : [parsed.testsuites.testsuite];
  } else if (parsed.testsuite) {
    suites = Array.isArray(parsed.testsuite) ? parsed.testsuite : [parsed.testsuite];
  }

  const resultadosPorMarca = {};

  for (const suite of suites) {
    const testcases = suite.testcase ? (Array.isArray(suite.testcase) ? suite.testcase : [suite.testcase]) : [];

    for (const tc of testcases) {
      const nomeTeste = tc.$?.name || suite.$?.name || "Maestro Flow";
      const className = tc.$?.classname || "";
      const contexto = `${nomeTeste} ${className} ${suite.$?.name || ""}`;
      const marcaFormatada = identificarMarca(contexto);

      if (!resultadosPorMarca[marcaFormatada]) {
        resultadosPorMarca[marcaFormatada] = {
          total: 0,
          passou: 0,
          falhou: 0,
          duracao: 0,
          falhas: [],
        };
      }

      const grupo = resultadosPorMarca[marcaFormatada];
      grupo.total += 1;
      grupo.duracao += Math.round(parseFloat(tc.$?.time || "0"));

      const failureNode = tc.failure || tc.error;
      if (!failureNode) {
        grupo.passou += 1;
      } else {
        grupo.falhou += 1;
        const failItem = Array.isArray(failureNode) ? failureNode[0] : failureNode;
        const msgBruta = (typeof failItem === "string" ? failItem : failItem._ || failItem.$?.message) || "Falha na execução do fluxo Maestro";

        // Passo 2: Encontrar o screenshot APENAS da marca correta
        const marcaChave = Object.keys(MAPA_MARCAS_MOBILE).find((key) => MAPA_MARCAS_MOBILE[key] === marcaFormatada);
        const screenshotsDaMarca = marcaChave && screenshotsPorMarcaR2[marcaChave] ? screenshotsPorMarcaR2[marcaChave] : [];

        const printEncontrado = encontrarScreenshotParaTeste(nomeTeste, screenshotsDaMarca);

        const caminhoEncoded = printEncontrado
          ? printEncontrado.relPath
              .split("/")
              .map((parte) => encodeURIComponent(parte))
              .join("/")
          : "";
        const urlAnexoR2 = caminhoEncoded ? `${baseUrlR2}/${caminhoEncoded}` : `${baseUrlR2}/index.html`;

        grupo.falhas.push({
          nome_teste: `${marcaFormatada} - ${nomeTeste}`,
          mensagem_erro: msgBruta.replace(/\n/g, " ").replace(/\r/g, "").trim(),
          url_print_tentativa1: urlAnexoR2,
          url_print_tentativa2: "",
          url_print_tentativa3: "",
        });
      }
    }
  }

  for (const [marcaFormatada, dados] of Object.entries(resultadosPorMarca)) {
    const urlRelatorioFinal = dados.falhou > 0 ? `${baseUrlR2}/index.html` : "";

    const payload = {
      run_id: `${RUN_ID}`,
      marca: marcaFormatada,
      plataforma: "mobile",
      data_hora: new Date().toISOString(),
      data_hora_formatada: dataHoraFormatada,
      total_testes: dados.total,
      total_passou: dados.passou,
      total_falhou: dados.falhou,
      duracao_seg: dados.duracao || 30,
      branch: BRANCH,
      url_mochawesome: urlRelatorioFinal,
      falhas: dados.falhas,
    };

    try {
      const resposta = await enviarParaAppsScript(payload);
      if (dados.falhou > 0) {
        console.log(`⚠️ [FALHA REGISTRADA] [${marcaFormatada}] enviado — falhou:${dados.falhou} ->`, resposta);
      } else {
        console.log(`✅ [SUCESSO REGISTRADO] [${marcaFormatada}] enviado — passou:${dados.passou} ->`, resposta);
      }
    } catch (err) {
      console.error(`❌ [${marcaFormatada}] falhou ao enviar:`, err.message);
    }
  }
}

main();
