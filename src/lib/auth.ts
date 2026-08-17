import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { verificarSenha } from "./crypto";
import { registrarAcesso, usuarioPorEmail } from "./store";
import type { Usuario } from "./qualification/types";

const COOKIE = "topclima_sessao";

function segredo(): string {
  return process.env.AUTH_SECRET || "dev-secret-topclima-local-nao-usar-em-producao";
}

function assinar(payload: string): string {
  return createHmac("sha256", segredo()).update(payload).digest("base64url");
}

export type Sessao = Pick<Usuario, "id" | "email" | "nome" | "role">;

export async function login(
  email: string,
  senha: string,
  ip?: string | null,
): Promise<{ ok: true; sessao: Sessao } | { ok: false; erro: string }> {
  const usuario = usuarioPorEmail(email);
  if (!usuario || !verificarSenha(senha, usuario.passwordHash)) {
    return { ok: false, erro: "E-mail ou senha inválidos." };
  }
  const sessao: Sessao = {
    id: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    role: usuario.role,
  };
  const corpo = Buffer.from(JSON.stringify(sessao)).toString("base64url");
  const token = `${corpo}.${assinar(corpo)}`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  registrarAcesso({
    userId: usuario.id,
    email: usuario.email,
    acao: "login",
    recurso: "auth",
    ip: ip ?? null,
  });
  return { ok: true, sessao };
}

export async function logout() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSessao(): Promise<Sessao | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const [corpo, sig] = token.split(".");
  if (!corpo || !sig) return null;
  const esperado = assinar(corpo);
  const a = Buffer.from(sig);
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(corpo, "base64url").toString("utf8")) as Sessao;
  } catch {
    return null;
  }
}

export async function exigirSessao(): Promise<Sessao> {
  const sessao = await getSessao();
  if (!sessao) {
    throw new Error("Não autenticado");
  }
  return sessao;
}
