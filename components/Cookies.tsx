"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { GoogleTag } from "./GoogleTag";

// A escolha fica só neste navegador. A tag do Google só é carregada depois do "Aceitar".
const CHAVE = "cookies-dc";

type Escolha = "sim" | "nao" | "pendente";

let memoria: Escolha = "pendente"; // vale quando o navegador bloqueia o localStorage
let reaberto = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

function assinar(f: () => void) {
  ouvintes.add(f);
  window.addEventListener("storage", f);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", f);
  };
}

function lerEscolha(): Escolha {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === "sim" || v === "nao" ? v : memoria;
  } catch {
    return memoria;
  }
}

function apagarCookiesDoGoogle() {
  const dominios = ["", location.hostname, `.${location.hostname.replace(/^www\./, "")}`];
  for (const par of document.cookie.split(";")) {
    const nome = par.split("=")[0].trim();
    if (!/^_(ga|gcl|gac)/.test(nome)) continue;
    for (const d of dominios) document.cookie = `${nome}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
  }
}

function escolher(nova: "sim" | "nao") {
  const anterior = lerEscolha();
  memoria = nova;
  reaberto = false;
  try {
    localStorage.setItem(CHAVE, nova);
  } catch {}
  // retirar o consentimento: a tag já está na página, então apaga os cookies e recarrega sem ela
  if (anterior === "sim" && nova === "nao") {
    apagarCookiesDoGoogle();
    location.reload();
    return;
  }
  avisar();
}

export function BotaoPreferencias({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        reaberto = true;
        avisar();
      }}
    >
      Preferências de cookies
    </button>
  );
}

export function Cookies() {
  // no HTML estático não existe escolha: o aviso só aparece depois que o navegador lê a preferência
  const escolha = useSyncExternalStore(assinar, lerEscolha, () => null);
  const aberto = useSyncExternalStore(assinar, () => reaberto, () => false);

  return (
    <>
      {escolha === "sim" && <GoogleTag />}
      {(escolha === "pendente" || (aberto && escolha !== null)) && (
        <div
          role="region"
          aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-line bg-card p-4 shadow-[0_18px_40px_-14px_rgba(67,55,46,0.45)] sm:left-auto sm:right-6 sm:bottom-6 sm:w-[400px] sm:p-5"
        >
          <p className="text-[0.86rem] leading-snug text-ink-soft">
            Usamos cookies do Google para medir as visitas e a divulgação. Eles só são ativados se você aceitar.{" "}
            <Link href="/privacidade" className="underline underline-offset-4">
              Política de Privacidade
            </Link>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-ghost" onClick={() => escolher("nao")}>
              Recusar
            </button>
            <button type="button" className="btn btn-primary" onClick={() => escolher("sim")}>
              Aceitar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
