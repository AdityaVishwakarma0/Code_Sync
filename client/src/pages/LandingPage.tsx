import { Link } from "react-router-dom"
import illustration from "@/assets/illustration.svg"
import Navbar from "@/components/common/Navbar"

const features = [
    {
        title: "Real-time collaboration",
        body: "Edit code together with your team. Every keystroke and cursor move syncs instantly across everyone in the room.",
    },
    {
        title: "Multi-file workspaces",
        body: "Create folders and files, organize your project, and keep work safely on your account between sessions.",
    },
    {
        title: "Built-in chat & drawing",
        body: "Talk through ideas with the integrated group chat and sketch on the shared whiteboard without leaving the editor.",
    },
    {
        title: "Powerful editor",
        body: "Syntax highlighting for dozens of languages, themes you can change on the fly, and instant code execution.",
    },
]

const LandingPage = () => {
    return (
        <div className="flex min-h-screen flex-col bg-dark text-light">
            <Navbar />
            <main className="flex-1">
                <section className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-6 py-16 sm:flex-row sm:py-24">
                    <div className="flex w-full flex-col gap-6 sm:w-1/2">
                        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
                            Code together,
                            <br />
                            <span className="text-primary">in real time.</span>
                        </h1>
                        <p className="max-w-md text-base text-light/80 sm:text-lg">
                            Code Sync is a collaborative editor where teams pair, prototype,
                            and ship together. Sign up to save your files and rooms.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                to="/signup"
                                className="rounded bg-primary px-5 py-2.5 font-semibold text-dark hover:bg-primary/90"
                            >
                                Get started — it's free
                            </Link>
                            <Link
                                to="/login"
                                className="rounded border border-darkHover px-5 py-2.5 text-light hover:bg-darkHover"
                            >
                                I already have an account
                            </Link>
                        </div>
                    </div>
                    <div className="flex w-full justify-center sm:w-1/2">
                        <img
                            src={illustration}
                            alt="Code Sync collaboration"
                            className="w-[260px] animate-up-down sm:w-[420px]"
                        />
                    </div>
                </section>

                <section className="border-t border-darkHover bg-dark">
                    <div className="mx-auto max-w-6xl px-6 py-16">
                        <h2 className="mb-10 text-center text-2xl font-semibold sm:text-3xl">
                            Everything you need to build, together
                        </h2>
                        <div className="grid gap-6 sm:grid-cols-2">
                            {features.map((f) => (
                                <div
                                    key={f.title}
                                    className="rounded-lg border border-darkHover bg-darkHover/40 p-6"
                                >
                                    <h3 className="mb-2 text-lg font-semibold text-primary">
                                        {f.title}
                                    </h3>
                                    <p className="text-sm text-light/80">{f.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-t border-darkHover">
                    <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-12 text-center">
                        <h2 className="text-2xl font-semibold sm:text-3xl">
                            Ready to start a session?
                        </h2>
                        <p className="max-w-xl text-light/80">
                            Create an account to save your files, then create a room and
                            invite your collaborators.
                        </p>
                        <Link
                            to="/signup"
                            className="rounded bg-primary px-5 py-2.5 font-semibold text-dark hover:bg-primary/90"
                        >
                            Create your account
                        </Link>
                    </div>
                </section>
            </main>
            <footer className="border-t border-darkHover py-6 text-center text-xs text-light/60">
                Code Sync &copy; {new Date().getFullYear()}
            </footer>
        </div>
    )
}

export default LandingPage
