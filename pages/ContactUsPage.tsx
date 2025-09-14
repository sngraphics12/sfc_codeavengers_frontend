import React, { useState } from "react";

const ContactUsPage: React.FC = () => {
  const inputClasses =
    "mt-1 block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  // Regex patterns
  const nameRegex = /^[a-zA-Z\s]{3,50}$/; // सिर्फ़ अक्षर और space, 3-50 length
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // basic email pattern
  const subjectRegex = /^.{3,100}$/; // 3-100 characters
  const messageRegex = /^.{10,1000}$/; // 10-1000 characters

  const validate = () => {
    let newErrors = { name: "", email: "", subject: "", message: "" };
    let isValid = true;

    if (!nameRegex.test(formData.name)) {
      newErrors.name = "Name must be 3-50 letters only.";
      isValid = false;
    }
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
      isValid = false;
    }
    if (!subjectRegex.test(formData.subject)) {
      newErrors.subject = "Subject must be between 3-100 characters.";
      isValid = false;
    }
    if (!messageRegex.test(formData.message)) {
      newErrors.message = "Message must be between 10-1000 characters.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setErrors({ ...errors, [e.target.id]: "" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      alert("Form submitted successfully!");
      // यहाँ आप backend API call कर सकते हैं
      setFormData({ name: "", email: "", subject: "", message: "" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Get in Touch</h1>
        <p className="text-text-secondary mt-2">
          We'd love to hear from you. Please fill out the form below.
        </p>
      </div>
      <div className="mt-12 bg-surface p-8 rounded-lg shadow-lg">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-text-primary"
            >
              Name
            </label>
            <input
              type="text"
              id="name"
              className={inputClasses}
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-text-primary"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              className={inputClasses}
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="subject"
              className="block text-sm font-medium text-text-primary"
            >
              Subject
            </label>
            <input
              type="text"
              id="subject"
              className={inputClasses}
              value={formData.subject}
              onChange={handleChange}
            />
            {errors.subject && (
              <p className="text-red-500 text-sm mt-1">{errors.subject}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="message"
              className="block text-sm font-medium text-text-primary"
            >
              Message
            </label>
            <textarea
              id="message"
              rows={4}
              className={inputClasses}
              value={formData.message}
              onChange={handleChange}
            ></textarea>
            {errors.message && (
              <p className="text-red-500 text-sm mt-1">{errors.message}</p>
            )}
          </div>
          <div className="md:col-span-2 text-right">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactUsPage;
