import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function chave(): Buffer {
  const raw = process.env.ENCRYPTION_KEY || "dev-encryption-key-topclima-32chars!!";
  return createHash("sha256").update(raw).digest();
}

export function criptografar(texto: string): string {
  if (!texto) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", chave(), iv);
  const enc = Buffer.concat([cipher.update(texto, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString("base64")}:${tag.toString("base64")}:${enc.toString("base64")}`;
}

export function descriptografar(payload: string): string {
  if (!payload) return "";
  if (!payload.startsWith("enc:")) return payload;
  const [, ivB64, tagB64, dataB64] = payload.split(":");
  const decipher = createDecipheriv("aes-256-gcm", chave(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const dec = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]);
  return dec.toString("utf8");
}

export function hashSenha(senha: string, salt = randomBytes(16).toString("hex")): string {
  const hash = scryptSync(senha, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verificarSenha(senha: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const atual = scryptSync(senha, salt, 32);
  const esperado = Buffer.from(hash, "hex");
  if (atual.length !== esperado.length) return false;
  return timingSafeEqual(atual, esperado);
}
