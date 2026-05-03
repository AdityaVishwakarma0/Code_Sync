import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import Navbar from "@/components/common/Navbar"

type AdminUser = {
    id: string
    username: string
    email: string
    role: "user" | "admin"
    createdAt: string
}

type Stats = {
    totalUsers: number
    totalAdmins: number
    totalFiles: number
}

const apiFetch = async (path: string, init?: RequestInit) => {
    const res = await fetch(`/api${path}`, {
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
        ...init,
    })
    let data: any = null
    try {
        data = await res.json()
    } catch {
        // ignore
    }
    if (!res.ok) {
        throw new Error(data?.message || `Request failed: ${res.status}`)
    }
    return data
}

const AdminPage = () => {
    const [users, setUsers] = useState<AdminUser[]>([])
    const [stats, setStats] = useState<Stats | null>(null)
    const [loading, setLoading] = useState(true)

    const load = async () => {
        setLoading(true)
        try {
            const [u, s] = await Promise.all([
                apiFetch("/admin/users"),
                apiFetch("/admin/stats"),
            ])
            setUsers(u.users || [])
            setStats(s.stats || null)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to load")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const handleDelete = async (id: string, username: string) => {
        if (!confirm(`Delete user ${username}? This cannot be undone.`)) return
        try {
            await apiFetch(`/admin/users/${id}`, { method: "DELETE" })
            toast.success("User deleted")
            await load()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed")
        }
    }

    const handleToggleRole = async (id: string, role: "user" | "admin") => {
        const next = role === "admin" ? "user" : "admin"
        try {
            await apiFetch(`/admin/users/${id}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role: next }),
            })
            toast.success(`Role updated to ${next}`)
            await load()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Update failed")
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-dark text-light">
            <Navbar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
                <h1 className="mb-1 text-3xl font-semibold">Admin dashboard</h1>
                <p className="mb-8 text-light/70">
                    Manage users and review platform activity.
                </p>

                <section className="mb-10 grid gap-4 sm:grid-cols-3">
                    <StatCard label="Total users" value={stats?.totalUsers} />
                    <StatCard label="Admins" value={stats?.totalAdmins} />
                    <StatCard label="Saved files" value={stats?.totalFiles} />
                </section>

                <section className="overflow-hidden rounded-lg border border-darkHover">
                    <div className="border-b border-darkHover bg-darkHover/40 px-5 py-3">
                        <h2 className="font-semibold">Users</h2>
                    </div>
                    {loading ? (
                        <p className="px-5 py-6 text-sm text-light/70">Loading...</p>
                    ) : users.length === 0 ? (
                        <p className="px-5 py-6 text-sm text-light/70">No users yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-darkHover/20 text-light/70">
                                    <tr>
                                        <th className="px-5 py-3">Username</th>
                                        <th className="px-5 py-3">Email</th>
                                        <th className="px-5 py-3">Role</th>
                                        <th className="px-5 py-3">Joined</th>
                                        <th className="px-5 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr
                                            key={u.id}
                                            className="border-t border-darkHover"
                                        >
                                            <td className="px-5 py-3 font-medium">
                                                {u.username}
                                            </td>
                                            <td className="px-5 py-3 text-light/80">
                                                {u.email}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className={
                                                        u.role === "admin"
                                                            ? "rounded bg-primary px-2 py-0.5 text-xs font-semibold text-dark"
                                                            : "rounded bg-darkHover px-2 py-0.5 text-xs"
                                                    }
                                                >
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-light/70">
                                                {new Date(
                                                    u.createdAt,
                                                ).toLocaleDateString()}
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <button
                                                    onClick={() =>
                                                        handleToggleRole(
                                                            u.id,
                                                            u.role,
                                                        )
                                                    }
                                                    className="mr-2 rounded bg-darkHover px-3 py-1 text-xs hover:bg-darkHover/70"
                                                >
                                                    Make{" "}
                                                    {u.role === "admin"
                                                        ? "user"
                                                        : "admin"}
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleDelete(u.id, u.username)
                                                    }
                                                    className="rounded bg-danger/80 px-3 py-1 text-xs hover:bg-danger"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    )
}

const StatCard = ({ label, value }: { label: string; value?: number }) => (
    <div className="rounded-lg border border-darkHover bg-darkHover/30 p-5">
        <div className="text-sm text-light/70">{label}</div>
        <div className="mt-2 text-3xl font-semibold text-primary">
            {value ?? "—"}
        </div>
    </div>
)

export default AdminPage
