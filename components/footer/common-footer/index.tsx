import Image from "next/image";
import CopyrightFooter from "./CopyrightFooter";
import FooterContent from "./FooterContent";

const index = ({ footerStyle = "" }) => {
  return (
    <footer className={`main-footer ${footerStyle} bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300`}>
      <div className="auto-container">
        {/* <!--Widgets Section--> */}
        <div className="widgets-section py-12" data-aos="fade-up">
          <div className="row">
            <div className="big-column col-xl-4 col-lg-3 col-md-12">
              <div className="footer-column about-widget">
                <div className="logo mb-6">
                  <a href="/" className="inline-block">
                    <Image
                      width={154}
                      height={50}
                      src="/images/HireBlue-banner-logo.png"
                      alt="HireBlue Lion - Compliance-First Staffing Platform"
                      className="logo-image h-12 w-auto"
                    />
                  </a>
                </div>
                <p className="phone-num text-gray-600 dark:text-gray-300 mb-4">
                  <span className="font-medium">Call us </span>
                  <a 
                    href="tel:1234567890" 
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200 font-semibold"
                  >
                    123 456 7890
                  </a>
                </p>
                <p className="address text-gray-600 dark:text-gray-300 leading-relaxed">
                  329 Queensberry Street, North Melbourne VIC
                  <br /> 3051, Australia. <br />
                  <a 
                    href="mailto:support@hireblue.com" 
                    className="email text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200"
                  >
                    support@hireblue.com
                  </a>
                </p>
              </div>
            </div>
            {/* End footer left widget */}

            <div className="big-column col-xl-8 col-lg-9 col-md-12">
              <div className="row">
                <FooterContent />
              </div>
            </div>
            {/* End col-xl-8 */}
          </div>
        </div>
      </div>
      {/* End auto-container */}

      <CopyrightFooter />
      {/* <!--Bottom--> */}
    </footer>
    //   {/* <!-- End Main Footer --> */}
  );
};

export default index;
