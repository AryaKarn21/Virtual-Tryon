import React, { useState } from 'react';
import Home from "./pages/Home.jsx";
import VirtualTryOn from './components/VirtualTryOn';
import './App.css';

function App() {
  // state to track if the user clicked "Try With Camera"
  const [startTryOn, setStartTryOn] = useState(false);

  return (
    <div className="App">
      
      {/* Dynamic View: If startTryOn is true, show camera. Otherwise, show Landing Page */}
      {!startTryOn ? (
        <Home setStartTryOn={setStartTryOn} />
      ) : (
        <div className="studio-wrapper">
          {/* A sleek back bar so users can return to your beautiful landing page */}
          <header className="studio-header">
            <button className="btn-back" onClick={() => setStartTryOn(false)}>
              ← Back to Boutique
            </button>
            <div className="studio-title">AI Try-On Studio Live</div>
          </header>

          <main className="studio-container">
            <VirtualTryOn />
          </main>
        </div>
      )}

    </div>
  );
}

export default App;