import About from "../about/About";
import AppSection from "../app-section/AppSection";
import Block6 from "../block/Block6";
import RegBanner from "../block/RegBanner";
import Partner2 from "../common/partner/Partner2";
import Funfact from "../fun-fact-counter/Funfact";
import Hero13 from "../hero/hero-13";
import JobCategorie7 from "../job-categories/JobCategorie7";
import JobFeatured9 from "../job-featured/JobFeatured9";
import Pricing3 from "../pricing/Pricing3";
import TopCompany from "../top-company/TopCompany";
import Testimonial from "../testimonial/Testimonial";
import { ReactElement } from "react";

const HomePage = (): ReactElement => {
  return (
    <>
      <Hero13 />
      {/* End Hero Section */}

      <section className="layout-pt-120 layout-pb-60 dark:bg-gray-900">
        <div className="auto-container">
          <div className="row justify-content-between align-items-end">
            <div className="col-lg-6">
              <div className="sect-title">
                <h2 className="fw-700 dark:text-white">Featured Industries</h2>
                <div className="text dark:text-gray-300">
                  Electricians • Plumbers • Welders • HVAC Techs • CDL Drivers • Nurses
                </div>
              </div>
            </div>
            {/* End sectitle */}
            <div className="col-auto">
              <a href="/jobs" className="button-icon -arrow text-dark-blue dark:text-blue-400">
                Browse All Jobs
                <span className="fa fa-angle-right ms-1"></span>
              </a>
            </div>
          </div>
          {/* End .row */}

          <div className="row grid-flex pt-50" data-aos="fade-up">
            <JobCategorie7 />
          </div>
          {/* End .row */}
        </div>
      </section>
      {/* <!-- End Job Categories --> */}

      <section className="layout-pt-60 layout-pb-60">
        <div className="auto-container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="sec-title text-center">
                <h2>How It Works</h2>
                <div className="text">
                  Workers Sign Up – Simple onboarding, license verification, and motivational survey.
                </div>
                <div className="text mt-3">
                  Employers Post Jobs – Streamlined posting with custom role-matching.
                </div>
                <div className="text mt-3">
                  HireBlue Fit Score™ – Matches candidates and employers using motivational + technical fit quadrants.
                </div>
                <div className="text mt-3">
                  Placement + Retention – Lower turnover, better hires, faster onboarding.
                </div>
                <div className="mt-4">
                  <a href="/employers" className="theme-btn btn-style-one">
                    Start Hiring Today
                  </a>
                </div>
              </div>
            </div>
          </div>
          {/* End .row */}

          <div className="row grid-base" data-aos="fade-up">
            <Block6 />
          </div>
        </div>
      </section>
      {/* <!-- End Work Section --> */}

      <section className="about-section">
        <div className="auto-container">
          <div className="row">
            <About />
          </div>

          {/* <!-- Fun Fact Section --> */}
          <div className="fun-fact-section">
            <div className="row">
              <Funfact />
            </div>
          </div>
          {/* <!-- Fun Fact Section --> */}
        </div>
      </section>
      {/* <!-- End About Section --> */}

      <section className="layout-pt-60 layout-pb-60">
        <div className="auto-container">
          <div className="featured-column">
            <div className="sec-title text-center">
              <h2 className="color-blue-dark fw-700">Why HireBlue?</h2>
              <div className="text">
                Licensed Talent Database: Electricians, welders, plumbers, CDL drivers, HVAC techs, nurses, and more.
              </div>
              <div className="text mt-3">
                Fit Score Matching: Proprietary "dating-app-style" algorithm matches workers and employers on skills, motivation, and cultural fit.
              </div>
              <div className="text mt-3">
                Fast + Scalable: Place the right worker in days, not weeks. Nationwide Reach: Focused on right-to-work states with 10M+ licensed tradespeople.
              </div>
            </div>
            {/* End .sec-title */}
          </div>
          {/* End .featured-column */}

          <div
            className="outer-box job-block-five-separated"
            data-aos="fade-up"
          >
            <JobFeatured9 />
          </div>
          {/* End outer-box */}
        </div>
      </section>
      {/* <!-- End Job Section --> */}

      <section className="layout-pt-60 layout-pb-60">
        <div className="auto-container">
          <div className="row" data-aos="fade-up">
            <RegBanner />
          </div>
        </div>
      </section>
      {/* <!-- End Registeration Banners --> */}

      <section className="ayout-pt-60 layout-pb-60">
        <div className="auto-container">
          <div className="row justify-content-between align-items-end">
            <div className="col-lg-6">
              <div className="sec-title mb-0">
                <h2 className="color-blue-dark fw-700">
                  For Employers
                </h2>
                <div className="text">
                  Save money: pay only for successful placements. Cut turnover: better matching reduces churn. Scale faster: pipelines of vetted, licensed talent.
                </div>
                <div className="text mt-3">
                  <strong>Example Placement Fee: $4,500 per hire (average industry savings: 35%).</strong>
                </div>
              </div>
            </div>
            {/* End .col */}

            <div className="col-auto">
              <a href="/employers" className="button -arrow text-dark-blue">
                Start Hiring Today
                <span className="fa fa-angle-right ms-1"></span>
              </a>
            </div>
          </div>
          {/* End .row */}

          <div className="carousel-outer pt-50" data-aos="fade-up">
            <div className="companies-carousel">
              <TopCompany />
            </div>
          </div>
        </div>
      </section>
      {/* <!-- End Top Companies --> */}

      <section className="layout-pt-60 layout-pb-120">
        <div className="auto-container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="sec-title -type-2 text-center">
                <h2>For Workers</h2>
                <div className="text">
                  Free to join. Win prizes (YETI coolers, sports tickets, toolkits) just for signing up. Get matched with employers who value your skills. One survey, unlimited opportunities.
                </div>
                <div className="mt-4">
                  <a href="/candidates" className="theme-btn btn-style-one">
                    Join as a Worker
                  </a>
                </div>
              </div>
            </div>
          </div>
          {/* End .row */}

          <div className="row grid-base pricing3_hover" data-aos="fade-up">
            <Pricing3 />
          </div>
          {/* End .row */}
        </div>
      </section>
      {/* <!-- End Pricing Section --> */}

      <section className="testimonial-section">
        <div className="container-fluid">
          {/* <!-- Sec Title --> */}
          <div className="sec-title text-center">
            <h2>What Our Clients Say</h2>
            <div className="text">
              Real results from real companies using HireBlue
            </div>
          </div>
        </div>
        <div className="carousel-outer" data-aos="fade-up">
          {/* <!-- Testimonial Carousel --> */}
          <div className="testimonial-carousel gap-x25 center-item-active slick-list-visible">
            <Testimonial />
          </div>
        </div>
      </section>
      {/* <!-- End Testimonials Section --> */}

      {/* <!-- Final CTA Section --> */}
      <section className="layout-pt-60 layout-pb-60 bg-light">
        <div className="auto-container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h2>Ready to Get Started?</h2>
              <p className="mb-4">
                Whether you're hiring or looking for your next opportunity, HireBlue makes the connection simple, fast, and built to last.
              </p>
              <div className="btn-box">
                <a href="/employers" className="theme-btn btn-style-one me-3">
                  Hire Talent
                </a>
                <a href="/candidates" className="theme-btn btn-style-one btn-white">
                  Find Work
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* <!-- End Final CTA Section --> */}

      <AppSection />
      {/* <!-- End App Section --> */}

      <section className="clients-section-two alternate layout-pt-120 layout-pb-60">
        <div className="auto-container">
          <div className="sponsors-outer wow fadeInUp">
            <div className="sponsors-carousel">
              <Partner2 />
            </div>
          </div>
        </div>
      </section>
      {/* <!-- End Clients Section --> */}

    </>
  );
};

export default HomePage;
