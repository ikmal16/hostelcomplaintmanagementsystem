// components/ComplaintForm.js
import React, { useState, useRef } from 'react';
import { supabase } from '../supabaseClient';
import ReCAPTCHA from "react-google-recaptcha";
import './ComplaintForm.css';

function ComplaintForm({ setCurrentPage, user }) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    hostelBlock: '',
    roomNumber: '',
    category: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      setMessage({ text: 'Please complete the captcha verification.', type: 'error' });
      return;
    }

    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const { error } = await supabase
        .from('complaints')
        .insert([
          {
            user_id: user.id,
            user_email: user.email,
            name: formData.name,
            student_id: formData.studentId,
            hostel_block: formData.hostelBlock,
            room_number: formData.roomNumber,
            category: formData.category,
            description: formData.description,
            status: 'pending'
          }
        ]);

      if (error) throw error;

      setMessage({
        text: 'Complaint submitted successfully!',
        type: 'success'
      });

      // Reset form
      setFormData({
        name: '',
        studentId: '',
        hostelBlock: '',
        roomNumber: '',
        category: '',
        description: ''
      });
      setCaptchaToken(null);
      if (captchaRef.current) {
        captchaRef.current.reset();
      }

      // Redirect to my complaints after 2 seconds
      setTimeout(() => {
        setCurrentPage('my-complaints');
      }, 2000);

    } catch (error) {
      console.error('Submission error:', error);
      setMessage({
        text: 'Error submitting complaint: ' + error.message,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-container">
        <h2 className="form-title">Submit a Complaint</h2>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="complaint-form">
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Student ID</label>
            <input
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              required
              placeholder="Enter your student ID"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Hostel Block</label>
              <input
                type="text"
                name="hostelBlock"
                value={formData.hostelBlock}
                onChange={handleChange}
                required
                placeholder="e.g., Block A"
              />
            </div>

            <div className="form-group">
              <label>Room Number</label>
              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                required
                placeholder="e.g., 101"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Complaint Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Furniture">Furniture</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Internet/WiFi">Internet/WiFi</option>
              <option value="Air Conditioning">Air Conditioning</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              placeholder="Please describe your complaint in detail..."
            />
          </div>

          <div className="form-group">
            <ReCAPTCHA
              ref={captchaRef}
              sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" // TEST KEY - Replace with your own
              onChange={handleCaptchaChange}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => setCurrentPage('dashboard')}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ComplaintForm;