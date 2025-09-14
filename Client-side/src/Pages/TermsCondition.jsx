import React from 'react';
import StaticHeader from '../Components/StaticHeader';
import '../Styles/termscondition.css';

const TermsCondition = () => {
  return (
    <>
      <StaticHeader />
      <div className="tc-container">
        <h1>Terms &amp; Conditions</h1>
        <p className="last-updated">Last updated: <strong>July 16, 2025</strong></p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using this site (“Service”), you agree to be bound by these Terms &amp; Conditions.
          If you do not agree, please stop using the Service.
        </p>

        <h2>2. Intellectual Property</h2>
        <p>
          All content, trademarks, logos, and code are the property of [Your Company] or its licensors. 
          No copying, reproduction, or distribution is allowed without written permission.
        </p>

        <h2>3. User Contributions</h2>
        <p>
          Any content you post (comments, reviews, etc.) remains yours, but you grant us a worldwide, non‑exclusive license 
          to use, reproduce, and display it.
        </p>

        <h2>4. Prohibited Use</h2>
        <ul>
          <li>Posting illegal, harmful, defamatory, or infringing content.</li>
          <li>Uploading malware or unsolicited content like spam.</li>
          <li>Harassing or impersonating others.</li>
          <li>Reverse engineering or interfering with the Service.</li>
        </ul>

        <h2>5. Termination</h2>
        <p>
          We reserve the right to suspend or terminate your access if you violate these Terms, at our sole discretion.
        </p>

        <h2>6. Disclaimers &amp; Limitation of Liability</h2>
        <p>
          The Service is provided “as-is” and “as available.” We disclaim all warranties and are not liable for indirect or 
          consequential damages.
        </p>

        <h2>7. Governing Law</h2>
        <p>
          These Terms are governed by the laws of [Jurisdiction]. Disputes will be handled in the courts of [Location].
        </p>

        <h2>8. Contact Us</h2>
        <p>
          For questions, contact:<br/>
          [Company Name]<br/>
          [Address]<br/>
          Email: [email@example.com]
        </p>
      </div>
    </>
  );
};

export default TermsCondition;
