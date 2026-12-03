
import React, { useEffect, useState } from "react";

function Properties() {
  const [properties, setProperties] = useState([]);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [rent, setRent] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("rentchainToken");

  const user = JSON.parse(
    localStorage.getItem("rentchainUser") || "null"
  );

  const isLandlord = user?.role === "Landlord";

  const fetchProperties = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/properties"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load properties");
      }

      setProperties(data.properties || []);
    } catch (error) {
      console.error(error);
      alert("Properties load nahi ho paayi. Backend check karo.");
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleAddProperty = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("Please login first!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/properties",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title,
            location,
            rent,
            description
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Property could not be added");
      }

      alert("Property added successfully!");

      setTitle("");
      setLocation("");
      setRent("");
      setDescription("");

      await fetchProperties();

    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/properties/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Property deleted successfully!");
      await fetchProperties();

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  return (
    <div className="App">
      <h1>🏠 Property Listings</h1>
      <p>Explore and manage rental properties with RentChain.</p>

      {isLandlord && (
        <div className="dashboard-card">
          <h2>Add New Property</h2>

          <form onSubmit={handleAddProperty}>
            <input
              type="text"
              placeholder="Property Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Monthly Rent (₹)"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              min="1"
              required
            />

            <textarea
              placeholder="Property Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Property"}
            </button>
          </form>
        </div>
      )}

      {!isLandlord && (
        <p>You are viewing properties as a Tenant.</p>
      )}

      <h2>Available Properties</h2>

      {properties.length === 0 ? (
        <p>No properties available yet.</p>
      ) : (
        <div className="dashboard-menu">
          {properties.map((property) => (
            <div className="dashboard-card" key={property.id}>
              <h3>{property.title}</h3>
              <p><strong>Location:</strong> {property.location}</p>
              <p><strong>Monthly Rent:</strong> ₹{property.rent}</p>
              <p><strong>Description:</strong> {property.description}</p>
              <p><strong>Landlord:</strong> {property.landlord}</p>

              {isLandlord && (
                <button
                  onClick={() => handleDeleteProperty(property.id)}
                >
                  Delete Property
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Properties;
