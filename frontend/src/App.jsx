import { useEffect, useState } from 'react';
import { getHealth } from './api/client.js';
import ChatWidget from './components/ChatWidget.jsx';
import ContactForm from './components/ContactForm.jsx';
import FaqSection from './components/FaqSection.jsx';
import Features from './components/Features.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import Navbar from './components/Navbar.jsx';
import Pricing from './components/Pricing.jsx';

export default function App() {
  const [dbConnected, setDbConnected] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Pro');

  useEffect(() => {
    let mounted = true;
    async function check() {
      const health = await getHealth();
      if (mounted) {
        setDbConnected(health.database === 'connected');
      }
    }
    check();
    const timer = setInterval(check, 20000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  function handleOpenChat(prompt = '') {
    setIsChatOpen(true);
    if (prompt) {
      setQueuedPrompt(prompt);
    }
  }

  function handleSelectPlan(planName) {
    setSelectedPlan(planName);
    const contactEl = document.getElementById('aloqa');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="page-shell">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      <Navbar dbConnected={dbConnected} onOpenChat={handleOpenChat} />

      <main>
        <Hero onOpenChat={handleOpenChat} />
        <Features />
        <Pricing onSelectPlan={handleSelectPlan} onAskOk={handleOpenChat} />
        <FaqSection onAskOk={handleOpenChat} />
        <ContactForm selectedPlan={selectedPlan} />
      </main>

      <Footer />

      <ChatWidget
        isOpen={isChatOpen}
        onToggle={setIsChatOpen}
        queuedPrompt={queuedPrompt}
        onPromptConsumed={() => setQueuedPrompt('')}
        dbConnected={dbConnected}
      />
    </div>
  );
}
