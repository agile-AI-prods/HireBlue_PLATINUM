import JobDetailsDescriptions from "@/components/employer-single-pages/shared-components/JobDetailsDescriptions";
import RelatedJobs from "@/components/employer-single-pages/related-jobs/RelatedJobs";
import MapJobFinder from "@/components/job-listing-pages/components/MapJobFinder";
import Social from "@/components/employer-single-pages/social/Social";
import PrivateMessageBox from "@/components/employer-single-pages/shared-components/PrivateMessageBox";
import Image from "next/image";
import { notFound } from "next/navigation";

// Helper function to fetch employer data
async function fetchEmployerData(id: string) {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/employers/${id}`, {
      cache: 'no-store' // Ensure fresh data
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching employer data:', error);
    return null;
  }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employerData = await fetchEmployerData(id);

  if (!employerData) {
    return {
      title: "Company Not Found - HireBlue Lion",
      description: "The requested company profile could not be found.",
    };
  }

  return {
    title: `${employerData.companyName || 'Company'} - Profile | HireBlue Lion`,
    description: employerData.companyDescription || `Learn more about ${employerData.companyName || 'this company'}, view their job postings, and get in touch.`,
    keywords: [
      employerData.companyName,
      employerData.industry,
      employerData.location,
      'jobs',
      'careers',
      'hiring'
    ].filter(Boolean).join(', ')
  };
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

const index = async ({ params }: PageProps) => {
  const { id } = await params;

  // Fetch real employer data from the API
  const employerData = await fetchEmployerData(id);

  if (!employerData) {
    notFound();
  }

  const employer = employerData;

  return (
    <>
      {/* <!-- Header Span --> */}
      <span className="header-span"></span>

      {/* <!-- Job Detail Section --> */}
      <section className="job-detail-section">
        {/* <!-- Upper Box --> */}
        <div className="upper-box">
          <div className="auto-container">
            <div className="job-block-seven">
              <div className="inner-box">
                <div className="content">
                  <span className="company-logo">
                    <Image
                      width={100}
                      height={100}
                      src={employer?.companyLogo || "/images/resource/company-logo/default.png"}
                      alt={`${employer?.companyName || 'Company'} logo`}
                    />
                  </span>
                  <h4>{employer?.companyName || 'Company Name'}</h4>

                  <ul className="job-info">
                    <li>
                      <span className="icon flaticon-map-locator"></span>
                      {employer?.location || 'Location not specified'}
                    </li>
                    {/* compnay info */}
                    <li>
                      <span className="icon flaticon-briefcase"></span>
                      {employer?.industry || 'Industry not specified'}
                    </li>
                    {/* location info */}
                    <li>
                      <span className="icon flaticon-telephone-1"></span>
                      {employer?.phone || 'Phone not provided'}
                    </li>
                    {/* time info */}
                    <li>
                      <span className="icon flaticon-mail"></span>
                      {employer?.email || employer?.user?.email || 'Email not provided'}
                    </li>
                    {/* salary info */}
                  </ul>
                  {/* End .job-info */}

                  <ul className="job-other-info">
                    <li className="time">Open Jobs – {employer?.jobs?.length || 0}</li>
                  </ul>
                  {/* End .job-other-info */}
                </div>
                {/* End .content */}

                <div className="btn-box">
                  <button
                    className="theme-btn btn-style-one"
                    data-bs-toggle="modal"
                    data-bs-target="#privateMessage"
                  >
                    Private Message
                  </button>
                  <button className="bookmark-btn">
                    <i className="flaticon-bookmark"></i>
                  </button>
                </div>
                {/* End btn-box */}

                {/* <!-- Modal --> */}
                <div
                  className="modal fade"
                  id="privateMessage"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <div className="apply-modal-content modal-content">
                      <div className="text-center">
                        <h3 className="title">
                          Send message to {employer?.companyName || 'Company'}
                        </h3>
                        <button
                          type="button"
                          className="closed-modal"
                          data-bs-dismiss="modal"
                          aria-label="Close"
                        ></button>
                      </div>
                      {/* End modal-header */}

                      <PrivateMessageBox />
                      {/* End PrivateMessageBox */}
                    </div>
                    {/* End .send-private-message-wrapper */}
                  </div>
                </div>
                {/* End .modal */}
              </div>
            </div>
            {/* <!-- Job Block --> */}
          </div>
        </div>
        {/* <!-- Upper Box --> */}

        {/* <!-- job-detail-outer--> */}
        <div className="job-detail-outer">
          <div className="auto-container">
            <div className="row">
              <div className="content-column col-lg-8 col-md-12 col-sm-12">
                {/*  company-detail */}
                <div className="job-detail">
                  <h4>About {employer?.companyName || 'This Company'}</h4>
                  <p>
                    {employer?.companyDescription || 'Company description not available yet. This company is in the process of completing their profile.'}
                  </p>

                  {employer?.hiringLocations && employer.hiringLocations.length > 0 && (
                    <div className="other-options">
                      <div className="social-share">
                        <h5>Hiring Locations:</h5>
                        <ul>
                          {employer.hiringLocations.map((location: string, index: number) => (
                            <li key={`location-${index}`}>
                              <span className="tag">{location}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {employer?.shiftPatterns && employer.shiftPatterns.length > 0 && (
                    <div className="other-options">
                      <div className="social-share">
                        <h5>Available Shift Patterns:</h5>
                        <ul>
                          {employer.shiftPatterns.map((pattern: string, index: number) => (
                            <li key={`pattern-${index}`}>
                              <span className="tag">{pattern}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
                {/* End company-detail */}

                {/* <!-- Company Jobs --> */}
                <div className="related-jobs">
                  <div className="title-box">
                    <h3>{employer?.jobs?.length || 0} Jobs available at {employer?.companyName || 'this company'}</h3>
                    <div className="text">
                      {employer?.jobs?.length ? 'Current open positions' : 'No open positions at this time.'}
                    </div>
                  </div>
                  {/* End .title-box */}

                  <RelatedJobs />
                  {/* End RelatedJobs */}
                </div>
                {/* <!-- Company Jobs --> */}
              </div>
              {/* End .content-column */}

              <div className="sidebar-column col-lg-4 col-md-12 col-sm-12">
                <aside className="sidebar">
                  <div className="sidebar-widget company-widget" style={{ background: 'transparent' }}>
                    <div className="widget-content">
                      {/*  compnay-info */}
                      <ul className="company-info mt-0" style={{ textDecoration: 'none' }}>
                        <li style={{ textDecoration: 'none' }}>
                          Primary industry: <span style={{ textDecoration: 'none' }}>{employer?.industry || 'Not specified'}</span>
                        </li>
                        <li style={{ textDecoration: 'none' }}>
                          Company size: <span style={{ textDecoration: 'none' }}>{employer?.companySize || 'Not specified'}</span>
                        </li>
                        {employer?.foundedYear && (
                          <li style={{ textDecoration: 'none' }}>
                            Founded in: <span style={{ textDecoration: 'none' }}>{employer.foundedYear}</span>
                          </li>
                        )}
                        <li style={{ textDecoration: 'none' }}>
                          Phone: <span style={{ textDecoration: 'none' }}>{employer?.phone || 'Not provided'}</span>
                        </li>
                        <li style={{ textDecoration: 'none' }}>
                          Email: <span style={{ textDecoration: 'none' }}>{employer?.email || employer?.user?.email || 'Not provided'}</span>
                        </li>
                        <li style={{ textDecoration: 'none' }}>
                          Location: <span style={{ textDecoration: 'none' }}>{employer?.location || 'Not specified'}</span>
                        </li>
                        {employer?.hiringLocations && employer.hiringLocations.length > 0 && (
                          <li style={{ textDecoration: 'none' }}>
                            Hiring Locations: <span style={{ textDecoration: 'none' }}>{employer.hiringLocations.join(', ')}</span>
                          </li>
                        )}
                        <li style={{ textDecoration: 'none' }}>
                          Social media:
                          <Social
                            socialLinkedIn={employer?.socialLinkedIn}
                            socialTwitter={employer?.socialTwitter}
                            socialFacebook={employer?.socialFacebook}
                            socialInstagram={employer?.socialInstagram}
                            socialYouTube={employer?.socialYouTube}
                          />
                        </li>
                      </ul>
                      {/* End compnay-info */}

                      <div className="btn-box">
                        <a
                          href={employer?.website || "#"}
                          className="theme-btn btn-style-three"
                          style={{ textTransform: "lowercase", textDecoration: "none" }}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {employer?.website || `www.${(employer?.companyName || 'company').toLowerCase().replace(/\s+/g, '')}.com`}
                        </a>
                      </div>
                      {/* btn-box */}
                    </div>
                  </div>
                  {/* End company-widget */}

                  <div className="sidebar-widget">
                    {/* <!-- Map Widget --> */}
                    <h4 className="widget-title">Job Location</h4>
                    <div className="widget-content">
                      <div style={{ height: "300px", width: "100%" }}>
                        <MapJobFinder />
                      </div>
                    </div>
                    {/* <!--  Map Widget --> */}
                  </div>
                  {/* End sidebar-widget */}
                </aside>
                {/* End .sidebar */}
              </div>
              {/* End .sidebar-column */}
            </div>
          </div>
        </div>
        {/* <!-- job-detail-outer--> */}
      </section>
      {/* <!-- End Job Detail Section --> */}
    </>
  );
};

export default index;

