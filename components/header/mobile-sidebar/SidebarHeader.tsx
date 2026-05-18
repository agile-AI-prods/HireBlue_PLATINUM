import Image from "next/image";
import Link from "next/link";

const SidebarHeader = () => {
  return (
    <div className="pro-header">
      <Link href="/">
        <Image
          width={154}
          height={50}
          src="/images/HireBlue-banner-logo.png"
          alt="HireBlue Lion - Compliance-First Staffing Platform"
          className="logo-image"
        />      </Link>
      {/* End logo */}

      <div className="fix-icon" data-bs-dismiss="offcanvas" aria-label="Close">
        <span className="flaticon-close"></span>
      </div>
      {/* icon close */}
    </div>
  );
};

export default SidebarHeader;
