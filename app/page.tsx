"use client";

import { useState } from "react";

type Issue = {
  title: string;
  body: string;
};

export default function Home() {
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState("TOLEDO-TOOLS");
  const [repo, setRepo] = useState("ft_toledo_tools");
  const [jsonInput, setJsonInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const log = (msg: string) => {
    setLogs((prev) => [...prev, msg]);
  };


  const parseJson = (): Issue[] | null => {
    try {
      const parsed = JSON.parse(jsonInput);

      if (!Array.isArray(parsed)) {
        throw new Error("JSON precisa ser um array");
      }

      for (const item of parsed) {
        if (!item.title || !item.body) {
          throw new Error("Cada issue precisa de title e body");
        }
      }

      return parsed;
    } catch (err: any) {
      log(`❌ JSON inválido: ${err.message}`);
      return null;
    }
  };

  // ✅ Verifica se repo existe e tem acesso
  const checkRepo = async () => {
    log("🔎 Validando repositório...");

    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.message || "Repo não encontrado ou sem permissão"
      );
    }

    log("✅ Repositório encontrado!");
  };

  // ✅ Criar issues
  const createIssues = async () => {
    setLoading(true);
    setLogs([]);

    const issues = parseJson();

    if (!issues) {
      setLoading(false);
      return;
    }

    try {
      await checkRepo();
    } catch (err: any) {
      log(`❌ ${err.message}`);
      setLoading(false);
      return;
    }

    for (const issue of issues) {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/issues`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/vnd.github+json",
            },
            body: JSON.stringify(issue),
          }
        );

        const data = await res.json();

        if (res.ok) {
          log(`✅ Criada: ${data.html_url}`);
        } else {
          log(`❌ Erro: ${data.message}`);
        }
      } catch {
        log("❌ Erro de conexão");
      }
    }

    log("Processo finalizado");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-2xl font-bold mb-6">
        Criador de Issues (GitHub)
      </h1>

      <div className="grid gap-4 mb-6">
        <input
          placeholder="GitHub Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="p-2 rounded bg-gray-800"
        />

        <input
          placeholder="Owner (org ou user)"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          className="p-2 rounded bg-gray-800"
        />

        <input
          placeholder="Repo"
          value={repo}
          onChange={(e) => setRepo(e.target.value)}
          className="p-2 rounded bg-gray-800"
        />

        <textarea
          placeholder="Cole aqui o JSON das issues"
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          rows={15}
          className="p-2 rounded bg-gray-800 font-mono text-sm"
        />
      </div>

      <button
        onClick={createIssues}
        disabled={loading}
        className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700"
      >
        {loading ? "Processando..." : "Criar Issues"}
      </button>

      <div className="mt-6 bg-black p-4 rounded text-sm">
        <h2 className="mb-2 font-semibold">Logs:</h2>
        {logs.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
}