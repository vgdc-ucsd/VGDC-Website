"use client"

import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import { IoLogOut } from "react-icons/io5";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { FaDiscord } from "react-icons/fa";

export default function LoginButton(
  { className = "", signOutRedirect, signInRedirect }
    : { className?: string, signOutRedirect?: string, signInRedirect?: string }
) {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const isAuthenticated = status === "authenticated"
  const isOfficer = session?.user.role == "officer"

  // Close dropdown when window is resized to mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) { // md breakpoint
        setOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isAuthenticated) {
    const userName = session.discordUser?.serverName ?? session.discordUser?.globalName ?? session.user.name ?? "User";
    const userImage = session.user?.image ?? undefined;
    const initials = userName
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <div className={className}>
        {/* Desktop View - Dropdown */}
        {/* we love hamburgerrr */}
        <div>
          <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 hover:text-gray-600 transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={userImage} alt={userName} />
                  <AvatarFallback className="bg-white text-black text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-text-grey text-lg font-light">{userName}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent className="bg-background-grey border-none" >
                {isOfficer && <>
                  <DropdownMenuItem
                    className="cursor-pointer text-text-white"
                  >
                    <Link href="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="mx-1" />
                </>}
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: signOutRedirect })}
                  className="cursor-pointer text-text-white"
                >
                  Sign Out
                  <IoLogOut className="ml-auto" />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenu>
        </div>

        {/* Mobile View*/}
        {/* <div className="flex md:hidden items-center gap-3"> */}
        {/*   <Avatar className="h-8 w-8"> */}
        {/*     <AvatarImage src={userImage} alt={userName} /> */}
        {/*     <AvatarFallback className="bg-white text-black text-xs"> */}
        {/*       {initials} */}
        {/*     </AvatarFallback> */}
        {/*   </Avatar> */}
        {/*   <span className="text-text-grey text-lg font-light">{userName}</span> */}
        {/*   <Button */}
        {/*     onClick={() => signOut()} */}
        {/*     variant="outline" */}
        {/*     size="sm" */}
        {/*     className="ml-auto bg-black text-text-grey border-white/20 hover:text-gray-600 hover:bg-black" */}
        {/*   > */}
        {/*     Sign Out */}
        {/*   </Button> */}
        {/* </div> */}
      </div>
    );
  }

  return (
    <Button
      onClick={() => signIn("discord", { callbackUrl: signInRedirect && `${signInRedirect}?signIn=Success`})}
      variant="outline"
      className={cn("md:w-auto bg-black text-text-grey border-white/20 hover:text-gray-600 hover:bg-black", className)}
    >
      <FaDiscord size={24} className="inline relative mr-2" />
      Sign in
    </Button>
  );
}
