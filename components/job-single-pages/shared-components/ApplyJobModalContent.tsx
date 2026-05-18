"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from "next/link";

interface ApplyJobModalContentProps {
  jobId?: string;
}

const ApplyJobModalContent = ({ jobId }: ApplyJobModalContentProps = {}) => {
  const router = useRouter();
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSmartApplication = () => {
    if (jobId) {
      router.push(`/jobs/${jobId}/apply/wizard`);
    }
  };

  const handleQuickApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Quick apply logic here
    try {
      // Submit application
      console.log('Quick apply submitted');
      // Close modal and show success
    } catch (error) {
      console.error('Application failed:', error);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="application-choice-container">

      {/* Smart Application Option */}
      <div className="application-option smart-option">
        <div className="option-header">
          <h5>🧙‍♂️ Smart Application</h5>
          <span className="recommended-badge">Recommended</span>
        </div>
        <div className="option-benefits">
          <ul>
            <li>✨ Get personalized match analysis</li>
            <li>📊 Receive application optimization tips</li>
            <li>🎯 Improve your success rate by 35%</li>
            <li>💡 Get strategic positioning advice</li>
          </ul>
        </div>
        <button
          className="theme-btn btn-style-one w-100 mb-3"
          onClick={handleSmartApplication}
          type="button"
        >
          Start Smart Application
        </button>
        <p className="option-note">Takes 3-5 minutes • Higher response rate</p>
      </div>

      <div className="divider">
        <span>OR</span>
      </div>

      {/* Quick Apply Option */}
      <div className="application-option quick-option">
        <div className="option-header">
          <h5>⚡ Quick Apply</h5>
        </div>
        <div className="option-description">
          <p>Submit your application immediately with current profile</p>
        </div>

        <form className="default-form job-apply-form" onSubmit={handleQuickApply}>
          <div className="row">
            <div className="col-lg-12 col-md-12 col-sm-12 form-group">
              <div className="uploading-outer apply-cv-outer">
                <div className="uploadButton">
                  <input
                    className="uploadButton-input"
                    type="file"
                    name="attachments[]"
                    accept="image/*, application/pdf"
                    id="upload"
                    multiple
                    required
                  />
                  <label
                    className="uploadButton-button ripple-effect"
                    htmlFor="upload"
                  >
                    Upload CV (doc, docx, pdf)
                  </label>
                </div>
              </div>
            </div>

            <div className="col-lg-12 col-md-12 col-sm-12 form-group">
              <textarea
                className="darma"
                name="message"
                placeholder="Cover letter or message (optional)"
                rows={4}
              ></textarea>
            </div>

            <div className="col-lg-12 col-md-12 col-sm-12 form-group">
              <div className="input-group checkboxes square">
                <input type="checkbox" name="remember-me" id="rememberMe" required />
                <label htmlFor="rememberMe" className="remember">
                  <span className="custom-checkbox"></span> You accept our{" "}
                  <span data-bs-dismiss="modal">
                    <Link href="/terms">
                      Terms and Conditions and Privacy Policy
                    </Link>
                  </span>
                </label>
              </div>
            </div>

            <div className="col-lg-12 col-md-12 col-sm-12 form-group">
              <button
                className="theme-btn btn-style-three w-100"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Quick Apply'}
              </button>
            </div>
          </div>
        </form>

        <p className="option-note">Immediate submission • Standard process</p>
      </div>

      {!session && (
        <div className="login-prompt">
          <p className="text-center mt-3">
            <Link href="/login" className="text-primary">
              Sign in
            </Link> to access personalized features and improve your application success rate.
          </p>
        </div>
      )}

    </div>
  );
};

export default ApplyJobModalContent;
