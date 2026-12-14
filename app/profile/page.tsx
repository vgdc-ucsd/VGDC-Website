import OfficerBioForm from "@/components/dashboard/forms/OfficerBioForm"
import Footer from "@/components/global/Footer"
import Navbar from "@/components/global/Navbar"
import PageSection from "@/components/global/PageSection"
import { auth } from "@/lib/auth"
import { getOfficerBioFormInitialValues } from "@/lib/form-actions"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()

  if (!((session?.user as any)?.role == "officer")) {
    redirect("/unauthorized?redirect=/profile")
  }

  return (
    <main className="min-h-screen bg-background-black">
      <Navbar />
      <PageSection>
        <OfficerBioForm initialValues={await getOfficerBioFormInitialValues() ?? undefined}/>
      </PageSection>
      <Footer />
    </main>
  )
}
