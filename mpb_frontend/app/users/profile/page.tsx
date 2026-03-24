"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";

type ProfileData = {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  home_address: string | null;
};

type ValidationErrors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
};

export default function ProfilePage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // Validation functions
  const isValidEmail = (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const isValidPhoneNumber = (value: string): boolean => {
    if (!value) return true; // Phone is optional
    const normalized = value.replace(/\s+/g, "");
    return /^\+?\d{7,15}$/.test(normalized);
  };

  const isValidName = (value: string): boolean => {
    return /^[a-zA-Z\s'-]{2,100}$/.test(value);
  };

  // Validation on Submit
  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    // Validate firstName
    if (!firstName.trim()) {
      errors.firstName = "Name is required";
    } else if (!isValidName(firstName)) {
      errors.firstName = "Name must contain only letters, spaces, hyphens, and apostrophes (2-100 characters)";
    }

    // Validate lastName
    if (!lastName.trim()) {
      errors.lastName = "Surname is required";
    } else if (!isValidName(lastName)) {
      errors.lastName = "Surname must contain only letters, spaces, hyphens, and apostrophes (2-100 characters)";
    }

    // Validate email
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!isValidEmail(email)) {
      errors.email = "Please enter a valid email address";
    }

    // Validate phoneNumber (optional)
    if (phoneNumber && !isValidPhoneNumber(phoneNumber)) {
      errors.phoneNumber = "Phone number must contain 7-15 digits (spaces allowed)";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Clear validation error for a field when user corrects it
  const clearFieldError = (field: keyof ValidationErrors) => {
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get access token from localStorage
        const storedUserStr = localStorage.getItem("user");
        let accessToken: string | null = null;

        if (storedUserStr) {
          try {
            const userSession = JSON.parse(storedUserStr);
            accessToken = userSession.accessToken;
          } catch (err) {
            console.error("Failed to parse user session", err);
          }
        }

        if (!accessToken) {
          setError("Authentication token not found. Please log in again.");
          setLoading(false);
          return;
        }

        // Fetch profile from backend - using the /get-profile endpoint
        const response = await fetch("http://localhost:3002/api/users/get-profile", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Failed to fetch profile (${response.status})`
          );
        }

        const profileData: ProfileData = await response.json();

        // Populate form with fetched data
        setFirstName(profileData.first_name || "");
        setLastName(profileData.last_name || "");
        setEmail(profileData.email || "");
        setPhoneNumber(profileData.phone_number || "");
        setHomeAddress(profileData.home_address || "");
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load profile";
        setError(errorMessage);
        console.error("Profile fetch error:", err);

        // Fallback to localStorage if API fails
        const storedUserStr = localStorage.getItem("user");
        if (storedUserStr) {
          try {
            const user = JSON.parse(storedUserStr);
            if (user.first_name) setFirstName(user.first_name);
            if (user.last_name) setLastName(user.last_name);
            if (user.email) setEmail(user.email);
            if (user.phone_number) setPhoneNumber(user.phone_number);
            if (user.home_address) setHomeAddress(user.home_address);
          } catch (fallbackErr) {
            console.error("Failed to parse user session", fallbackErr);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    try {
      setSubmitting(true);
      setSubmitError(null);
      setSubmitSuccess(false);
      setValidationErrors({}); // Clear any previous field errors

      // Get access token from localStorage
      const storedUserStr = localStorage.getItem("user");
      let accessToken: string | null = null;

      if (storedUserStr) {
        try {
          const userSession = JSON.parse(storedUserStr);
          accessToken = userSession.accessToken;
        } catch (err) {
          console.error("Failed to parse user session", err);
        }
      }

      if (!accessToken) {
        setSubmitError("Authentication token not found. Please log in again.");
        setSubmitting(false);
        return;
      }

      // Send profile update to backend
      const response = await fetch("http://localhost:3002/api/users/update-profile", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone_number: phoneNumber,
          home_address: homeAddress,
        }),
      }).catch((err) => {
        throw new Error(
          err instanceof TypeError
            ? "Network error: Unable to reach the server. Please check your connection and try again."
            : err.message || "An unexpected error occurred"
        );
      });

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch (parseErr) {
          console.error("Failed to parse error response", parseErr);
        }

        // Map backend error messages to field-level errors
        const fieldErrors: ValidationErrors = {};
        const errorMessage = errorData.error || errorData.message || "";

        // Parse field-specific errors from backend
        if (errorMessage.includes("first_name")) {
          fieldErrors.firstName = "Invalid name: " + errorMessage;
        } else if (errorMessage.includes("last_name")) {
          fieldErrors.lastName = "Invalid surname: " + errorMessage;
        } else if (errorMessage.includes("email")) {
          fieldErrors.email = errorMessage.includes("already in use") 
            ? "This email is already in use" 
            : "Invalid email: " + errorMessage;
        } else if (errorMessage.includes("phone_number")) {
          fieldErrors.phoneNumber = "Invalid phone number: " + errorMessage;
        }

        // If we have field errors, set them so the user can correct them
        if (Object.keys(fieldErrors).length > 0) {
          setValidationErrors(fieldErrors);
          setSubmitError(null); // Don't show general error if we have field errors
        } else {
          // General error for unexpected failures
          setSubmitError(
            errorMessage || `Failed to update profile (${response.status}). Please try again.`
          );
        }

        setSubmitting(false);
        return;
      }

      const updatedProfile = await response.json();

      // Update React state directly with server response to reflect saved values
      const user = updatedProfile.user || updatedProfile;
      if (user.first_name) setFirstName(user.first_name);
      if (user.last_name) setLastName(user.last_name);
      if (user.email) setEmail(user.email);
      if (user.phone_number !== undefined) setPhoneNumber(user.phone_number || "");
      if (user.home_address !== undefined) setHomeAddress(user.home_address || "");

      // Update localStorage with new profile data
      if (storedUserStr) {
        try {
          const userSession = JSON.parse(storedUserStr);
          userSession.first_name = user.first_name;
          userSession.last_name = user.last_name;
          userSession.email = user.email;
          userSession.phone_number = user.phone_number;
          userSession.home_address = user.home_address;
          localStorage.setItem("user", JSON.stringify(userSession));
        } catch (err) {
          console.error("Failed to update localStorage", err);
        }
      }

      setSubmitSuccess(true);
      setValidationErrors({}); // Clear any validation errors on success
      
      // Clear success message after 4 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 4000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update profile";
      setSubmitError(errorMessage);
      console.error("Profile update error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Mobile Navbar */}
      <div className="dashboard-mobile-nav">
          <Link href="/dashboard" className="flex items-center gap-3">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
          </Link>
          <span className="text-xl font-extrabold tracking-tight text-base-content">
            Profile Setup
          </span>
          <div className="w-6"></div> {/* Spacer for centering */}
        </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="loading loading-spinner loading-lg text-primary mb-4"></div>
            <p className="text-lg text-base-content/70">Loading your profile...</p>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && !loading && (
        <div className="alert alert-error shadow-lg mx-4 mt-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l-2-2m0 0l-2-2m2 2l2-2m-2 2l-2 2m7-2a5 5 0 11-10 0 5 5 0 0110 0z" />
          </svg>
          <div>
            <h3 className="font-bold">Error Loading Profile</h3>
            <div className="text-sm">{error}</div>
          </div>
        </div>
      )}

      {/* Content - Only show when not loading */}
      {!loading && (
        <div className="profile-content-pad">
          {/* Header */}
          <header className="mb-10 lg:mb-14">
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
              Personal Information
            </h1>
            <p className="text-lg text-base-content/60 font-medium">
              Manage your profile details and settings.
            </p>
          </header>

          <div className="profile-card">
            {/* Username Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-base-content">
                {firstName || lastName ? `${firstName} ${lastName}` : "User Profile"}
              </h2>
            </div>

            {/* Details Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
              <h3 className="text-2xl font-bold text-base-content mb-4">Details</h3>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearFieldError('firstName');
                    }}
                    className={`input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 text-base-content px-6 font-bold h-14 shadow-inner ${
                      validationErrors.firstName ? 'focus:ring-error/50' : 'focus:ring-primary/50'
                    }`}
                  />
                  {validationErrors.firstName && (
                    <p className="text-error text-sm px-1 font-medium">{validationErrors.firstName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Surname</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearFieldError('lastName');
                    }}
                    className={`input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 text-base-content px-6 font-bold h-14 shadow-inner ${
                      validationErrors.lastName ? 'focus:ring-error/50' : 'focus:ring-primary/50'
                    }`}
                  />
                  {validationErrors.lastName && (
                    <p className="text-error text-sm px-1 font-medium">{validationErrors.lastName}</p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    className={`input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 text-base-content px-6 font-bold h-14 shadow-inner ${
                      validationErrors.email ? 'focus:ring-error/50' : 'focus:ring-primary/50'
                    }`}
                  />
                  {validationErrors.email && (
                    <p className="text-error text-sm px-1 font-medium">{validationErrors.email}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      clearFieldError('phoneNumber');
                    }}
                    className={`input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 text-base-content px-6 font-bold h-14 shadow-inner ${
                      validationErrors.phoneNumber ? 'focus:ring-error/50' : 'focus:ring-primary/50'
                    }`}
                  />
                  {validationErrors.phoneNumber && (
                    <p className="text-error text-sm px-1 font-medium">{validationErrors.phoneNumber}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Address</label>
                <input
                  type="text"
                  value={homeAddress}
                  onChange={(e) => setHomeAddress(e.target.value)}
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>
              <p className="text-xs text-base-content/50 px-2 font-medium mt-1">Verified primary location</p>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Address 2</label>
                <input
                  type="text"
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>

              <div className="flex items-center gap-2">
                <button type="button" className="text-primary font-bold flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Address
                </button>
                <input
                  type="text"
                  placeholder=""
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>
              
              {/* Success message after form submission */}
              {submitSuccess && (
                <div className="alert alert-success shadow-lg border-l-4 border-success bg-success/10 fade-in">
                  <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6 text-success" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <h3 className="font-bold text-success">Profile Updated Successfully</h3>
                    <div className="text-sm text-success/80">Your profile changes have been saved and are now visible to other users.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(false)}
                    className="btn btn-ghost btn-sm"
                    aria-label="Close success message"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Error message for form submission */}
              {submitError && (
                <div className="alert alert-error shadow-lg border-l-4 border-error bg-error/10">
                  <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6 text-error" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l-2-2m0 0l-2-2m2 2l2-2m-2 2l-2 2m7-2a5 5 0 11-10 0 5 5 0 0110 0z" />
                  </svg>
                  <div className="flex-1">
                    <h3 className="font-bold text-error">Error Updating Profile</h3>
                    <div className="text-sm text-error/80">{submitError}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitError(null)}
                    className="btn btn-ghost btn-sm"
                    aria-label="Close error message"
                  >
                    ✕
                  </button>
                </div>
              )}
              
              {/* Once this button is pressed, the values in the form need to be checked for changes. If changes, then send req. */}
              <div className="pt-6 border-t border-base-200 flex justify-center">
                <button 
                  type="submit" 
                  disabled={submitting || Object.keys(validationErrors).length > 0}
                  className={`btn rounded-full px-8 h-12 font-bold shadow-sm flex items-center gap-2 ${
                    submitting || Object.keys(validationErrors).length > 0
                      ? "btn-disabled opacity-50 cursor-not-allowed" 
                      : "btn-error text-error-content"
                  }`}
                >
                  {submitting && <span className="loading loading-spinner loading-sm"></span>}
                  {submitting ? "Updating..." : "Confirm All"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
