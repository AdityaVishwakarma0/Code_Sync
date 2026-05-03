import ReactDOM from "react-dom/client"
import App from "./App.tsx"
import AppProvider from "./context/AppProvider.tsx"
import { AuthProvider } from "./context/AuthContext.tsx"
import "@/styles/global.css"

ReactDOM.createRoot(document.getElementById("root")!).render(
    <AuthProvider>
        <AppProvider>
            <App />
        </AppProvider>
    </AuthProvider>,
)
