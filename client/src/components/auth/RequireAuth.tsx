import { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"

type Props = {
    children: ReactNode
    requireAdmin?: boolean
}

const RequireAuth = ({ children, requireAdmin = false }: Props) => {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-dark text-light">
                <p>Loading...</p>
            </div>
        )
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname }}
            />
        )
    }

    if (requireAdmin && user.role !== "admin") {
        return <Navigate to="/rooms" replace />
    }

    return <>{children}</>
}

export default RequireAuth
