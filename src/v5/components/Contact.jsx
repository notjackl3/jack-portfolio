import React, { useState } from 'react';

// The paragraph and links on their own, so the letters tab can set them
// under its sentence without a second column wrapper.
export const ContactBody = ({ className = 'contact rise' }) => {
  const [discord, setDiscord] = useState('Discord');

  const copyDiscord = async () => {
    try {
      await navigator.clipboard?.writeText?.('notjackl3');
      setDiscord('copied notjackl3');
      setTimeout(() => setDiscord('Discord'), 1800);
    } catch {
      setDiscord('notjackl3');
    }
  };

  return (
    <section className={className}>
      <p style={{ marginTop: 14 }}>
        reach me at{' '}
        <a className="hl hl-mail" href="mailto:huuanducle@gmail.com" style={{ '--d': '250ms' }}>
          huuanducle@gmail.com
        </a>{' '}
        for work,{' '}
        <a className="hl hl-mail" href="mailto:jack.le@mail.utoronto.ca" style={{ '--d': '650ms' }}>
          jack.le@mail.utoronto.ca
        </a>{' '}
        for school, and{' '}
        <a className="hl hl-mail" href="mailto:jackl32482005@gmail.com" style={{ '--d': '1050ms' }}>
          jackl32482005@gmail.com
        </a>{' '}
        for anything else.
      </p>

      <div className="contact-links">
        <a className="link" href="https://github.com/notjackl3" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <span className="sep">·</span>
        <a className="link" href="https://www.linkedin.com/in/huu-an-duc-le/" target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <span className="sep">·</span>
        <a className="link" href="https://devpost.com/notjackl3" target="_blank" rel="noopener noreferrer">
          Devpost
        </a>
        <span className="sep">·</span>
        <a className="link" href="https://leetcode.com/u/notjackl3/" target="_blank" rel="noopener noreferrer">
          LeetCode
        </a>
        <span className="sep">·</span>
        <a className="link" href="https://instagram.com/notjackl3" target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        <span className="sep">·</span>
        <button type="button" className="link" onClick={copyDiscord}>
          {discord}
        </button>
      </div>
    </section>
  );
};

const Contact = () => (
  <div className="wrap">
    <ContactBody />
  </div>
);

export default Contact;
