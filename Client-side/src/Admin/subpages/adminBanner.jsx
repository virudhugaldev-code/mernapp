import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../../Styles/adminbanner.css'

const AdminBanner = () => {
    const [banners, setBanners] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);

    const fetchBanners = async () => {
        const res = await axios.get('http://localhost:8000/banners');
        setBanners(res.data);
    };

    const handleAddBanner = async (e) => {
        e.preventDefault();
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('image', selectedFile);

        await axios.post('http://localhost:8000/banners/add', formData);
        fetchBanners(); // Refresh the list
    };

    const handleDeleteBanner = async (id) => {
        await axios.delete(`http://localhost:8000/banners/delete/${id}`);
        fetchBanners(); // Refresh the list
    };

      // Function to save the reordered banners to the backend
    const saveBannerOrder = async (updatedBanners) => {
        try {
            await axios.put('http://localhost:8000/banners/reorder', { banners: updatedBanners });
            console.log('Banner order saved successfully.');
        } catch (error) {
            console.error('Error saving banner order:', error);
        }
    };

     // Handle moving a banner up in the list
    const handleMoveUp = (id) => {
        setBanners(prevBanners => {
            const index = prevBanners.findIndex(banner => banner._id === id);
            if (index > 0) {
                const newBanners = [...prevBanners];
                const itemToMove = newBanners[index];
                newBanners.splice(index, 1);
                newBanners.splice(index - 1, 0, itemToMove);
                saveBannerOrder(newBanners); // <--- This is the new line
                return newBanners;
            }
            return prevBanners;
        });
    };

    // Handle moving a banner down in the list
       const handleMoveDown = (id) => {
        setBanners(prevBanners => {
            const index = prevBanners.findIndex(banner => banner._id === id);
            if (index < prevBanners.length - 1) {
                const newBanners = [...prevBanners];
                const itemToMove = newBanners[index];
                newBanners.splice(index, 1);
                newBanners.splice(index + 1, 0, itemToMove);
                saveBannerOrder(newBanners); // <--- This is the new line
                return newBanners;
            }
            return prevBanners;
        });
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    return (
         <div className="admin-banner-container">
                <h2 className="admin-banner-heading">Manage Banners</h2>
                
                <form onSubmit={handleAddBanner} className="admin-banner-form">
                    <input 
                        type="file" 
                        onChange={(e) => setSelectedFile(e.target.files[0])} 
                        className="admin-banner-input-file" 
                    />
                    <button type="submit" className="admin-banner-button">Add Banner</button>
                </form>

               <ul className="admin-banner-list">
    {banners.map((banner, index) => (
        <li key={banner._id} className="admin-banner-item">
            <img src={`http://localhost:8000/${banner.image}`} alt="banner" className="admin-banner-image" />
            <div className="admin-reorder-buttons">
                <button
                    onClick={() => handleMoveUp(banner._id)}
                    className="admin-banner-updown-button"
                    disabled={index === 0}
                >
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffd700"><path d="M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z"/></svg>
                </button>
                <button
                    onClick={() => handleMoveDown(banner._id)}
                    className="admin-banner-updown-button"
                    disabled={index === banners.length - 1}
                >
<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffd700"><path d="M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z"/></svg>                </button>
            </div>
            <button onClick={() => handleDeleteBanner(banner._id)} className="admin-banner-remove-button">
                Remove
            </button>
        </li>
    ))}
</ul>
            </div>
        
    );
};

export default AdminBanner;