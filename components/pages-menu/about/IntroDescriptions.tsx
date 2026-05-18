const  IntroDescriptions = () => {
  return (
    <div className="text-box">
      <h4 className="dark:text-white">About HireBlue</h4>
      <p className="dark:text-white">
        <strong>Business Category</strong>
        <br />
        NAICS Code: 561311 – Employment Placement Agencies
        <br />
        Industry Definition (SBA/IRS): Establishments primarily engaged in listing employment vacancies and referring or placing applicants for employment. The individuals referred or placed are not employees of the agency.
      </p>
      <p className="dark:text-white">
        <strong>What HireBlue Does</strong>
        <br />
        HireBlue LLC is a direct-hire employment placement agency. We specialize in recruiting, screening, and presenting licensed skilled-trades and healthcare professionals for direct employment with client companies.
      </p>
      <ul className="list-style-one dark:text-white">
        <li className="dark:text-white">
          <strong>Direct-Hire Only:</strong> All hiring decisions, payroll, and employment responsibilities remain with the client employer.
        </li>
        <li className="dark:text-white">
          <strong>No Payroll / Leasing:</strong> HireBlue does not act as the employer of record and does not provide temporary help or employee leasing services.
        </li>
        <li className="dark:text-white">
          <strong>Performance-Based:</strong> Fees are earned only when a client hires a candidate referred by HireBlue.
        </li>
      </ul>
    </div>
  );
};

export default IntroDescriptions;
