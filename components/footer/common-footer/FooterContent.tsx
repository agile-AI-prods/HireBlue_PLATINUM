import Link from "next/link";
import footerContent from "../../../data/footerContent";

const FooterContent = () => {
  return (
    <>
      {footerContent.map((item) => (
        <div
          className="footer-column col-lg-3 col-md-6 col-sm-12 mb-6  dark:bg-gray-800"
          key={item.id}
        >
          <div className="footer-widget links-widget">
            <h4 className="widget-title text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {item.title}
            </h4>
            <div className="widget-content">
              <ul className="list space-y-2">
                {item?.menuList?.map((menu, i) => (
                  <li key={i}>
                    <Link
                      href={menu.route}
                      className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 text-sm"
                    >
                      {menu.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default FooterContent;
