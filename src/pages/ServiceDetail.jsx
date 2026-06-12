import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

const API_BASE = "http://localhost:3000/api";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("pt-BR").format(new Date(dateStr));
}

function errorMessage(err) {
  const status = err?.response?.status;
  if (status === 401) return "Sessão expirada. Faça login novamente.";
  if (status === 404) return "Serviço não encontrado.";
  if (status === 500) return "Erro interno do servidor. Tente novamente.";
  return err?.response?.data?.message || "Erro ao carregar serviço.";
}

// ── Loading skeleton ──────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-4 bg-slate-200 rounded w-1/4" />
      <div className="h-8 bg-slate-200 rounded w-2/3" />
      <div className="space-y-2">
        <div className="h-4 bg-slate-100 rounded w-full" />
        <div className="h-4 bg-slate-100 rounded w-5/6" />
        <div className="h-4 bg-slate-100 rounded w-4/6" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ── Info tile ─────────────────────────────────────────────────────────────────

function InfoTile({ label, value, accent }) {
  return (
    <div
      className={`rounded-xl p-4 border ${
        accent
          ? "bg-indigo-50 border-indigo-100"
          : "bg-slate-50 border-slate-100"
      }`}
    >
      <p
        className={`text-[11px] font-medium uppercase tracking-wide mb-1 ${
          accent ? "text-indigo-400" : "text-slate-400"
        }`}
      >
        {label}
      </p>
      <p
        className={`text-sm font-semibold ${
          accent ? "text-indigo-700" : "text-slate-700"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function ServiceDetail() {
  const { uuid } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchService() {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const { data } = await axios.get(`${API_BASE}/services/${uuid}`);
        setService(data);
      } catch (err) {
        if (err?.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(errorMessage(err));
        }
      } finally {
        setLoading(false);
      }
    }
    fetchService();
  }, [uuid]);

  // ── Not found ──
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-amber-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          Serviço não encontrado
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          Este serviço pode ter sido removido ou o link está incorreto.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          ← Voltar ao início
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Top bar ── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
          >
            ← Todos os serviços
          </Link>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* ── Error ── */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm flex items-center gap-2">
            <span>⚠</span> {error}
          </div>
        )}

        {/* ── Loading ── */}
        {loading && <LoadingSkeleton />}

        {/* ── Content ── */}
        {!loading && service && (
          <article className="space-y-8">
            {/* Header block */}
            <div>
              <span className="inline-block text-xs font-medium bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full mb-3">
                {service.category?.name ?? "Sem categoria"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-4">
                {service.title}
              </h1>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {service.description}
              </p>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InfoTile
                label="Budget mínimo"
                value={formatCurrency(service.budget_min)}
                accent
              />
              <InfoTile
                label="Budget máximo"
                value={formatCurrency(service.budget_max)}
                accent
              />
              <InfoTile label="Prazo" value={formatDate(service.deadline)} />
              <InfoTile
                label="Status"
                value={service.status ?? "—"}
              />
            </div>

            {/* Client block */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-4">
                Publicado por
              </h2>
              <div className="flex items-center gap-4">
                {/* Avatar placeholder */}
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
                  {(service.client?.name ?? "?")[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {service.client?.name ?? "—"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {service.client?.email ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
