'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import HeaderNavContent from "./HeaderNavContent";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import ThemeToggleSimple from "../common/ThemeToggleSimple";

const DefaulHeader = () => {
  const [navbar, setNavbar] = useState(false);

  const changeBackground = () => {
    if (window.scrollY >= 100) {
      setNavbar(true);
    } else {
      setNavbar(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", changeBackground);
  }, []);

  const { data: session } = useSession();

  return (
    // <!-- Main Header-->
    <header
      className={`main-header -type-1 dark:bg-gray-900 dark:border-b dark:border-gray-700 ${navbar ? "fixed-header animated slideInDown" : ""
        }`}
    >
      {/* <!-- Main box --> */}
      <div className="main-box">
        {/* <!--Nav Outer --> */}
        <div className="nav-outer">
          <div className="logo-box">
            <div className="logo">
              <Link href="/">
                <Image
                  width={154}
                  height={50}
                  src="/images/HireBlue-banner-logo.png"
                  alt="HireBlue Lion - Compliance-First Staffing Platform"
                  className="logo-image"
                />
              </Link>
            </div>
          </div>
          {/* End .logo-box */}

          <HeaderNavContent />
          {/* <!-- Main Menu End--> */}
        </div>
        {/* End .nav-outer */}

        <div className="outer-box">
          <div className="btn-box d-flex align-items-center">
            <ThemeToggleSimple className="me-3" />
            {session?.user ? (
              <>
                <Link
                  href={session.user.role === 'employer' ? '/employers-dashboard/dashboard' : '/candidates-dashboard/dashboard'}
                  className="theme-btn btn-style-one me-2"
                >
                  Dashboard
                </Link>
                <button className="theme-btn btn-style-three" onClick={() => signOut({ callbackUrl: '/' })}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <a
                  href="#"
                  className="theme-btn btn-style-one call-modal"
                  data-bs-toggle="modal"
                  data-bs-target="#loginPopupModal"
                >
                  Login / Register
                </a>
                <Link
                  href="/employers"
                  className="theme-btn btn-style-one btn-white"
                >
                  Find Employers
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default DefaulHeader;
