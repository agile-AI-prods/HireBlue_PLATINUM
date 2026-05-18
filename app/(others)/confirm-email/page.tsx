"use client";
import Link from "next/link";

export default function ConfirmEmailPage() {
  return (
    <div className="auto-container layout-pt-60 layout-pb-60 dark:bg-gray-900">
      <div className="ls-widget dark:bg-gray-800 dark:border-gray-700">
        <div className="tabs-box p-4 text-center">
          <div className="widget-title">
            <h3 className="dark:text-white">Confirm your email</h3>
          </div>
          <p className="dark:text-gray-300">
            We sent a confirmation link to your email address. Please open the
            email and click the link to verify your account.
          </p>
          <p className="mt-3 small text-muted dark:text-gray-400">
            Didn&apos;t get the email? Check your spam folder or resend from the login page.
          </p>
          <div className="mt-4">
            <Link
              href="/login"
              className="theme-btn btn-style-one dark:bg-blue-600 dark:hover:bg-blue-700 dark:border-blue-600"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


