import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    fetchTransactions,
    verifyTransaction,
    getUser,
    logout,
} from "../services/api";
import Navbar from "../components/Navbar";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

// Styles
const S = {
    table: { width: "100%", borderCollapse: "collapse" },
    th: {
        padding: "1rem 1.5rem",
        textAlign: "left",
        fontSize: "0.75rem",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        color: "#64748b",
        borderBottom: "2px solid #e2e8f0",
    },
    td: { padding: "1.25rem 1.5rem", borderBottom: "1px solid #f1f5f9" },
    badge: (status) => ({
        padding: "0.35rem 0.75rem",
        borderRadius: "20px",
        fontSize: "0.8rem",
        fontWeight: 600,
        background:
            status === "pending"
                ? "#fef3c7"
                : status === "verified"
                    ? "#d1fae5"
                    : "#fee2e2",
        color:
            status === "pending"
                ? "#b45309"
                : status === "verified"
                    ? "#047857"
                    : "#991b1b",
    }),
    modal: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
    },
    modalBox: {
        background: "white",
        borderRadius: "16px",
        maxWidth: "600px",
        width: "100%",
        overflow: "hidden",
        boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
    },
};

export default function Dashboard() {
    const [txs, setTxs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [modal, setModal] = useState({ open: false, url: "", info: "" });
    const navigate = useNavigate();
    const user = getUser();

    useEffect(() => {
        if (!user || user.role !== "admin") navigate("/products");
        else loadTx();
    }, []);

    const loadTx = async () => {
        try {
            const res = await fetchTransactions();
            setTxs(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (id, status) => {
        if (!window.confirm(`Ubah status #${id} jadi "${status}"?`)) return;
        setActionLoading(id);
        try {
            await verifyTransaction(id, status);
            await loadTx();
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(null);
        }
    };

    const handleExport = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:3000/transactions/export", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Gagal export");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `laporan-${new Date().toISOString().split("T")[0]}.pdf`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert(err.message);
        }
    };

    const stats = {
        total: txs.length,
        pending: txs.filter((t) => t.status === "pending").length,
        verified: txs.filter((t) => t.status === "verified").length,
        revenue: txs
            .filter((t) => t.status === "verified")
            .reduce((s, t) => s + (t.total_price || 0), 0),
    };

    // Proses data untuk chart (7 hari terakhir)
    const chartData = useMemo(() => {
        const grouped = {};
        txs
            .filter((t) => t.status === "verified")
            .forEach((t) => {
                const date = new Date(t.createdAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                });
                grouped[date] = (grouped[date] || 0) + (t.total_price || 0);
            });
        return Object.entries(grouped)
            .map(([date, revenue]) => ({ date, revenue }))
            .slice(-7);
    }, [txs]);

    if (loading)
        return (
            <div className="page">
                <Navbar />
                <main className="main container text-center">Memuat dashboard...</main>
            </div>
        );

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container">
                    {/* Header */}
                    <div
                        className="flex flex-between mb-3"
                        style={{ alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}
                    >
                        <div>
                            <h1 style={{ margin: 0, fontSize: "1.8rem" }}>Dashboard Admin</h1>
                            <p
                                style={{ margin: "0.25rem 0 0 0", color: "var(--text-muted)" }}
                            >
                                Pantau transaksi dan kelola pesanan
                            </p>
                        </div>
                        <div className="flex gap-2" style={{ alignItems: "center" }}>
                            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                                {new Date().toLocaleDateString("id-ID", {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                })}
                            </span>
                            <button
                                onClick={handleExport}
                                className="btn btn-outline"
                                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
                            >
                                Export
                            </button>
                            <button
                                onClick={() => {
                                    logout();
                                    navigate("/login");
                                }}
                                className="btn btn-outline"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div
                        className="grid mb-3"
                        style={{
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        }}
                    >
                        {[
                            { l: "Total", v: stats.total, c: "var(--primary)" },
                            { l: "Pending", v: stats.pending, c: "#b45309" },
                            { l: "Berhasil", v: stats.verified, c: "#047857" },
                            {
                                l: "Pendapatan",
                                v: `Rp ${stats.revenue.toLocaleString("id-ID")}`,
                                c: "var(--accent)",
                            },
                        ].map((s, i) => (
                            <div
                                key={i}
                                className="card"
                                style={{ padding: "1.5rem", borderLeft: `4px solid ${s.c}` }}
                            >
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: "0.8rem",
                                        textTransform: "uppercase",
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    {s.l}
                                </p>
                                <h2
                                    style={{
                                        margin: "0.5rem 0 0 0",
                                        fontSize: "2rem",
                                        fontWeight: 700,
                                        color: s.c,
                                    }}
                                >
                                    {s.v}
                                </h2>
                            </div>
                        ))}
                    </div>

                    {chartData.length > 0 && (
                        <div
                            className="card"
                            style={{ padding: "1.5rem", marginBottom: "1.5rem" }}
                        >
                            <h3 style={{ margin: "0 0 1rem 0", fontSize: "1.1rem" }}>
                                Grafik Pendapatan (7 Hari Terakhir)
                            </h3>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                                    <YAxis
                                        stroke="#64748b"
                                        fontSize={12}
                                        tickFormatter={(v) =>
                                            v >= 1000000
                                                ? `Rp ${(v / 1000000).toFixed(1)}jt`
                                                : `Rp ${v.toLocaleString()}`
                                        }
                                    />
                                    <Tooltip
                                        formatter={(val) => `Rp ${val.toLocaleString("id-ID")}`}
                                        contentStyle={{
                                            borderRadius: "8px",
                                            border: "none",
                                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                            fontSize: "0.85rem",
                                        }}
                                    />
                                    <Bar
                                        dataKey="revenue"
                                        fill="var(--primary)"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {/* Table */}
                    <div className="card" style={{ overflow: "hidden" }}>
                        <div
                            style={{
                                padding: "1.5rem 2rem",
                                borderBottom: "1px solid var(--border)",
                                background: "#fafbfc",
                            }}
                        >
                            <h3 style={{ margin: 0 }}>Transaksi Terbaru</h3>
                        </div>
                        <div style={{ overflowX: "auto" }}>
                            <table style={S.table}>
                                <thead>
                                    <tr>
                                        {[
                                            "ID",
                                            "Pelanggan",
                                            "Produk",
                                            "Qty",
                                            "Total",
                                            "Status",
                                            "Bukti",
                                            "Aksi",
                                        ].map((h, i) => (
                                            <th
                                                key={i}
                                                style={{
                                                    ...S.th,
                                                    textAlign: ["Total", "Qty", "Aksi"].includes(h)
                                                        ? "right"
                                                        : ["Status", "Bukti", "Qty"].includes(h)
                                                            ? "center"
                                                            : "left",
                                                }}
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {txs.slice(0, 10).map((t) => {
                                        const proof = t.payment?.payment_proof
                                            ? `http://localhost:3000/uploads/${t.payment.payment_proof}`
                                            : null;
                                        return (
                                            <tr
                                                key={t.id_transaction}
                                                style={{ transition: "background 0.2s" }}
                                                onMouseEnter={(e) =>
                                                    (e.currentTarget.style.background = "#f8fafc")
                                                }
                                                onMouseLeave={(e) =>
                                                    (e.currentTarget.style.background = "#fff")
                                                }
                                            >
                                                <td
                                                    style={{
                                                        ...S.td,
                                                        fontFamily: "monospace",
                                                        color: "#3b82f6",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    #{t.id_transaction}
                                                </td>
                                                <td style={S.td}>
                                                    <div style={{ fontWeight: 600 }}>
                                                        {t.user?.name || "-"}
                                                    </div>
                                                    <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                                                        {t.user?.email || ""}
                                                    </div>
                                                </td>
                                                <td style={{ ...S.td, maxWidth: "200px" }}>
                                                    <div
                                                        style={{
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        {t.product?.product_name || "-"}
                                                    </div>
                                                </td>
                                                <td
                                                    style={{
                                                        ...S.td,
                                                        textAlign: "center",
                                                        fontWeight: 500,
                                                    }}
                                                >
                                                    {t.quantity}
                                                </td>
                                                <td
                                                    style={{
                                                        ...S.td,
                                                        textAlign: "right",
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    Rp {(t.total_price || 0).toLocaleString("id-ID")}
                                                </td>
                                                <td style={{ ...S.td, textAlign: "center" }}>
                                                    <span style={S.badge(t.status)}>{t.status}</span>
                                                </td>
                                                <td style={{ ...S.td, textAlign: "center" }}>
                                                    {proof ? (
                                                        <button
                                                            onClick={() =>
                                                                setModal({
                                                                    open: true,
                                                                    url: proof,
                                                                    info: `#${t.id_transaction} - ${t.user?.name}`,
                                                                })
                                                            }
                                                            style={{
                                                                background: "var(--primary)",
                                                                color: "#fff",
                                                                border: "none",
                                                                borderRadius: "8px",
                                                                padding: "0.5rem 0.75rem",
                                                                cursor: "pointer",
                                                                fontSize: "0.85rem",
                                                            }}
                                                        >
                                                            Lihat
                                                        </button>
                                                    ) : (
                                                        <span style={{ color: "#94a3b8" }}>—</span>
                                                    )}
                                                </td>
                                                <td style={{ ...S.td, textAlign: "right" }}>
                                                    {t.status === "pending" ? (
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                gap: "0.5rem",
                                                                justifyContent: "flex-end",
                                                            }}
                                                        >
                                                            <button
                                                                onClick={() =>
                                                                    handleVerify(t.id_transaction, "verified")
                                                                }
                                                                disabled={actionLoading === t.id_transaction}
                                                                style={{
                                                                    padding: "0.5rem 0.75rem",
                                                                    background: "#047857",
                                                                    color: "#fff",
                                                                    border: "none",
                                                                    borderRadius: "6px",
                                                                    cursor: "pointer",
                                                                    opacity:
                                                                        actionLoading === t.id_transaction
                                                                            ? 0.6
                                                                            : 1,
                                                                }}
                                                            >
                                                                ✓
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    handleVerify(t.id_transaction, "rejected")
                                                                }
                                                                disabled={actionLoading === t.id_transaction}
                                                                style={{
                                                                    padding: "0.5rem 0.75rem",
                                                                    background: "#fff",
                                                                    color: "#ef4444",
                                                                    border: "1px solid #fecaca",
                                                                    borderRadius: "6px",
                                                                    cursor: "pointer",
                                                                    opacity:
                                                                        actionLoading === t.id_transaction
                                                                            ? 0.6
                                                                            : 1,
                                                                }}
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span
                                                            style={{ color: "#94a3b8", fontSize: "0.85rem" }}
                                                        >
                                                            Selesai
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {txs.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                style={{
                                                    padding: "4rem",
                                                    textAlign: "center",
                                                    color: "#64748b",
                                                }}
                                            >
                                                Belum ada transaksi
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Preview Bukti */}
            {modal.open && (
                <div
                    style={S.modal}
                    onClick={() => setModal({ ...modal, open: false })}
                >
                    <div style={S.modalBox} onClick={(e) => e.stopPropagation()}>
                        <div
                            style={{
                                padding: "1rem 1.5rem",
                                borderBottom: "1px solid var(--border)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <strong>{modal.info}</strong>
                            <button
                                onClick={() => setModal({ ...modal, open: false })}
                                style={{
                                    background: "none",
                                    border: "none",
                                    fontSize: "1.5rem",
                                    cursor: "pointer",
                                    color: "#64748b",
                                }}
                            >
                                ✕
                            </button>
                        </div>
                        <div
                            style={{
                                padding: "1.5rem",
                                background: "#f8fafc",
                                textAlign: "center",
                            }}
                        >
                            <img
                                src={modal.url}
                                alt="Bukti"
                                style={{
                                    width: "100%",
                                    maxHeight: "400px",
                                    objectFit: "contain",
                                    borderRadius: "8px",
                                }}
                            />
                        </div>
                        <div
                            style={{
                                padding: "1rem 1.5rem",
                                borderTop: "1px solid var(--border)",
                                textAlign: "right",
                            }}
                        >
                            <button
                                onClick={() => setModal({ ...modal, open: false })}
                                className="btn btn-outline"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
