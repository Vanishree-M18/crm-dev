import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ size = 'lg', text = 'Loading...', centered = true }) => {
  const spinnerClass = centered ? 'd-flex justify-content-center align-items-center vh-100' : 'd-flex justify-content-center align-items-center p-4';
  
  return (
    <div className={spinnerClass}>
      <div className="text-center">
        <Spinner 
          animation="border" 
          variant="primary" 
          size={size}
          className="mb-3"
        />
        <div className="text-muted">{text}</div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
