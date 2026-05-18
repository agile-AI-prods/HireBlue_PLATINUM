import AboutVideo from "./AboutVideo";
import GalleryBox from "./GalleryBox";
import JobSkills from "./JobSkills";
import candidateResume from "@/data/candidateResume";
import { ResumeSection } from "@/data/candidateResume";

const CandidateDetails = () => {
  return (
    <div className="candidate-detail-outer">
      <div className="candidate-detail-content">
        <div className="candidate-block-four">
          <h4>Candidates About</h4>
          <AboutVideo />
          <p>
            Hello my name is Nicole Wells and web developer from Portland. In
            pharetra orci dignissim, blandit mi semper, ultricies diam. Suspendisse
            malesuada suscipit nunc non volutpat. Sed porta nulla id orci
            molestie, nec luctus justo.
          </p>
          <p>
            In pharetra orci dignissim, blandit mi semper, ultricies diam.
            Suspendisse malesuada suscipit nunc non volutpat. Sed porta nulla id
            orci molestie, nec luctus justo. Suspendisse et orci et pharetra
            massa, ac venenatis nunc. Nunc tincidunt, nisl consequat tempus
            dictum, nisi lorem egestas leo, sed ultricies lorem eros in felis.
            Sed eleifend, felis vel iaculis pellentesque, est turpis varius
            turpis, in molestie ante ante ut elit.
          </p>
          <GalleryBox />
        </div>
        {/* End candidate-block-four */}

        {candidateResume.map((section: ResumeSection) => (
          <div key={section.id} className="candidate-block-four">
            <h4>{section.title}</h4>
            {section.blockList.map((block) => (
              <div key={block.id} className="candidate-timeline">
                <div className="timeline-info">
                  <div className={`timeline-icon ${section.themeColor}`}>
                    <span>{block.meta}</span>
                  </div>
                  <div className="time-line-content">
                    <h5>{block.name}</h5>
                    <p>{block.industry}</p>
                    <span className="time">{block.year}</span>
                    <p className="text">{block.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
        {/* End candidate-block-four */}
      </div>
      {/* End candidate-detail-content */}

      <div className="candidate-detail-sidebar">
        <div className="candidate-widget">
          <h4>Professional Skills</h4>
          <JobSkills />
        </div>
        {/* End candidate-widget */}

        <div className="candidate-widget">
          <h4>Contact Us</h4>
          <div className="default-form">
            <form>
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  required
                />
              </div>
              <div className="form-group">
                <textarea
                  name="message"
                  placeholder="Message"
                  rows={4}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <button type="submit" className="theme-btn btn-style-one">
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
        {/* End candidate-widget */}
      </div>
      {/* End candidate-detail-sidebar */}
    </div>
  );
};

export default CandidateDetails;
