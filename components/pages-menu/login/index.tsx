"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import FormContent from "../../common/form/login/FormContent";

const index = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return; // Still loading

    if (session?.user) {
      // User is already authenticated, redirect to appropriate dashboard
      switch (session.user.role) {
        case "admin":
          router.push("/admin/dashboard");
          break;
        case "recruiter":
          router.push("/recruiters-dashboard/dashboard");
          break;
        case "employer":
          router.push("/employers-dashboard/dashboard");
          break;
        case "candidate":
          router.push("/candidates-dashboard/dashboard");
          break;
        default:
          router.push("/");
          break;
      }
    }
  }, [session, status, router]);

  // Show loading while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, don't render login form (redirect will happen)
  if (session?.user) {
    return null;
  }

  return (
    <>
      {/* <!--End Main Header -->  */}<div className="login-section dark:bg-gray-900">
        <div
          className="image-layer dark:opacity-30"
          style={{ backgroundImage: "url(/images/background/12.jpg)" }}
        ></div>
        <div className="outer-box">
          {/* <!-- Login Form --> */}
          <div className="login-form default-form dark:bg-gray-800 dark:text-white">
            <FormContent />
          </div>
          {/* <!--End Login Form --> */}
        </div>
      </div>
      {/* <!-- End Info Section --> */}
    </>
  );
};

export default index;
