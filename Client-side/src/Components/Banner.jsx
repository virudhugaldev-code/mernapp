import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../Styles/banner.css';

const Banner = () => {
      const baseUrl = import.meta.env.VITE_API_URL;
    // State to hold the slides from the backend
    const [slides, setSlides] = useState([]);
    // State to hold the slider settings, which we will update dynamically
    const [settings, setSettings] = useState({
        dots: true,
        infinite: true, // This will be adjusted based on the number of slides
        autoplay: true,
        autoplaySpeed: 5000,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        pauseOnHover: true,
        arrows: false,
        adaptiveHeight: false,
    });

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const res = await axios.get(`${baseUrl}/banners`);
                const fetchedSlides = res.data;
                setSlides(fetchedSlides);

                // Dynamically update settings based on the number of slides
                if (fetchedSlides.length <= 1) {
                    setSettings(prevSettings => ({
                        ...prevSettings,
                        infinite: false // Disable infinite loop for one or zero slides
                    }));
                } else {
                    setSettings(prevSettings => ({
                        ...prevSettings,
                        infinite: true // Enable infinite loop for multiple slides
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch banners:", error);
                // Set slides to an empty array to prevent rendering issues
                setSlides([]);
            }
        };

        fetchBanners();
    }, []); // Empty dependency array ensures this runs only once on mount

    return (
        <Slider className="hero-slider" {...settings}>
            {slides.map((slide) => (
                <div key={slide._id} className="hero-slide">
                    <Link to={slide.link}>
                        <img src={`${baseUrl}/${slide.image}`} alt="banner" className="hero-image" />
                    </Link>
                </div>
            ))}
        </Slider>
    );
};

export default Banner;
