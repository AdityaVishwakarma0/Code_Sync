import { FormEvent, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import logo from "@/assets/logo.svg"
import { useAuth } from "@/context/AuthContext"

const SignupPage = () => {
    const { signup } = useAuth()
    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!username.trim() || !email.trim() || !password) {
            toast.error("Please fill in all fields")
            return
        }
        if (password.length < 6) {
            toast.error("Password must be at least 6 characters")
            return
        }
        if (password !== confirm) {
            toast.error("Passwords do not match")
            return
        }
        setSubmitting(true)
        try {
            await signup(username.trim(), email.trim(), password)
            toast.success("Account created!")
            navigate("/rooms", { replace: true })
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Sign up failed")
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
                <h1 className="mb-1 text-2xl font-semibold">Create your account</h1>
                <p className="mb-6 text-sm text-light/70">
                    Start collaborating in seconds.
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
                        <span className="text-light/80">Email</span>
                        <input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="rounded bg-dark px-3 py-2 text-light outline-none ring-1 ring-darkHover focus:ring-primary"
                            placeholder="you@example.com"
                            disabled={submitting}
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-sm">
                        <span className="text-light/80">Password</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="rounded bg-dark px-3 py-2 text-light outline-none ring-1 ring-darkHover focus:ring-primary"
                            placeholder="At least 6 characters"
                            disabled={submitting}
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-sm">
                        <span className="text-light/80">Confirm password</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            className="rounded bg-dark px-3 py-2 text-light outline-none ring-1 ring-darkHover focus:ring-primary"
                            placeholder="Repeat your password"
                            disabled={submitting}
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 rounded bg-primary py-2.5 font-semibold text-dark transition hover:bg-primary/90 disabled:opacity-60"
                    >
                        {submitting ? "Creating account..." : "Create account"}
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-light/70">
                    Already have an account?{" "}
                    <Link to="/login" className="text-primary hover:underline">
                        Log in
                    </Link>
                </p>
            </div>
            <Link to="/" className="mt-6 text-xs text-light/60 hover:text-light">
                ← Back to home
            </Link>
        </div>
    )
}

export default SignupPage
