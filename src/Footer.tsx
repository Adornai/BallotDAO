import React from "react";

const Footer: React.FC = () => (
  <footer className="app-footer fade-in-glow delay-3">
    <hr style={{ border: "none", borderTop: "1px solid #374151", margin: "2rem 0" }} />
    <p>System Online | Celo Network © 2025</p>
    <p>Decentralized Autonomous Protocol</p>
    <p>© {new Date().getFullYear()} BallotDAO. All rights reserved.</p>
  </footer>
);

export default Footer;