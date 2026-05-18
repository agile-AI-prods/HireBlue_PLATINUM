import "aos/dist/aos.css";
import "../styles/index.scss";
import ScrollToTop from "../components/common/ScrollTop";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import "rc-slider/assets/index.css";
import ClientInitializer from "../components/ClientInitializer";
import ReduxProvider from "../components/ReduxProvider";
import AuthProvider from "../components/AuthProvider";
import { ThemeProvider } from "../components/ThemeProvider";
import LoginPopup from "../components/common/form/login/LoginPopup";
import SmartHeader from "../components/common/SmartHeader";
import MobileMenu from "../components/header/MobileMenu";
import FooterDefault from "../components/footer/common-footer";
import FooterGate from "../components/footer/FooterGate";
import { ReactNode } from "react";

export const metadata = {
  title: "HireBlue LLC – Direct-Hire Employment Placement Agency",
  description: "HireBlue is a direct-hire employment placement agency specializing in licensed skilled-trades and healthcare professionals. We recruit, screen, and present candidates for direct employment with client companies.",
  keywords: "direct-hire, employment placement, licensed trades, healthcare staffing, electricians, plumbers, welders, HVAC, CDL drivers, nurses, recruitment, agency, placement fees",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
        />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
        <link rel="icon" href="/favicon.ico" />
      </head>

      <body>
        <ReduxProvider>
          <AuthProvider>
            <ThemeProvider>
              <ClientInitializer />

              {/* Global Components */}
              <LoginPopup />
              <SmartHeader />
              <MobileMenu />

              <div className="page-wrapper dark:bg-gray-900 dark:text-gray-100">
                {children}
              </div>

              {/* Global Footer (hidden on dashboard routes) */}
              <FooterGate>
                <FooterDefault footerStyle="!dark:-type-13 !dark:alternate3" />
              </FooterGate>

              {/* Global Components */}
              <ToastContainer
                position="bottom-right"
                autoClose={500}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
              />
              <ScrollToTop />
            </ThemeProvider>
          </AuthProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
