import SearchForm from "../../common/job-search/SearchForm";
import ImageBox from "./ImageBox";
import PopularSearch from "../PopularSearch";
import Link from "next/link";
import Image from "next/image";

const index = () => {
  return (
    <section className="banner-section -type-13 dark:bg-gray-900">
      <div className="auto-container">
        <div className="row">
          <div className="content-column col-lg-7 col-md-12 col-sm-12">
            <div
              className="inner-column"
              data-aos="fade-up"
              data-aos-delay="500"
            >
              <div className="title-box">
                <h3 className="dark:text-white">
                  The Future of Skilled Trades Staffing
                </h3>
                <div className="text dark:text-gray-300">
                  Matching America's licensed industrial and medical workers with top employers through data-driven fit scoring and modern recruiting technology.
                </div>
              </div>

              {/* <!-- Job Search Form --> */}
              <div
                className="job-search-form"
                data-aos="fade-up"
                data-aos-delay="700"
              >
                <SearchForm />
              </div>
              {/* <!-- Job Search Form --> */}

              {/* <!-- Popular Search --> */}
              <PopularSearch />
              {/* <!-- End Popular Search --> */}

              <div className="bottom-box wow fadeInUp" data-wow-delay="1500ms">
                <div className="btn-box">
                  <Link href="/employers" className="theme-btn btn-style-one">
                    Find Workers
                  </Link>
                  <Link href="/candidates" className="theme-btn btn-style-one btn-white">
                    Hire Talent
                  </Link>
                </div>
                <div className="count-employers">
                  <span className="title">10M+ Licensed Tradespeople</span>
                  <Image
                    width={209}
                    height={54}
                    src="/images/resource/multi-peoples.png"
                    alt="resource"
                  />
                </div>
              </div>
              {/* <!-- End Bottom Box --> */}
            </div>
          </div>
          {/* End .col */}

          <div className="image-column col-lg-5 col-md-12">
            <ImageBox />
          </div>
        </div>
      </div>
    </section>
  );
};

export default index;
