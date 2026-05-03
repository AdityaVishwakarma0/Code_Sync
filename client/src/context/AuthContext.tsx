import {
    ReactNode,
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react"

export type AuthUser = {
    id: string
    username: string
    email: string
    role: "user" | "admin"
    createdAt?: string
}

type AuthContextType = {
    user: AuthUser | null
    loading: boolean
    login: (username: string, password: string) => Promise<void>
    signup: (
        username: string,
        email: string,
        password: string,
    ) => Promise<void>
    logout: () => Promise<void>
    refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = (): AuthContextType => {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error("useAuth must be used within AuthProvider")
    return ctx
}

const apiFetch = async (path: string, init?: RequestInit) => {
    const res = await fetch(`/api${path}`, {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(init?.headers || {}),
        },
        ...init,
    })
    let data: any = null
    try {
        data = await res.json()
    } catch {
        // ignore
    }
    if (!res.ok) {
        const msg = data?.message || `Request failed with ${res.status}`
        throw new Error(msg)
    }
    return data
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        try {
            const data = await apiFetch("/auth/me")
            setUser(data?.user ?? null)
        } catch {
            setUser(null)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    const login = useCallback(async (username: string, password: string) => {
        const data = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        })
        setUser(data.user)
    }, [])

    const signup = useCallback(
        async (username: string, email: string, password: string) => {
            const data = await apiFetch("/auth/signup", {
                method: "POST",
                body: JSON.stringify({ username, email, password }),
            })
            setUser(data.user)
        },
        [],
    )

    const logout = useCallback(async () => {
        try {
            await apiFetch("/auth/logout", { method: "POST" })
        } catch {
            // ignore
        }
        setUser(null)
    }, [])

    return (
        <AuthContext.Provider
            value={{ user, loading, login, signup, logout, refresh }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext
