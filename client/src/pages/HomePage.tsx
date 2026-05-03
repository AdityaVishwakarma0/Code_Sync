import illustration from "@/assets/illustration.svg"
import FormComponent from "@/components/forms/FormComponent"
import Navbar from "@/components/common/Navbar"

function HomePage() {
    return (
        <div className="flex min-h-screen flex-col bg-dark text-light">
            <Navbar />
            <main className="flex flex-1 items-center justify-center">
                <div className="my-12 flex w-full flex-col items-center justify-evenly sm:flex-row sm:pt-0">
                    <div className="flex w-full animate-up-down justify-center sm:w-1/2 sm:pl-4">
                        <img
                            src={illustration}
                            alt="Code Sync Illustration"
                            className="mx-auto w-[250px] sm:w-[400px]"
                        />
                    </div>
                    <div className="flex w-full items-center justify-center sm:w-1/2">
                        <FormComponent />
                    </div>
                </div>
            </main>
        </div>
    )
}

export default HomePage
