import React from 'react';

import { useNavigate } from 'react-router-dom';
import backIcon from './images/chevron-left-solid.svg';

const Info = () => {
  const navigate = useNavigate();

  return (
    <main className="infoPage">
      <header className="infoHeader">
        <button
          type="button"
          className="infoBackButton"
          onClick={() => navigate(-1)}
        >
          <img alt="back" src={backIcon} />
          <span>Back to categories</span>
        </button>
      </header>

      <section className="infoCard" aria-labelledby="infoTitle">
        <p className="infoEyebrow">About MediChecker</p>
        <h1 id="infoTitle">Drug label updates, made easier to explore.</h1>
        <p className="infoDescription">
          Thanks for visiting MediChecker. I hope it helps you make sense of
          recent FDA label records. Questions, feedback, or ideas are always
          welcome.
        </p>

        <div className="infoContact">
          <h2>Get in touch</h2>
          <p>Choose the channel that works best for you.</p>
          <nav className="infoLinks" aria-label="Contact links">
            <a href="https://github.com/SergSkol" target="_blank" rel="noopener noreferrer">
              <span>
                <strong>GitHub</strong>
                <small>Projects and updates</small>
              </span>
              <span className="infoLinkArrow" aria-hidden="true">↗</span>
            </a>
            <a href="https://www.linkedin.com/in/sergskol/" target="_blank" rel="noopener noreferrer">
              <span>
                <strong>LinkedIn</strong>
                <small>Connect professionally</small>
              </span>
              <span className="infoLinkArrow" aria-hidden="true">↗</span>
            </a>
            <a href="mailto:sps676@gmail.com">
              <span>
                <strong>Email</strong>
                <small>Questions and feedback</small>
              </span>
              <span className="infoLinkArrow" aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </section>
    </main>
  );
};

export default Info;
