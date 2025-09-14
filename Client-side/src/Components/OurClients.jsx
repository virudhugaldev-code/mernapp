import React from 'react';
import '../Styles/ourclients.css';

const logos = [
  '/logo1.webp',
  '/logo2.webp',
  '/logo3.webp',
  '/logo4.webp',
  '/logo5.jpg',
  // Add more logos here, or just one if needed
];

const OurClient = () => {
  // If there's only one logo, duplicate it to ensure a continuous loop
  const effectiveLogos = logos.length === 1 ? [...logos, ...logos, ...logos, ...logos] : logos;

  return (
    <div className="our-client-container">
      <div className="client-heading">Our Clients</div>
      <div className="our-client-slider">
        <div className="our-client-track">
          {effectiveLogos.map((logo, index) => (
            <div className="logo-slide" key={index}>
              <img src={logo} alt={`Client logo ${index + 1}`} />
            </div>
          ))}
          {/* Duplicate the logos again for a seamless loop effect */}
          {effectiveLogos.map((logo, index) => (
            <div className="logo-slide" key={`duplicate-${index}`}>
              <img src={logo} alt={`Client logo ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OurClient;