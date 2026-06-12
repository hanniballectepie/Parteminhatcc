import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_BASE = "http://localhost:3000/api";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function errorMessage(err) {
  const status = err?.response?.status;
  if (status === 401) return "Sessão expirada. Faça login novamente.";
  if (status === 404) return "Nenhum serviço encontrado.";
  if (status === 500) return "Erro interno do servidor. Tente novamente.";
  return err?.response?.data?.message || "Erro ao carregar serviços.";
}

// ── Sub-components ────────────────────────────────────────────────────────────

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse"
        >
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
          <div className="h-6 bg-slate-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-indigo-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-slate-700 mb-1">
        Nenhum serviço encontrado
      </h3>
      <p className="text-slate-500 text-sm max-w-xs">
        {hasFilters
          ? "Tente ajustar os filtros para ver mais resultados."
          : "Ainda não há serviços cadastrados."}
      </p>
      {hasFilters && (
        <button
          onClick={onClear}
          className="mt-4 text-sm text-indigo-600 hover:underline"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}

function ServiceCard({ service }) {
  return (
    <Link
      to={`/services/${service.uuid}`}
      className="group bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-lg transition-all duration-200 p-6 flex flex-col gap-3"
    >
      {/* Category badge */}
      <span className="inline-block self-start text-xs font-medium bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">
        {service.category?.name ?? "Sem categoria"}
      </span>

      {/* Title */}
      <h2 className="text-slate-800 font-semibold text-base leading-snug group-hover:text-indigo-700 transition-colors line-clamp-2">
        {service.title}
      </h2>

      {/* Budget */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <p className="text-[11px] text-slate-400 uppercase tracking-wide mb-0.5">
            Budget
          </p>
          <p className="text-sm font-semibold text-slate-700">
            {formatCurrency(service.budget_min)}
            {" – "}
            {formatCurrency(service.budget_max)}
          </p>
        </div>
        <span className="text-indigo-500 group-hover:translate-x-1 transition-transform">
          →
        </span>
      </div>
    </Link>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [categoryId, setCategoryId] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");

  const hasFilters = !!(categoryId || budgetMin || budgetMax);

  // Fetch categories once for filter dropdown
  useEffect(() => {
    axios
      .get(`${API_BASE}/categories`)
      .then((res) => setCategories(res.data))
      .catch(() => {}); // non-critical
  }, []);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (categoryId) params.category_id = categoryId;
      if (budgetMin) params.budget_min = budgetMin;
      if (budgetMax) params.budget_max = budgetMax;

      const { data } = await axios.get(`${API_BASE}/services`, { params });
      setServices(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [categoryId, budgetMin, budgetMax]);

  // Fetch on mount and whenever filters change
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  function clearFilters() {
    setCategoryId("");
    setBudgetMin("");
    setBudgetMax("");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
            Serviços disponíveis
          </h1>
          <p className="text-slate-500 text-sm">
            Encontre o profissional certo para o seu projeto.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* ── Filters ── */}
        <section className="bg-white rounded-2xl border border-slate-100 p-5 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Category */}
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Categoria
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="">Todas as categorias</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget min */}
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Budget mínimo (R$)
              </label>
              <input
                type="number"
                min="0"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Budget max */}
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Budget máximo (R$)
              </label>
              <input
                type="number"
                min="0"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="999.999"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Clear */}
            {hasFilters && (
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full sm:w-auto rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Limpar
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ── Error ── */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm flex items-center gap-2">
            <span>⚠</span> {error}
          </div>
        )}

        {/* ── Content ── */}
        {loading ? (
          <LoadingGrid />
        ) : services.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
        ) : (
          <>
            <p className="text-sm text-slate-400 mb-4">
              {services.length} serviço{services.length !== 1 ? "s" : ""}{" "}
              encontrado{services.length !== 1 ? "s" : ""}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s) => (
                <ServiceCard key={s.uuid} service={s} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
