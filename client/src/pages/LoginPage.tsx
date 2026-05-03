import { FormEvent, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import logo from "@/assets/logo.svg"
import { useAuth } from "@/context/AuthContext"

const LoginPage = () => {
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation() as { state?: { from?: string } }
    const from = location.state?.from || "/rooms"

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!username.trim() || !password) {
            toast.error("Enter your username and password")
            return
        }
        setSubmitting(true)
        try {
            await login(username.trim(), password)
            toast.success("Welcome back!")
            navigate(from, { replace: true })
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Login failed")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-dark px-6 py-12 text-light">
            <Link to="/" className="mb-8">
                <img src={logo} alt="Code Sync" className="h-9 w-auto" />
            </Link>
            <div className="w-full max-w-sm rounded-xl border border-darkHover bg-darkHover/30 p-8 shadow-lg">
                <h1 className="mb-1 text-2xl font-semibold">Welcome back</h1>
                <p className="mb-6 text-sm text-light/70">
                    Log in to continue collaborating.
                </p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1 text-sm">
                        <span className="text-light/80">Username</span>
                        <input
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="rounded bg-dark px-3 py-2 text-light outline-none ring-1 ring-darkHover focus:ring-primary"
                            placeholder="your-username"
                            disabled={submitting}
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-sm">
                        <span className="text-light/80">Password</span>
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="rounded bg-dark px-3 py-2 text-light outline-none ring-1 ring-darkHover focus:ring-primary"
                            placeholder="••••••••"
                            disabled={submitting}
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 rounded bg-primary py-2.5 font-semibold text-dark transition hover:bg-primary/90 disabled:opacity-60"
                    >
                        {submitting ? "Logging in..." : "Log in"}
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-light/70">
                    No account yet?{" "}
                    <Link to="/signup" className="text-primary hover:underline">
                        Create one
                    </Link>
                </p>
            </div>
            <Link to="/" className="mt-6 text-xs text-light/60 hover:text-light">
                ← Back to home
            </Link>
        </div>
    )
}

export default LoginPage
