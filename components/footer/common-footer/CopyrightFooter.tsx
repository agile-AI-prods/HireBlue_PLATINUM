import Social from "./Social";

const CopyrightFooter = () => {
  return (
    <div className="footer-bottom bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
      <div className="auto-container">
        <div className="outer-box flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="copyright-text text-gray-600 dark:text-gray-300 text-sm">
            © {new Date().getFullYear()} HireBlue Lion. All Rights Reserved.
          </div>
          <div className="social-links">
            <Social />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CopyrightFooter;
