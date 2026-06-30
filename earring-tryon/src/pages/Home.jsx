import React, { useState, useRef } from "react";
import { Camera, Sparkles, ShieldCheck, ShoppingBag, ArrowRight, X } from "lucide-react";

const FEATURED_EARRINGS = [
  {
    id: "earring-jhumka-2",
    name: "Classic Jhumka 2.0",
    price: "Rs. 4,500",
    image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80",
    alt: "Classic Jhumka 2.0 earrings",
  },
  {
    id: "earring-diamond-studs",
    name: "Royal Diamond Studs",
    price: "Rs. 12,000",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
    alt: "Royal Diamond Stud earrings",
  },
  {
    id: "earring-minimal-hoops",
    name: "Modern Minimalist Hoops",
    price: "Rs. 2,800",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
    alt: "Modern Minimalist Hoop earrings",
  },
];

const VALUE_PROPOSITIONS = [
  { id: "val-ai-fit", icon: Sparkles, title: "99% Accurate AI Fit", description: "Our precise real-time face-tracking engine maps earrings flawlessly onto your lobes." },
  { id: "val-craftsmanship", icon: ShieldCheck, title: "Premium Craftsmanship", description: "Locally inspired, ethically sourced, and entirely hypoallergenic high-grade metals." },
  { id: "val-delivery", icon: ShoppingBag, title: "Seamless Delivery", description: "Insured, tracked, and securely packaged shipping directly to your doorstep across Nepal." },
];

const Home = () => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Starts the hardware camera stream
  const startCamera = async (productId = null) => {
    setActiveProduct(productId ? FEATURED_EARRINGS.find(p => p.id === productId) : null);
    setIsCameraActive(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing the camera: ", err);
      alert("Could not access camera. Please grant camera permissions and ensure you are on a secure (HTTPS/localhost) connection.");
      setIsCameraActive(false);
    }
  };

  // Stops the hardware camera stream safely
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
    setActiveProduct(null);
  };

  return (
    <div className="landing-page-wrapper">
      
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-badge">Next-Gen Luxury Retail</span>
          <h1>Nepal's First <br /><span className="text-gradient">AI-Powered Earring Boutique</span></h1>
          <p className="hero-lead">
            Discover exquisite local craftsmanship blended seamlessly with tomorrow's technology. 
            Experience high-fidelity, real-time AI try-ons right from your device.
          </p>
          
          <div className="hero-cta-group">
            <button type="button" className="btn-primary" onClick={() => startCamera()}>
              <Camera size={20} className="btn-icon" />
              <span>Try With Live Camera</span>
            </button>
            <a href="#collection" className="btn-secondary">
              <span>Browse Collection</span>
              <ArrowRight size={16} className="btn-icon" />
            </a>
          </div>
        </div>
        <div className="hero-visual-element" />
      </section>

      {/* 2. VALUE PROPOSITION */}
      <section className="features-section">
        <div className="section-header">
          <h2>Why Choose Us</h2>
          <div className="title-underline" />
        </div>
        <div className="features-grid">
          {VALUE_PROPOSITIONS.map(({ id, icon: Icon, title, description }) => (
            <article key={id} className="feature-card">
              <div className="feature-icon-wrapper"><Icon size={24} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS PREVIEW */}
      <section id="collection" className="collection-section">
        <div className="section-header">
          <h2>Trending Masterpieces</h2>
          <p className="section-subtitle">Experience them virtually before adding to your collection.</p>
        </div>

        <div className="products-grid">
          {FEATURED_EARRINGS.map((item) => (
            <article key={item.id} className="product-card">
              <div className="product-image-container">
                <img src={item.image} alt={item.alt} loading="lazy" className="product-img" />
                <button type="button" className="product-tryon-btn" onClick={() => startCamera(item.id)}>
                  <Camera size={16} /> <span>Try On</span>
                </button>
              </div>
              <div className="product-details">
                <h3 className="product-title">{item.name}</h3>
                <span className="price">{item.price}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. LIVE CAMERA OVERLAY MODAL */}
      {isCameraActive && (
        <div className="camera-modal-overlay">
          <div className="camera-modal-container">
            <button type="button" className="camera-close-btn" onClick={stopCamera}>
              <X size={24} />
            </button>
            
            <div className="video-viewport">
              //<video ref={videoRef} autoPlay playsInline muted className="live-video-feed" />
              <video
  ref={videoRef}
  autoPlay
  playsInline
  muted
  style={{
    width: "100%",
    height: "500px",
    backgroundColor: "red"
  }}
/>
              {/* Virtual Mirror UI elements */}
              <div className="camera-ui-overlay">
                <div className="tracking-guide-box" />
                {activeProduct && (
                  <div className="selected-tryon-pill">
                    <p>Trying on: <strong>{activeProduct.name}</strong></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Home;