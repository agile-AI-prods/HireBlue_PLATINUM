import Image from "next/image";
import Link from "next/link";

const About = () => {
  return (
    <>
      <section className="about-section">
        <div className="auto-container">
          <div className="row">


            <div className="content-column col-lg-6 col-md-12 col-sm-12 order-2">
              <div className="inner-column " data-aos="fade-left">
                <div className="sec-title">
                  <h2>Direct-Hire Placement for Licensed Professionals</h2>
                  <div className="text">
                    HireBlue recruits, screens, and presents licensed skilled-trades and healthcare professionals for direct employment with client companies.
                  </div>
                </div>
                <ul className="list-style-one">
                  <li><strong>Direct-Hire Only</strong> – Employment remains with the client employer.</li>
                  <li><strong>No Payroll / Leasing</strong> – We are not the employer of record.</li>
                  <li><strong>Performance-Based</strong> – Fees only when a client hires our referred candidate.</li>
                </ul>
                <Link href="/register" className="theme-btn btn-style-one bg-blue">
                  <span className="btn-title">Get Started</span>
                </Link>
              </div>
            </div>
            {/* End .col about left content */}

            <div className="image-column col-lg-6 col-md-12 col-sm-12">
              <figure className="image" data-aos="fade-right">
                <Image
                  width={600}
                  height={600}
                  src="/images/resource/image-2.jpg"
                  alt="about"
                />
              </figure>

              {/* <!-- Count Employers --> */}
              <div className="count-employers bg-[var(--card-bg)] text-[var(--text-color)] border-[var(--border-color)]" data-aos="flip-right">
                <div className="check-box">
                  <span className="flaticon-tick"></span>
                </div>
                <span className="title dark:text-white">300k+ Employers</span>
                <figure className="image">
                  <Image
                    width={234}
                    height={61}
                    src="/images/resource/multi-logo.png"
                    alt="resource"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>
        {/* <!-- Image Column --> */}
      </section>
    </>
  );
};

export default About;
