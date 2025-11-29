import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';

const StarRating = ({ rating, setRating }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="star-rating">
      {[...Array(5)].map((star, index) => {
        index += 1;
        return (
          <button
            type="button"
            key={index}
            // === THIS IS THE FIX ===
            // Changed "text-secondary" to "text-body-tertiary"
            // "text-body-tertiary" is a standard, light-gray text color in Bootstrap
            className={index <= (hover || rating) ? "text-warning" : "text-body-tertiary"}
            // === END OF FIX ===
            onClick={() => setRating(index)}
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(rating)}
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              cursor: 'pointer',
              fontSize: '2rem',
              padding: '0 5px'
            }}
          >
            <FontAwesomeIcon icon={faStar} />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;