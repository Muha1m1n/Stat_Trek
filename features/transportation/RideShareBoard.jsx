import React, { useState, useEffect } from "react";
import { 
  Users, 
  Calendar, 
  MapPin, 
  User, 
  Clock, 
  Trash2,
  Plus
} from "lucide-react";

export default function RideShareBoard({ trailId }) {
  const [posts, setPosts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    creatorName: "",
    departureDate: "",
    departureTime: "",
    startLocation: "Srinagar City Center",
    spotsAvailable: 4,
    pricePerPerson: "",
    contactNumber: "",
    notes: ""
  });

  // Load postings from localStorage
  useEffect(() => {
    const cached = localStorage.getItem("stattrek_ride_share_posts");
    if (cached) {
      setPosts(JSON.parse(cached));
    } else {
      // Mock initial postings if empty to make it look active
      const mockPosts = [
        {
          id: "mock-1",
          trailId: "tarsar-marsar",
          creatorName: "Aarav Sharma",
          departureDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days later
          departureTime: "06:30",
          startLocation: "Srinagar Airport (SXR)",
          spotsAvailable: 3,
          pricePerPerson: 1000,
          contactNumber: "+91 98765 43210",
          notes: "Already booked a Sumo. Looking to split the ₹4,000 cost between 4 people."
        },
        {
          id: "mock-2",
          trailId: "kashmir-great-lakes",
          creatorName: "Priya Patel",
          departureDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], // 3 days later
          departureTime: "07:00",
          startLocation: "Lal Chowk, Srinagar",
          spotsAvailable: 2,
          pricePerPerson: 800,
          contactNumber: "+91 88888 77777",
          notes: "Shared ride. Friendly hikers only. Carrying heavy backpacks."
        }
      ];
      localStorage.setItem("stattrek_ride_share_posts", JSON.stringify(mockPosts));
      setPosts(mockPosts);
    }
  }, []);

  const trailPosts = posts.filter(p => p.trailId === trailId);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!form.creatorName || !form.departureDate || !form.departureTime || !form.pricePerPerson || !form.contactNumber) {
      alert("Please fill in all required fields.");
      return;
    }

    const newPost = {
      ...form,
      id: "ride-" + Date.now(),
      trailId,
      spotsAvailable: parseInt(form.spotsAvailable) || 1,
      pricePerPerson: parseInt(form.pricePerPerson) || 0
    };

    const updatedPosts = [newPost, ...posts];
    localStorage.setItem("stattrek_ride_share_posts", JSON.stringify(updatedPosts));
    setPosts(updatedPosts);
    
    // Reset Form
    setForm({
      creatorName: "",
      departureDate: "",
      departureTime: "",
      startLocation: "Srinagar City Center",
      spotsAvailable: 4,
      pricePerPerson: "",
      contactNumber: "",
      notes: ""
    });
    setShowForm(false);
  };

  const handleRemovePost = (postId) => {
    const updatedPosts = posts.filter(p => p.id !== postId);
    localStorage.setItem("stattrek_ride_share_posts", JSON.stringify(updatedPosts));
    setPosts(updatedPosts);
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <h4 style={{ fontSize: "1.1rem", fontWeight: 800, textTransform: "uppercase", margin: 0 }}>
          🚗 Hiker Ride Share Coordinator
        </h4>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-secondary" 
          style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", padding: "6px 12px" }}
        >
          <Plus size={14} /> {showForm ? "Cancel Posting" : "Post a Ride"}
        </button>
      </div>

      {showForm && (
        <form 
          onSubmit={handleFormSubmit} 
          style={{ 
            background: "#ffffff", 
            border: "2px solid #000000", 
            borderRadius: "8px", 
            padding: "15px", 
            marginBottom: "20px", 
            boxShadow: "3px 3px 0px #000000" 
          }}
          className="theme-dark-form-bg"
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }} className="mobile-grid-1">
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Your Name *</label>
              <input 
                type="text" 
                name="creatorName" 
                value={form.creatorName} 
                onChange={handleInputChange} 
                placeholder="e.g. Rahul Verma"
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Contact No / WhatsApp *</label>
              <input 
                type="text" 
                name="contactNumber" 
                value={form.contactNumber} 
                onChange={handleInputChange} 
                placeholder="e.g. +91 99000 88000"
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }} className="mobile-grid-1">
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Departure Date *</label>
              <input 
                type="date" 
                name="departureDate" 
                value={form.departureDate} 
                onChange={handleInputChange} 
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Departure Time *</label>
              <input 
                type="time" 
                name="departureTime" 
                value={form.departureTime} 
                onChange={handleInputChange} 
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr 1fr", gap: "10px", marginBottom: "10px" }} className="mobile-grid-1">
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Spots Left *</label>
              <input 
                type="number" 
                name="spotsAvailable" 
                value={form.spotsAvailable} 
                onChange={handleInputChange} 
                min="1" 
                max="8" 
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Start Pickup Location *</label>
              <input 
                type="text" 
                name="startLocation" 
                value={form.startLocation} 
                onChange={handleInputChange} 
                placeholder="e.g. Srinagar Airport"
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Est. Cost Split (₹) *</label>
              <input 
                type="number" 
                name="pricePerPerson" 
                value={form.pricePerPerson} 
                onChange={handleInputChange} 
                placeholder="₹ Per Person" 
                style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px" }}
                required 
              />
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, marginBottom: "4px" }}>Notes / Travel details</label>
            <textarea 
              name="notes" 
              value={form.notes} 
              onChange={handleInputChange} 
              placeholder="e.g. Sharing private Sumo. Split cost equally. Meet at 6 AM."
              style={{ width: "100%", padding: "8px", border: "2px solid #000000", borderRadius: "4px", minHeight: "60px", resize: "vertical" }}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", padding: "10px", fontWeight: 800, textTransform: "uppercase" }}
          >
            Submit Listing
          </button>
        </form>
      )}

      {trailPosts.length === 0 ? (
        <div style={{ background: "rgba(0,0,0,0.02)", border: "1px dashed rgba(0,0,0,0.15)", borderRadius: "8px", padding: "20px", textAlign: "center" }} className="theme-dark-border">
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            No active ride-share listings for this trek yet. Be the first to post!
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }} className="mobile-grid-1">
          {trailPosts.map((post) => (
            <div 
              key={post.id} 
              style={{ 
                background: "#ffffff", 
                border: "2px solid #000000", 
                borderRadius: "8px", 
                padding: "12px", 
                display: "flex", 
                flexDirection: "column", 
                justifyContent: "space-between",
                position: "relative",
                boxShadow: "3px 3px 0px #000000"
              }}
              className="theme-dark-card-bg"
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <User size={14} style={{ color: "var(--accent-glacier)" }} />
                    <span style={{ fontWeight: 800, fontSize: "0.85rem" }}>{post.creatorName}</span>
                  </div>
                  <span className="badge badge-low" style={{ fontSize: "0.65rem", padding: "2px 6px" }}>
                    {post.spotsAvailable} Seats Left
                  </span>
                </div>

                <div style={{ fontSize: "0.75rem", display: "flex", flexDirection: "column", gap: "4px", color: "var(--color-text-secondary)", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Calendar size={12} />
                    <span>{new Date(post.departureDate).toLocaleDateString()} at {post.departureTime}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <MapPin size={12} />
                    <span>Start: {post.startLocation}</span>
                  </div>
                </div>

                {post.notes && (
                  <p style={{ fontSize: "0.75rem", fontStyle: "italic", background: "rgba(0,0,0,0.03)", padding: "6px", borderRadius: "4px", margin: "0 0 10px 0" }} className="theme-dark-notes-bg">
                    "{post.notes}"
                  </p>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "5px", borderTop: "1px solid var(--border-color)", paddingTop: "8px" }}>
                <div>
                  <span style={{ fontSize: "0.6rem", display: "block", color: "var(--color-text-muted)" }}>EST. SPLIT COST</span>
                  <span style={{ fontWeight: 800, color: "var(--accent-safety)", fontSize: "0.95rem" }}>₹{post.pricePerPerson}</span>
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <a 
                    href={`tel:${post.contactNumber}`} 
                    className="btn btn-secondary" 
                    style={{ fontSize: "0.7rem", padding: "4px 8px", fontWeight: 700 }}
                  >
                    Call Driver
                  </a>
                  <button 
                    onClick={() => handleRemovePost(post.id)}
                    className="theme-dark-btn-trash"
                    style={{ 
                      background: "#fee2e2", 
                      border: "1px solid #ef4444", 
                      color: "#b91c1c", 
                      padding: "4px 6px", 
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                    title="Remove listing"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
