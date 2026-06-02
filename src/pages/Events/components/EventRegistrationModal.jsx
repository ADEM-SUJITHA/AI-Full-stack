import React from 'react';

const EventRegistrationModal = ({ isOpen, onClose, onConfirm, event }) => {
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    education: '',
    eventName: event ? event.title : '',
  });
  const [errors, setErrors] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  const educationOptions = [
    'Select Education',
    'Inter',
    'Diploma',
    'B.Tech',
    'M.Tech',
    'Graduate',
    'Post Graduation',
    'Job/Working Professional'
  ];

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10,15}$/.test(formData.phone.replace(/\s/g, '')))
      newErrors.phone = 'Phone number must be 10-15 digits';
    if (!formData.education || formData.education === 'Select Education') 
      newErrors.education = 'Please select your education level';
    if (!formData.eventName.trim()) newErrors.eventName = 'Event name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      // Simulate API delay
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
        // Auto-close after 3 seconds
        setTimeout(() => {
          setIsSuccess(false);
          setFormData({
            name: '',
            email: '',
            phone: '',
            education: '',
            eventName: event ? event.title : '',
          });
          if (onConfirm) {
            onConfirm();
          }
          onClose();
        }, 3000);
      }, 1000);
    }
  };

  if (!isOpen) return null;

  if (isSuccess) {
    return (
      <div className='modal-backdrop' onClick={onClose}>
        <div className='modal-content success-modal' onClick={e => e.stopPropagation()}>
          <div className='success-icon'>✓</div>
          <h2 className='success-title'>Registration Successful!</h2>
          <p className='success-message'>
            You have successfully registered for <strong>{formData.eventName}</strong>
          </p>
          <p className='success-details'>
            A confirmation email has been sent to <strong>{formData.email}</strong>
          </p>
          <p className='success-note'>
            We're excited to have you! You'll receive event reminders and updates soon.
          </p>
          <button className='btn-success-close' onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='modal-backdrop' onClick={onClose}>
      <div className='modal-content' onClick={e => e.stopPropagation()}>
        <div className='modal-header'>
          <h2>Register for Event</h2>
          <button className='modal-close' onClick={onClose}>
            &times;
          </button>
        </div>
        <form className='modal-form' onSubmit={handleSubmit}>
          <div className='form-group'>
            <label htmlFor='name'>Full Name *</label>
            <input
              type='text'
              id='name'
              name='name'
              placeholder='Enter your full name'
              value={formData.name}
              onChange={handleChange}
              required
            />
            {errors.name && <span className='error-message'>{errors.name}</span>}
          </div>
          <div className='form-group'>
            <label htmlFor='email'>Email Address *</label>
            <input
              type='email'
              id='email'
              name='email'
              placeholder='your.email@example.com'
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className='error-message'>{errors.email}</span>}
          </div>
          <div className='form-group'>
            <label htmlFor='phone'>Phone Number *</label>
            <input
              type='tel'
              id='phone'
              name='phone'
              placeholder='10-digit phone number'
              value={formData.phone}
              onChange={handleChange}
              required
            />
            {errors.phone && <span className='error-message'>{errors.phone}</span>}
          </div>
          <div className='form-group'>
            <label htmlFor='education'>Education Level *</label>
            <select
              id='education'
              name='education'
              value={formData.education}
              onChange={handleChange}
              required
            >
              {educationOptions.map((option, index) => (
                <option key={index} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.education && <span className='error-message'>{errors.education}</span>}
          </div>
          <div className='form-group'>
            <label htmlFor='eventName'>Event Name *</label>
            <input
              type='text'
              id='eventName'
              name='eventName'
              value={formData.eventName}
              disabled
              className='input-disabled'
            />
            {errors.eventName && <span className='error-message'>{errors.eventName}</span>}
          </div>
          <button 
            type='submit' 
            className='btn-submit'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registering...' : 'Register Now'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EventRegistrationModal;
