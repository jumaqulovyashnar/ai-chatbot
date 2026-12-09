export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="brand">
          <span className="brand-badge">OK</span>
          <span>OK Studio</span>
        </div>
        <div>React • Node.js • PostgreSQL • Chatbot Agent: OK</div>
        <div>© {new Date().getFullYear()} OK Studio. Barcha huquqlar himoyalangan.</div>
      </div>
    </footer>
  );
}
