"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter, usePathname, redirect } from "next/navigation"
import { toast, type Toast } from "@/components/ui/use-toast"
import Confetti from "react-confetti"
import { motion } from "framer-motion"
import { useSession } from "next-auth/react"
import { getOfficerBioFormInitialValues } from "@/lib/form-actions"

// In seconds.
const NOTIFICATION_DURATION = 5

export default function QueryParamHandler() {
  const query = useSearchParams()
  const router = useRouter()
  const pathName = usePathname()
  const { data: session } = useSession()
  const [toastSet, setToastSet] = useState<Set<string>>(new Set<string>())

  const toastIfNotPresent = (props: Toast, identifier: string, duration = NOTIFICATION_DURATION) => {
    if (toastSet.has(identifier)) return

    const { dismiss } = toast(props)

    const updatedSet = new Set(toastSet)
    updatedSet.add(identifier)
    setToastSet(updatedSet)

    setTimeout(() => {
      dismiss()

      const updatedSet = new Set(toastSet)
      updatedSet.delete(identifier)
      setToastSet(updatedSet)
    }, duration * 1000)
  }

  const [windowSize, setWindowSize] = useState({
    width: 300,
    height: 300,
  })

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      })
    }
    window.addEventListener("resize", handleResize)
    handleResize()
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (query.get("error") == "Callback") {
      redirect(`${query.get("callbackUrl")}?error=AccessDenied`)
    } else if (query.get("error") == "AccessDenied") {
      const updatedQuery = new URLSearchParams(query.toString())
      updatedQuery.delete("error")
      const queryString = updatedQuery.toString()

      toastIfNotPresent({
        title: "Sign in failed",
        description: "Make sure to use an account that is a VGDC Discord server member."
      }, "failed-sign-in")

      const newUrl = `${pathName}${queryString ? "?" + queryString : ""}`
      router.replace(newUrl, { scroll: false })
    } else if (query.get("signIn") == "Success") {
      const updatedQuery = new URLSearchParams(query.toString())
      updatedQuery.delete("signIn")
      const queryString = updatedQuery.toString()
      toastIfNotPresent({ title: "Signed in successfully" }, "successful-sign-in")

      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), NOTIFICATION_DURATION * 1000)

      const newUrl = `${pathName}${queryString ? "?" + queryString : ""}`
      router.replace(newUrl, { scroll: false })
    }

    // Check for officer without a bio
    if (pathName !== "/profile"
      && session?.user.role === "officer"
    ) {
      getOfficerBioFormInitialValues().then((value) => {
        if (value === null) {
          toastIfNotPresent({
            title: "Welcome new officer!",
            description: "Please complete your profile",
          }, "new-officer-signin")
          redirect("/profile")
        }
      })
    }
  }, [pathName, query, session])

  return showConfetti &&
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: NOTIFICATION_DURATION, ease: "easeIn" }}
    >
      <Confetti width={windowSize.width} height={windowSize.height * 0.5}/>
    </motion.div>
}
