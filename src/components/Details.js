import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getDetails } from './Data';
import DetailsList from './DetailsList';
import backIcon from './images/chevron-left-solid.svg';
import box from './images/box.svg';

const Details = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { name: routeName } = useParams();
  const dispatch = useDispatch();
  const categoryName = (location.state && location.state.name) || routeName;
  const categoryImage = (location.state && location.state.image) || box;

  const details = useSelector((state) => state.details[categoryName]) || [];
  const [searchDetails, applySearchDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (details.length > 0) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError('');
    dispatch(getDetails(categoryName))
      .then(() => {
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError('Could not load FDA label records. Please try again.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [categoryName, details.length, dispatch, requestKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let scrollY = location.state && location.state.catalogScrollY;
    if (typeof scrollY !== 'number') {
      const savedScrollY = window.sessionStorage.getItem(`labelCatalogScroll:${categoryName}`);
      scrollY = savedScrollY === null ? null : Number(savedScrollY);
    }
    if (typeof scrollY !== 'number' || !Number.isFinite(scrollY) || details.length === 0) {
      return undefined;
    }

    const restoreScroll = () => window.scrollTo(0, scrollY);
    let frame = null;
    if (typeof window.requestAnimationFrame === 'function') {
      frame = window.requestAnimationFrame(restoreScroll);
    } else {
      restoreScroll();
    }

    return () => {
      if (frame !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [categoryName, details.length, location.key, location.state]);

  const foundDetails = details.filter(
    (detail) => detail.name.toLowerCase().includes(searchDetails.toLowerCase()),
  );

  const handleSearch = (e) => {
    applySearchDetails(e.target.value);
  };

  return (
    <main className="detailsPage">
      <header className="detailsHeader">
        <button
          type="button"
          className="detailsBackBtn"
          onClick={() => navigate('/')}
        >
          <img alt="back" src={backIcon} />
          <span>Back to all routes</span>
        </button>
      </header>

      <div className="detailsTotalContainer">
        <span className="detailsCategoryIcon">
          <img alt="" src={categoryImage} />
        </span>
        <div className="detailsCategoryCopy">
          <p className="sectionEyebrow">Route details</p>
          <h1>{categoryName}</h1>
          <p>{`${details.length.toLocaleString()} label records loaded - maximum 1,000`}</p>
        </div>
      </div>

      <section className="detailsContent">
        <div className="detailsToolbar">
          <div>
            <p className="sectionEyebrow">Label catalog</p>
            <h2>Record breakdown</h2>
          </div>
          <label className="searchField" htmlFor="labelSearch">
            <span className="searchIcon" aria-hidden="true" />
            <input
              id="labelSearch"
              type="search"
              value={searchDetails}
              onChange={handleSearch}
              placeholder="Search labels"
              aria-label="Search labels"
            />
          </label>
        </div>

        {loading && <p className="statusMessage" role="status">Loading FDA label records...</p>}
        {error && (
          <p className="statusMessage statusError" role="alert">
            {error}
            {' '}
            <button type="button" onClick={() => setRequestKey(requestKey + 1)}>Retry</button>
          </p>
        )}
        {!loading && !error && details.length === 0 && (
          <p className="statusMessage">No FDA label records found.</p>
        )}
        {!loading && !error && details.length > 0 && foundDetails.length === 0 && (
          <p className="statusMessage">No records match that search.</p>
        )}
        {!loading && !error && foundDetails.length > 0 && (
          <DetailsList
            categoryName={categoryName}
            details={searchDetails ? foundDetails : details}
          />
        )}
      </section>
    </main>
  );
};

export default Details;
