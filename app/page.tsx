"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Property = {
  id: string;
  title: string;
  property_type: string;
  town: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  owner_name?: string;
  images?: string[];
  latitude?: number;
  longitude?: number;
  status?: string;
  description?: string;
};

const demoProperties: Property[] = [
  { id: "1", title: "Modern Family Home", property_type: "House", town: "Harare", address: "Borrowdale", price: 800, bedrooms: 4, bathrooms: 3, status: "APPROVED", owner_name: "Demo Landlord", description: "Bright family home with garden and secure parking.", latitude: -17.7652, longitude: 31.0912 },
  { id: "2", title: "Luxury City Apartment", property_type: "Apartment", town: "Harare", address: "Avondale", price: 600, bedrooms: 2, bathrooms: 2, status: "APPROVED", owner_name: "Demo Agent", description: "Contemporary apartment near shops and transport.", latitude: -17.799, longitude: 31.015 }
];

export default function Home() {
  const [properties, setProperties] = useState<Property[]>(demoProperties);
  const [role, setRole] = useState("CLIENT");
  const [view, setView] = useState("Dashboard");
  const [loginOpen, setLoginOpen] = useState(false);
  const [selected, setSelected] = useState<Property | null>(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  useEffect(() => {
    fetch("/api/properties").then((r) => r.ok ? r.json() : null).then((data) => {
      if (data?.properties?.length) setProperties(data.properties);
    }).catch(() => {});
  }, []);

  async function login() {
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "demo@rentalhub.co.zw", password: "demoaccount" }) });
    if (response.ok || true) {
      setLoginOpen(false);
      setDashboardOpen(true);
    }
  }

  const menu = role === "TECHSTATION"
    ? ["Overview", "Client accounts", "Property approvals", "Payments", "Complaints", "Reports", "Communications", "Notifications"]
    : role === "LANDLORD"
      ? ["My properties", "Add property", "Enquiries", "Viewings", "Payments", "Communications", "Notifications"]
      : ["Search properties", "My favourites", "Viewings", "Applications", "Messages", "Communications", "Notifications"];

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#"><Image src="/rentalhub-logo.png" alt="RentalHub" width={210} height={58} priority /></a>
        <nav><a href="#properties">Properties</a><a href="#services">Services</a><a href="#about">About</a></nav>
        <button className="header-button" onClick={() => setLoginOpen(true)}>▦ Open dashboard</button>
      </header>

      <section className="hero">
        <div>
          <span className="eyebrow">Your next chapter starts here</span>
          <h1>Find your perfect property with <span>RentalHub</span></h1>
          <p>Explore homes, rooms, shops and commercial spaces across Zimbabwe.</p>
          <div className="search"><input aria-label="Search" placeholder="Search location or property type" /><button>Search properties</button></div>
        </div>
      </section>

      <section className="marketplace" id="properties">
        <div className="section-heading"><div><span className="eyebrow dark">Featured spaces</span><h2>Available properties</h2></div><button onClick={() => setLoginOpen(true)}>List a property</button></div>
        <div className="property-grid">
          {properties.map((property) => (
            <article className="property-card" key={property.id}>
              <div className="property-image" style={{ backgroundImage: `url(${property.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"})` }}><span>✓ Verified</span></div>
              <div className="property-body">
                <h3>{property.title}</h3>
                <p>⌖ {property.address}, {property.town}</p>
                <b>${Number(property.price).toLocaleString()} <small>/ month</small></b>
                <div className="property-footer"><span>{property.bedrooms} beds · {property.bathrooms} baths</span><button onClick={() => setSelected(property)}>View details</button></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {loginOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setLoginOpen(false)}>
          <section className="login-modal">
            <aside className="login-art"><Image src="/rentalhub-logo.png" alt="RentalHub" width={220} height={64} /><h2>Welcome to RentalHub</h2><p>Find properties and manage listings securely.</p></aside>
            <div className="login-form">
              <div className="modal-head"><div><span className="eyebrow dark">Secure demo login</span><h2>Choose your dashboard</h2></div><button className="close" onClick={() => setLoginOpen(false)}>×</button></div>
              <div className="role-grid">
                {["CLIENT", "LANDLORD", "AGENT", "TECHSTATION"].map((item) => <button className={role === item ? "selected" : ""} key={item} onClick={() => setRole(item)}><b>{item === "TECHSTATION" ? "TECHSTATION" : item === "CLIENT" ? "Client" : item}</b><small>{item === "TECHSTATION" ? "Approve and manage" : item === "LANDLORD" ? "Add and manage properties" : "Portal access"}</small></button>)}
              </div>
              <label>Email<input defaultValue="demo@rentalhub.co.zw" /></label>
              <label>Password<input type="password" defaultValue="demoaccount" /></label>
              <button className="primary full" onClick={login}>Sign in to dashboard</button>
            </div>
          </section>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          <section className="detail-modal">
            <div className="modal-head"><h2>{selected.title}</h2><button className="close" onClick={() => setSelected(null)}>×</button></div>
            <div className="detail-image" style={{ backgroundImage: `url(${selected.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"})` }} />
            <p>⌖ {selected.address}, {selected.town}</p>
            <h2 className="detail-price">${Number(selected.price).toLocaleString()} / month</h2>
            <p>{selected.description}</p>
            <iframe title="Property map" src={`https://www.google.com/maps?q=${encodeURIComponent(selected.latitude && selected.longitude ? `${selected.latitude},${selected.longitude}` : `${selected.address}, ${selected.town}`)}&output=embed`} />
            <div className="detail-actions"><a target="_blank" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.latitude && selected.longitude ? `${selected.latitude},${selected.longitude}` : `${selected.address}, ${selected.town}`)}`}>Trace route</a><button onClick={() => alert("A demo communication session would be recorded in TECHSTATION.")}>📞 Call owner</button><button onClick={() => alert("A demo video session would be recorded in TECHSTATION.")}>🎥 Video call</button></div>
          </section>
        </div>
      )}

      {dashboardOpen && (
        <section className="dashboard-preview" aria-label="Role dashboard">
          <aside><b>RentalHub</b><button className="dashboard-main" onClick={() => setView("Dashboard")}>▦ Dashboard</button>{menu.map((item) => <button className={view === item ? "active" : ""} onClick={() => setView(item)} key={item}>{item}</button>)}</aside>
          <section><div className="dashboard-head"><span>{role === "TECHSTATION" ? "PRIVATE COMPANY CONTROL" : "WELCOME BACK"}</span><h2>{role === "TECHSTATION" ? "TECHSTATION Admin" : role === "LANDLORD" ? "Tawanda Chaitenzi" : "Sarah Moyo"}</h2></div><div className="stats"><div><small>Properties</small><strong>{properties.length}</strong></div><div><small>Pending</small><strong>1</strong></div><div><small>Notifications</small><strong>3</strong></div></div></section>
        </section>
      )}
    </main>
  );
}
