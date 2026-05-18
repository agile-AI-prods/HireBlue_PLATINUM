import Link from "next/link";

const Breadcrumb = ({ title = "", meta = "" }) => {
  return (
    <section className="page-title dark:bg-gray-800 dark:text-white">
      <div className="auto-container">
        <div className="title-outer dark:bg-gray-800 dark:text-white">
          <h1 className="dark:text-white" >{title}</h1>
          <ul className="page-breadcrumb dark:text-gray-100">
            <li>
              <Link className="dark:text-gray-100" href="/">Home</Link>
            </li>
            <li>{meta}</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Breadcrumb;
