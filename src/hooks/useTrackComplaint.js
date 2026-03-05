/**
 * hooks/useTrackComplaint.js
 *
 * Encapsulates the search state and API call for the Track page.
 */

import { useState } from "react";
import ApiService from "@/services/api.js";

export function useTrackComplaint() {
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState("");
  const [fieldErr, setFieldErr] = useState("");

  const search = async (rawId) => {
    const cid = (rawId || "").trim().toUpperCase();

    // Client-side format validation before hitting the API
    if (!cid) {
      setFieldErr("Please enter a Complaint ID");
      return;
    }
    if (!/^CMP\d{5}$/.test(cid)) {
      setFieldErr("Format: CMP followed by 5 digits — e.g. CMP10234");
      return;
    }

    setFieldErr("");
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const data = await ApiService.trackComplaint(cid);
      setResult(data);
    } catch (err) {
      if (err.code === "NOT_FOUND") {
        setError(`No complaint found with ID "${cid}". Please check and try again.`);
      } else if (err.message === "Failed to fetch") {
        setError("Network error — please check your connection.");
      } else {
        setError(err.message || "Could not retrieve complaint. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError("");
    setFieldErr("");
  };

  return { loading, result, error, fieldErr, setFieldErr, search, reset };
}
