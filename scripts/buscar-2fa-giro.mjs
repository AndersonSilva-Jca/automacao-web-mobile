import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

// Mesma lógica do cypress.config.js: força o .env da raiz
dotenv.config({ path: path.join(repoRoot, ".env") });

const gmailMail = process.env.GMAIL_MAIL || process.env.MAIL_USERNAME || "";
const senhaRaw = process.env.GMAIL_APP_PASS || process.env.MAIL_PASSWORD || "";
const outFile = process.env.OTP_OUT_FILE || path.join(repoRoot, ".maestro", ".otp_code");

if (!gmailMail || !senhaRaw) {
  console.error("IMAP 2FA: credenciais ausentes (GMAIL_MAIL/GMAIL_APP_PASS).");
  process.exit(1);
}

const client = new ImapFlow({
  host: "imap.gmail.com",
  port: 993,
  secure: true,
  auth: {
    user: gmailMail,
    pass: senhaRaw.replace(/\s/g, ""),
  },
  connectionTimeout: 30000,
  greetingTimeout: 30000,
  logger: false,
});

let codigoSorteado = null;

try {
  await client.connect();
  const lock = await client.getMailboxLock("INBOX");

  try {
    const todosIds = await client.search({ all: true });
    const ultimosIds = todosIds.slice(-3);

    if (ultimosIds.length > 0) {
      for await (const message of client.fetch(ultimosIds, { source: true })) {
        const parsed = await simpleParser(message.source);
        const corpoTexto = parsed.text || parsed.html || "";
        const match = corpoTexto.match(/\b(\d{6})\b/);
        if (match) {
          codigoSorteado = match[1];
        }
      }
    }
  } finally {
    lock.release();
  }
} catch (error) {
  console.error(`IMAP 2FA: erro de protocolo (${error.message}).`);
  process.exitCode = 1;
} finally {
  try {
    await client.logout();
  } catch {}
}

if (codigoSorteado) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, `${codigoSorteado}\n`, "utf8");
  console.log("IMAP 2FA: codigo de 6 digitos salvo com sucesso.");
} else {
  console.log("IMAP 2FA: nenhum codigo de 6 digitos encontrado nos 3 ultimos e-mails.");
  process.exitCode = 1;
}
