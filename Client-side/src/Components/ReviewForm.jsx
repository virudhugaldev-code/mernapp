import { useState } from 'react';
import '../Styles/reviews.css';
import { AuthContext } from "../AuthContext"; 
import { useContext } from 'react';
import axios from 'axios';

const ReviewForm = ({ productId, userId,userName, onReviewAdded }) => {
  const { userAuth } = useContext(AuthContext);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const baseUrl = import.meta.env.VITE_API_URL;

 const handleSubmit = async () => {
  if (rating === 0 || review.length < 20) return;


  try {
 await axios.post(
       `${baseUrl}/reviews`,
       { productId,userId: userAuth.id,  rating, review },
       { headers: { Authorization: `Bearer ${sessionStorage.getItem("accessToken")}` } }
     ); 
    setSubmitted(true);
    onReviewAdded();
  } catch (err) {
    console.error('Error submitting review:', err.response?.data || err.message);
  }
};


  if (submitted) return <p>✅ Thanks for your review!</p>;

  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
      <h3>Rate this product</h3>
      <div style={{ fontSize: '24px', marginBottom: '8px' }}>
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            style={{ cursor: 'pointer', color: star <= rating ? '#FFD700' : '#ccc' }}
            onClick={() => setRating(star)}
          >
            ★
          </span>
        ))}
      </div>

      <textarea
        value={review}
        onChange={e => setReview(e.target.value)}
        placeholder="Write your review (min 20 characters)"
        rows={4}
        style={{ width: '100%', marginBottom: '8px' }}
      />

      <button
        onClick={handleSubmit}
        disabled={rating === 0 || review.length < 20}
        style={{ padding: '0.5rem 1rem' }}
      >
        Submit
      </button>
    </div>
  );
};

export default ReviewForm;
