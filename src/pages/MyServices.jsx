import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const API_BASE = "http://localhost:3000/api";

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = ["Open", "In Progress", "Completed", "Cancelled"];

const STATUS_STYLES = {
  Open: "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-slate-100 text-slate-500 border-slate-200",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function errorMessage(err) {
  const status = err?.response?.status;
  if (status === 401) return "Sessão expirada. Faça login novamente.";
  if (status === 403) return "Você não tem permissão para realizar esta ação.";
  if (status === 404) return "Serviço não encontrado.";
  if (status === 500) return "Erro interno do servidor. Tente novamente.";
  return err?.response?.data?.message || "Erro inesperado.";
}

// ── Confirm dialog ────────────────────────────────────────────────────────────

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 max-w-sm w-full">
        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Confirmar ação
        </h3>
        <p className="text-sm text-slate-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Service row card ──────────────────────────────────────────────────────────

function ServiceRow({
  service,
  onStatusChange,
  onDelete,
  updatingStatus,
  deletingUuid,
}) {
  const isUpdating = updatingStatus === service.uuid;
  const isDeleting = deletingUuid === service.uuid;

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-100 p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-opacity ${
        isDeleting ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs font-medium text-slate-400">
            {service.category?.name ?? "Sem categoria"}
          </span>
          {/* Status badge */}
          <span
            className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
              STATUS_STYLES[service.status] ?? STATUS_STYLES["Open"]
            }`}
          >
            {service.status ?? "Open"}
          </span>
        </div>
        <Link
          to={`/services/${service.uuid}`}
          className="text-base font-semibold text-slate-800 hover:text-indigo-700 transition-colors line-clamp-1"
        >
          {service.title}
        </Link>
        <p className="text-sm text-slate-500 mt-0.5">
          {formatCurrency(service.budget_min)} –{" "}
          {formatCurrency(service.budget_max)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Status selector */}
        <div className="relative">
          {isUpdating && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
          )}
          <select
            value={service.status ?? "Open"}
            onChange={(e) => onStatusChange(service.uuid, e.target.value)}
            disabled={isUpdating}
            className="appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-7 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Delete button */}
        <button
          onClick={() => onDelete(service.uuid, service.title)}
          disabled={isDeleting}
          className="rounded-lg border border-red-200 text-red-500 hover:bg-red-50 px-3 py-2 text-sm transition-colors disabled:opacity-50"
          title="Excluir serviço"
        >
          {isDeleting ? (
            <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin inline-block" />
          ) : (
            "Excluir"
          )}
        </button>
      </div>
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse flex gap-4"
        >
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-slate-200 rounded w-1/4" />
            <div className="h-5 bg-slate-200 rounded w-2/3" />
            <div className="h-3 bg-slate-100 rounded w-1/3" />
          </div>
          <div className="flex gap-2 items-center">
            <div className="h-9 w-28 bg-slate-100 rounded-lg" />
            <div className="h-9 w-16 bg-slate-100 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function MyServices() {
  const { token, user } = useAuth();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalError, setGlobalError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null); // { type: 'success'|'error', text }

  // Per-action loading state
  const [updatingStatus, setUpdatingStatus] = useState(null); // uuid
  const [deletingUuid, setDeletingUuid] = useState(null); // uuid

  // Confirm dialog state
  const [confirmDelete, setConfirmDelete] = useState(null); // { uuid, title }

  // ── Show toast for 3s ──
  function showToast(type, text) {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  }

  // ── Fetch services ──
  const fetchServices = useCallback(async () => {
    setLoading(true);
    setGlobalError(null);
    try {
      const { data } = await axios.get(`${API_BASE}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Filter to only the logged-in user's services
      const mine = user?.id
        ? data.filter((s) => s.client_id === user.id || s.client?.id === user.id)
        : data;
      setServices(mine);
    } catch (err) {
      setGlobalError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // ── Change status ──
  async function handleStatusChange(uuid, newStatus) {
    setUpdatingStatus(uuid);
    try {
      await axios.patch(
        `${API_BASE}/services/${uuid}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Optimistically update in list
      setServices((prev) =>
        prev.map((s) => (s.uuid === uuid ? { ...s, status: newStatus } : s))
      );
      showToast("success", "Status atualizado.");
    } catch (err) {
      showToast("error", errorMessage(err));
    } finally {
      setUpdatingStatus(null);
    }
  }

  // ── Request delete ── (open confirm dialog)
  function handleDeleteRequest(uuid, title) {
    setConfirmDelete({ uuid, title });
  }

  // ── Confirm delete ──
  async function handleDeleteConfirm() {
    const { uuid } = confirmDelete;
    setConfirmDelete(null);
    setDeletingUuid(uuid);
    try {
      await axios.delete(`${API_BASE}/services/${uuid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setServices((prev) => prev.filter((s) => s.uuid !== uuid));
      showToast("success", "Serviço excluído.");
    } catch (err) {
      showToast("error", errorMessage(err));
    } finally {
      setDeletingUuid(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Confirm dialog ── */}
      {confirmDelete && (
        <ConfirmDialog
          message={`Tem certeza que deseja excluir "${confirmDelete.title}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
              Meus serviços
            </h1>
            <p className="text-slate-500 text-sm">
              Gerencie os serviços que você publicou.
            </p>
          </div>
          <Link
            to="/services/create"
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            + Novo serviço
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* ── Toast ── */}
        {toastMessage && (
          <div
            className={`fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border flex items-center gap-2 ${
              toastMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <span>{toastMessage.type === "success" ? "✓" : "⚠"}</span>
            {toastMessage.text}
          </div>
        )}

        {/* ── Global error ── */}
        {globalError && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm flex items-center gap-2">
            <span>⚠</span> {globalError}
          </div>
        )}

        {/* ── Loading ── */}
        {loading && <LoadingSkeleton />}

        {/* ── Empty state ── */}
        {!loading && services.length === 0 && !globalError && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-indigo-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-1">
              Nenhum serviço publicado
            </h3>
            <p className="text-slate-500 text-sm mb-6 max-w-xs">
              Publique seu primeiro serviço e comece a receber propostas.
            </p>
            <Link
              to="/services/create"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              + Publicar serviço
            </Link>
          </div>
        )}

        {/* ── List ── */}
        {!loading && services.length > 0 && (
          <>
            <p className="text-sm text-slate-400 mb-4">
              {services.length} serviço{services.length !== 1 ? "s" : ""}
            </p>
            <div className="space-y-4">
              {services.map((s) => (
                <ServiceRow
                  key={s.uuid}
                  service={s}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteRequest}
                  updatingStatus={updatingStatus}
                  deletingUuid={deletingUuid}
                />
              ))}
            </div>
          </>
        )}

        {/* ── Mobile CTA ── */}
        {!loading && (
          <div className="sm:hidden mt-8">
            <Link
              to="/services/create"
              className="block w-full text-center rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              + Publicar novo serviço
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
