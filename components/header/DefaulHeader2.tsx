'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import HeaderNavContent from "./HeaderNavContent";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";

const DefaulHeader2 = () => {
  const [navbar, setNavbar] = useState(false);
  const [theme, setTheme] = useState<string>('light');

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

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    const next = saved || 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  const { data: session } = useSession();

  return (
    // <!-- Main Header-->
    <header
      className={`main-header -type-2 ${navbar ? "fixed-header animated slideInDown" : ""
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
          <div className="btn-box">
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

export default DefaulHeader2;
