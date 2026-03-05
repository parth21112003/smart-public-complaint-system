/**
 * hooks/useComplaintForm.js
 *
 * Encapsulates all state, validation, and submission logic
 * for the complaint form. Keeps ComplaintForm.jsx a pure UI file.
 */

import { useState } from "react";
import ApiService  from "@/services/api.js";
import Validators  from "@/utils/validators.js";

const INITIAL_FIELDS = {
  name:        "",
  phone:       "",
  category:    "",
  description: "",
  anonymous:   false,
};

const INITIAL_LOCATION = { text: "", lat: null, lng: null };

export function useComplaintForm(onSuccess) {
  const [fields,   setFields]   = useState(INITIAL_FIELDS);
  const [location, setLocation] = useState(INITIAL_LOCATION);
  const [photo,    setPhoto]    = useState(null);
  const [video,    setVideo]    = useState(null);
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState("");
  const [loading,  setLoading]  = useState(false);

  // ── Field updater ───────────────────────────────────────────
  const setField = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    // Clear the error for this field on change
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleLocationChange = (loc) => {
    setLocation(loc);
    if (errors.location) setErrors((prev) => ({ ...prev, location: null }));
  };

  const handlePhotoChange = (file) => {
    setPhoto(file);
    if (errors.photo) setErrors((prev) => ({ ...prev, photo: null }));
  };

  const handleVideoChange = (file) => {
    setVideo(file);
    if (errors.video) setErrors((prev) => ({ ...prev, video: null }));
  };

  // ── Validation ──────────────────────────────────────────────
  const validate = () => {
    const raw = {
      name:        Validators.name(fields.name),
      phone:       fields.anonymous ? null : Validators.phone(fields.phone),
      location:    Validators.location(location.text),
      category:    Validators.category(fields.category),
      description: Validators.description(fields.description),
      photo:       Validators.photo(photo),
      video:       Validators.video(video),
    };
    // Keep only the fields that actually have errors
    const active = Object.fromEntries(Object.entries(raw).filter(([, v]) => v));
    setErrors(active);
    return Object.keys(active).length === 0;
  };

  // ── Submission ──────────────────────────────────────────────
  const handleSubmit = async () => {
    setApiError("");
    if (!validate()) {
      // Scroll the first invalid field into view
      const firstInvalid = document.querySelector("[aria-invalid='true'], .error-field");
      firstInvalid?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name",        fields.name.trim());
      formData.append("phone",       fields.anonymous ? "" : fields.phone.replace(/\D/g, ""));
      formData.append("location",    location.text.trim());
      formData.append("category",    fields.category);
      formData.append("description", fields.description.trim());
      formData.append("anonymous",   fields.anonymous);

      if (location.lat !== null) formData.append("lat", location.lat);
      if (location.lng !== null) formData.append("lng", location.lng);
      if (photo) formData.append("photo", photo);
      if (video) formData.append("video", video);

      const response = await ApiService.submitComplaint(formData);
      onSuccess(response.complaint_id);
    } catch (err) {
      setApiError(
        err.message === "Failed to fetch"
          ? "Network error — please check your connection and try again."
          : err.message || "Submission failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    // State
    fields, location, photo, video, errors, apiError, loading,
    // Handlers
    setField, handleLocationChange, handlePhotoChange, handleVideoChange, handleSubmit,
  };
}
