import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getCategories } from './Data';
import Header from './Header';
import Categories from './Categories';

const Home = () => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.categories) || [];
  const [searchCategory, applySearchCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (categories.length > 0) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError('');
    dispatch(getCategories())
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
  }, [categories.length, dispatch, requestKey]);

  const foundCategories = categories.filter(
    (category) => category.name.toLowerCase().includes(searchCategory.toLowerCase()),
  );

  const handleSearch = (e) => {
    e.preventDefault();
    applySearchCategory(e.target.value);
  };

  return (
    <main className="homePage">
      <Header />
      <div className="homeContent">
        <div className="categoryToolbar">
          <div className="categoryToolbarCopy">
            <p className="sectionEyebrow">Explore the data</p>
            <h2>Browse by route</h2>
            <p>Find label records by how a medicine is administered.</p>
          </div>
          <label className="searchField" htmlFor="routeSearch">
            <span className="searchIcon" aria-hidden="true" />
            <input
              id="routeSearch"
              type="search"
              value={searchCategory}
              onChange={handleSearch}
              placeholder="Search routes"
              aria-label="Search routes"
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
        {!loading && !error && categories.length === 0 && (
          <p className="statusMessage">No FDA label records found.</p>
        )}
        {!loading && !error && (
          <Categories categories={searchCategory ? foundCategories : categories} />
        )}
      </div>
    </main>
  );
};

export default Home;
