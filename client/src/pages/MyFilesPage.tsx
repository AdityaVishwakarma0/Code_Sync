import { FormEvent, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import Navbar from "@/components/common/Navbar"

type FileSummary = {
    id: string
    name: string
    language?: string
    roomId?: string | null
    createdAt: string
    updatedAt: string
}

const LANGUAGES = [
    "javascript",
    "typescript",
    "python",
    "java",
    "cpp",
    "c",
    "go",
    "rust",
    "html",
    "css",
    "json",
    "markdown",
    "sql",
    "shell",
    "plain",
]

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

const MyFilesPage = () => {
    const navigate = useNavigate()
    const [files, setFiles] = useState<FileSummary[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreate, setShowCreate] = useState(false)
    const [newName, setNewName] = useState("")
    const [newLang, setNewLang] = useState("javascript")
    const [creating, setCreating] = useState(false)

    const load = async () => {
        setLoading(true)
        try {
            const data = await apiFetch("/files")
            setFiles(data.files || [])
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to load")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault()
        if (!newName.trim()) {
            toast.error("Enter a file name")
            return
        }
        setCreating(true)
        try {
            const data = await apiFetch("/files", {
                method: "POST",
                body: JSON.stringify({
                    name: newName.trim(),
                    language: newLang,
                    content: "",
                }),
            })
            toast.success("File created")
            setShowCreate(false)
            setNewName("")
            navigate(`/files/${data.file.id}`)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Create failed")
        } finally {
            setCreating(false)
        }
    }

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Delete "${name}"?`)) return
        try {
            await apiFetch(`/files/${id}`, { method: "DELETE" })
            toast.success("Deleted")
            await load()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed")
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-dark text-light">
            <Navbar />
            <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-semibold">My Files</h1>
                        <p className="mt-1 text-sm text-light/70">
                            Code snippets you've saved to your account.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowCreate(true)}
                        className="rounded bg-primary px-4 py-2 font-semibold text-dark hover:bg-primary/90"
                    >
                        + New file
                    </button>
                </div>

                {showCreate && (
                    <form
                        onSubmit={handleCreate}
                        className="mb-6 flex flex-col gap-3 rounded-lg border border-darkHover bg-darkHover/30 p-4 sm:flex-row sm:items-end"
                    >
                        <label className="flex-1 text-sm">
                            <span className="mb-1 block text-light/80">File name</span>
                            <input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. utils.ts"
                                disabled={creating}
                                className="w-full rounded bg-dark px-3 py-2 outline-none ring-1 ring-darkHover focus:ring-primary"
                            />
                        </label>
                        <label className="text-sm">
                            <span className="mb-1 block text-light/80">Language</span>
                            <select
                                value={newLang}
                                onChange={(e) => setNewLang(e.target.value)}
                                disabled={creating}
                                className="rounded bg-dark px-3 py-2 outline-none ring-1 ring-darkHover focus:ring-primary"
                            >
                                {LANGUAGES.map((l) => (
                                    <option key={l} value={l}>
                                        {l}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                disabled={creating}
                                className="rounded bg-primary px-4 py-2 font-semibold text-dark hover:bg-primary/90 disabled:opacity-60"
                            >
                                {creating ? "Creating..." : "Create"}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowCreate(false)}
                                disabled={creating}
                                className="rounded bg-darkHover px-4 py-2 hover:bg-darkHover/70"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <p className="text-sm text-light/70">Loading...</p>
                ) : files.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-darkHover py-12 text-center text-light/70">
                        <p className="mb-2">No saved files yet.</p>
                        <p className="text-sm">
                            Click <span className="text-primary">+ New file</span> to
                            create one.
                        </p>
                    </div>
                ) : (
                    <ul className="grid gap-3 sm:grid-cols-2">
                        {files.map((f) => (
                            <li
                                key={f.id}
                                className="flex items-center justify-between gap-3 rounded-lg border border-darkHover bg-darkHover/30 p-4"
                            >
                                <Link
                                    to={`/files/${f.id}`}
                                    className="min-w-0 flex-1"
                                >
                                    <div className="truncate font-medium hover:text-primary">
                                        {f.name}
                                    </div>
                                    <div className="mt-1 text-xs text-light/60">
                                        {f.language || "plain"} • updated{" "}
                                        {new Date(f.updatedAt).toLocaleString()}
                                    </div>
                                </Link>
                                <button
                                    onClick={() => handleDelete(f.id, f.name)}
                                    className="rounded bg-danger/80 px-3 py-1 text-xs hover:bg-danger"
                                >
                                    Delete
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    )
}

export default MyFilesPage
