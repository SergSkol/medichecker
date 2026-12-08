import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import categoriesTotalImg from './images/box.svg';
import info from './images/info.svg';

const Header = () => {
  const getTotalCount = (categories) => categories.reduce((partSum, a) => partSum + a.count, 0);

  const categories = useSelector((state) => state.categories.categories) || [];

  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/info/');
  };

  return (
    <header className="homeHero">
      <div className="homeHeroInner">
        <div className="homeNavigation">
          <div className="homeBrand">
            <span className="homeBrandMark" aria-hidden="true">M</span>
            <span>MediChecker</span>
          </div>
          <button
            className="aboutButton"
            type="button"
            onClick={handleClick}
            aria-label="About MediChecker"
          >
            <span>About</span>
            <img src={info} alt="" />
          </button>
        </div>

        <div className="homeHeroContent">
          <div className="homeHeroCopy">
            <p className="homeEyebrow">
              <span className="homeStatusDot" />
              OpenFDA label monitor
            </p>
            <h1>Stay current on drug label updates.</h1>
            <p className="homeLead">
              Explore FDA label records effective in the past seven days,
              grouped by route.
            </p>
          </div>

          <div className="homeStatsCard">
            <span className="homeStatsIcon">
              <img src={categoriesTotalImg} alt="" />
            </span>
            <span className="homeStatsDetails">
              <span className="homeStatsLabel">Route matches</span>
              <strong>{getTotalCount(categories).toLocaleString()}</strong>
              <span className="homeStatsCaption">Across the last 7 days</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
