const CopyrightFooter = () => {
  return (
    <div className="copyright-text dark:bg-gray-800 dark:text-gray-300">
      <p className="dark:text-gray-300">
        © {new Date().getFullYear()} HireBlue Lion.
        . All Right Reserved.
      </p>
    </div>
  );
};

export default CopyrightFooter;
