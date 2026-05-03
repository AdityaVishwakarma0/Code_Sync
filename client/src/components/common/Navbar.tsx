import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import logo from "@/assets/logo.svg"

const Navbar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate("/")
    }

    return (
        <header className="w-full border-b border-darkHover bg-dark">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <Link to={user ? "/rooms" : "/"} className="flex items-center gap-2">
                    <img src={logo} alt="Code Sync" className="h-7 w-auto" />
                </Link>
                <div className="flex items-center gap-4 text-sm">
                    {user ? (
                        <>
                            <span className="hidden text-light/70 sm:inline">
                                {user.username}
                                {user.role === "admin" && (
                                    <span className="ml-2 rounded bg-primary px-2 py-0.5 text-xs font-semibold text-dark">
                                        ADMIN
                                    </span>
                                )}
                            </span>
                            <Link
                                to="/rooms"
                                className="rounded px-3 py-1.5 text-light hover:bg-darkHover"
                            >
                                Rooms
                            </Link>
                            <Link
                                to="/files"
                                className="rounded px-3 py-1.5 text-light hover:bg-darkHover"
                            >
                                My Files
                            </Link>
                            {user.role === "admin" && (
                                <Link
                                    to="/admin"
                                    className="rounded px-3 py-1.5 text-light hover:bg-darkHover"
                                >
                                    Admin
                                </Link>
                            )}
                            <button
                                onClick={handleLogout}
                                className="rounded bg-darkHover px-3 py-1.5 text-light hover:bg-darkHover/80"
                            >
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="rounded px-3 py-1.5 text-light hover:bg-darkHover"
                            >
                                Log in
                            </Link>
                            <Link
                                to="/signup"
                                className="rounded bg-primary px-3 py-1.5 font-semibold text-dark hover:bg-primary/90"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    )
}

export default Navbar
