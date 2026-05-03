import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import toast from "react-hot-toast"
import CodeMirror, { Extension } from "@uiw/react-codemirror"
import {
    LanguageName,
    loadLanguage,
} from "@uiw/codemirror-extensions-langs"
import { tokyoNightStorm } from "@uiw/codemirror-themes-all"
import Navbar from "@/components/common/Navbar"

type FileDetail = {
    id: string
    name: string
    content: string
    language?: string
    updatedAt: string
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

const FileEditorPage = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [file, setFile] = useState<FileDetail | null>(null)
    const [content, setContent] = useState("")
    const [name, setName] = useState("")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [dirty, setDirty] = useState(false)
    const [extensions, setExtensions] = useState<Extension[]>([])
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        if (!id) return
        let cancelled = false
        ;(async () => {
            try {
                const data = await apiFetch(`/files/${id}`)
                if (cancelled) return
                setFile(data.file)
                setContent(data.file.content || "")
                setName(data.file.name)
            } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to load")
                navigate("/files")
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [id, navigate])

    useEffect(() => {
        if (!file?.language) {
            setExtensions([])
            return
        }
        const ext = loadLanguage(file.language as LanguageName)
        setExtensions(ext ? [ext] : [])
    }, [file?.language])

    const save = async () => {
        if (!id || !file) return
        setSaving(true)
        try {
            const data = await apiFetch(`/files/${id}`, {
                method: "PUT",
                body: JSON.stringify({ name: name.trim() || file.name, content }),
            })
            setFile(data.file)
            setDirty(false)
            toast.success("Saved")
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Save failed")
        } finally {
            setSaving(false)
        }
    }

    useEffect(() => {
        if (!dirty) return
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(() => {
            save()
        }, 1500)
        return () => {
            if (saveTimer.current) clearTimeout(saveTimer.current)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [content, name])

    const handleChange = (value: string) => {
        setContent(value)
        setDirty(true)
    }

    const handleNameChange = (value: string) => {
        setName(value)
        setDirty(true)
    }

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col bg-dark text-light">
                <Navbar />
                <div className="flex flex-1 items-center justify-center">
                    Loading file...
                </div>
            </div>
        )
    }

    if (!file) return null

    return (
        <div className="flex min-h-screen flex-col bg-dark text-light">
            <Navbar />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/files"
                            className="text-sm text-light/70 hover:text-light"
                        >
                            ← My Files
                        </Link>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            className="rounded bg-darkHover px-3 py-1.5 text-lg font-medium outline-none ring-1 ring-darkHover focus:ring-primary"
                        />
                        <span className="text-xs text-light/60">
                            {file.language || "plain"}
                        </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                        <span className="text-light/60">
                            {dirty
                                ? "Unsaved changes"
                                : `Saved ${new Date(file.updatedAt).toLocaleTimeString()}`}
                        </span>
                        <button
                            onClick={save}
                            disabled={saving || !dirty}
                            className="rounded bg-primary px-4 py-1.5 text-sm font-semibold text-dark hover:bg-primary/90 disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-hidden rounded-lg border border-darkHover">
                    <CodeMirror
                        value={content}
                        onChange={handleChange}
                        height="70vh"
                        theme={tokyoNightStorm}
                        extensions={extensions}
                        basicSetup={{ lineNumbers: true, foldGutter: true }}
                    />
                </div>
                <p className="mt-3 text-xs text-light/50">
                    Auto-saves about a second after you stop typing.
                </p>
            </main>
        </div>
    )
}

export default FileEditorPage
