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
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("demo@rentalhub.co.zw");
  const [authPassword, setAuthPassword] = useState("demoaccount");
  const [listingFeePaid, setListingFeePaid] = useState(false);
  const [listingMessage, setListingMessage] = useState("");
  const [listingPhotos, setListingPhotos] = useState<string[]>([]);
  const [listingCoordinates, setListingCoordinates] = useState<{lat:number;lng:number}|null>(null);

  useEffect(() => {
    fetch("/api/properties").then((r) => r.ok ? r.json() : null).then((data) => {
      if (data?.properties?.length) setProperties(data.properties);
    }).catch(() => {});
  }, []);

  async function authenticate() {
    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const body = authMode === "register"
      ? { name: authName, email: authEmail, password: authPassword, role }
      : { email: authEmail, password: authPassword };
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (response.ok) {
        setLoginOpen(false);
        setDashboardOpen(true);
        return;
      }
      if (response.status === 500) throw new Error("Database not connected");
      const result = await response.json();
      alert(result.error || "Unable to sign in");
    } catch {
      alert("Database connection unavailable. Complete Neon setup before account access.");
    }
  }

  function captureLocation() {
    if (!navigator.geolocation) {
      setListingMessage("GPS location is not available.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setListingCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude });
        setListingMessage("Current property location captured.");
      },
      () => setListingMessage("Location permission was not granted."),
      { enableHighAccuracy: true }
    );
  }

  function previewPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []).slice(0, 6);
    Promise.all(files.map((file) => new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    }))).then(setListingPhotos);
  }

  async function submitListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!listingFeePaid) {
      setListingMessage("Complete the $5 listing fee before submitting.");
      return;
    }
    if (!listingPhotos.length) {
      setListingMessage("At least one property picture is required.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get("title"),
      propertyType: form.get("propertyType"),
      address: form.get("address"),
      town: form.get("town"),
      province: form.get("province"),
      price: Number(form.get("price")),
      bedrooms: Number(form.get("bedrooms")),
      bathrooms: Number(form.get("bathrooms")),
      description: form.get("description"),
      latitude: listingCoordinates?.lat,
      longitude: listingCoordinates?.lng,
      listingFeeAmount: 5,
      images: listingPhotos
    };
    const response = await fetch("/api/properties", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) {
      setListingMessage("Paid listing submitted. TECHSTATION will approve it after verification.");
      setListingFeePaid(false);
      setListingPhotos([]);
      setView("My properties");
      return;
    }
    const result = await response.json();
    setListingMessage(result.error || "Listing submission failed.");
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
              <div className="modal-head"><div><span className="eyebrow dark">Secure account access</span><h2>{authMode === "register" ? "Create your account" : "Choose your dashboard"}</h2></div><button className="close" onClick={() => setLoginOpen(false)}>×</button></div>
              <div className="auth-tabs"><button className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>Sign in</button><button className={authMode === "register" ? "active" : ""} onClick={() => setAuthMode("register")}>Register</button></div>
              <div className="role-grid">
                {["CLIENT", "LANDLORD", "AGENT", "TECHSTATION"].map((item) => <button className={role === item ? "selected" : ""} key={item} onClick={() => setRole(item)}><b>{item === "TECHSTATION" ? "TECHSTATION" : item === "CLIENT" ? "Client" : item}</b><small>{item === "TECHSTATION" ? "Approve and manage" : item === "LANDLORD" ? "Add and manage properties" : "Portal access"}</small></button>)}
              </div>
              {authMode === "register" && <label>Full name<input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Enter full name" /></label>}
              <label>Email<input value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="name@example.com" /></label>
              <label>Password<input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} /></label>
              {role === "LANDLORD" && <div className="fee-note">Landlord listing access requires a $5 registration/listing fee. TECHSTATION verifies payment before approval.</div>}
              <button className="primary full" onClick={authenticate}>{authMode === "register" ? "Register and open dashboard" : "Sign in to dashboard"}</button>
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
          <section>
            <div className="dashboard-head"><span>{role === "TECHSTATION" ? "PRIVATE COMPANY CONTROL" : "WELCOME BACK"}</span><h2>{role === "TECHSTATION" ? "TECHSTATION Admin" : role === "LANDLORD" ? "Tawanda Chaitenzi" : "Sarah Moyo"}</h2></div>
            {view === "Add property" && (role === "LANDLORD" || role === "AGENT") ? (
              <div className="listing-panel">
                <h2>Submit paid property listing</h2>
                <p className="listing-note">Property details and assets remain pending until TECHSTATION verifies the $5 fee and approves the listing.</p>
                <form onSubmit={submitListing}>
                  <div className="listing-grid">
                    <label>Property title<input name="title" required placeholder="Modern 2-bedroom apartment" /></label>
                    <label>Property type<select name="propertyType" required><option>House</option><option>Apartment</option><option>Room</option><option>Shop</option><option>Commercial</option><option>Stand</option><option>Industrial</option><option>Farm</option></select></label>
                    <label>Town<input name="town" required placeholder="Harare" /></label>
                    <label>Province<input name="province" placeholder="Harare" /></label>
                    <label>Street / area<input name="address" required placeholder="Borrowdale, Harare" /></label>
                    <label>Monthly price (USD)<input name="price" type="number" min="1" required /></label>
                    <label>Bedrooms<input name="bedrooms" type="number" min="0" defaultValue="2" /></label>
                    <label>Bathrooms<input name="bathrooms" type="number" min="0" defaultValue="1" /></label>
                  </div>
                  <label>Description<textarea name="description" rows={4} placeholder="Describe the property and amenities" /></label>
                  <div className="listing-location"><button type="button" onClick={captureLocation}>📍 Use current GPS location</button><span>{listingCoordinates ? `${listingCoordinates.lat.toFixed(5)}, ${listingCoordinates.lng.toFixed(5)}` : "GPS not captured"}</span></div>
                  <label>Property pictures<input type="file" accept="image/*" multiple onChange={previewPhotos} /></label>
                  {listingPhotos.length > 0 && <div className="photo-preview">{listingPhotos.map((photo, index) => <img src={photo} alt={`Property preview ${index + 1}`} key={photo.slice(0, 32) + index} />)}</div>}
                  <label className="payment-check"><input type="checkbox" checked={listingFeePaid} onChange={(event) => setListingFeePaid(event.target.checked)} /> I confirm payment of the $5 listing fee</label>
                  {listingMessage && <div className="listing-status">{listingMessage}</div>}
                  <button className="primary" type="submit">Submit for TECHSTATION approval</button>
                </form>
              </div>
            ) : role === "TECHSTATION" ? (
              <>
                <div className="stats"><div><small>Properties</small><strong>{properties.length}</strong></div><div><small>Paid listings awaiting approval</small><strong>1</strong></div><div><small>Notifications</small><strong>3</strong></div></div>
                <div className="listing-panel"><h2>{view === "Property approvals" ? "Property approval queue" : "TECHSTATION overview"}</h2><div className="approval-row"><div><b>Sample Family Apartment</b><p>Fee verified: $5 · Assets linked · Location captured</p></div><div className="approval-actions"><button className="primary" onClick={() => setListingMessage("Listing approved and published.")}>Approve</button><button className="reject-button" onClick={() => setListingMessage("Listing rejected. Owner notified.")}>Reject</button></div></div>{listingMessage && <div className="listing-status">{listingMessage}</div>}</div>
              </>
            ) : (
              <div className="stats"><div><small>Properties</small><strong>{properties.length}</strong></div><div><small>Saved</small><strong>2</strong></div><div><small>Notifications</small><strong>3</strong></div></div>
            )}
          </section>
        </section>
      )}
    </main>
  );
}
