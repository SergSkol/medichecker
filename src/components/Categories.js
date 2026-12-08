import React from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

const Categories = ({ categories }) => {
  const navigate = useNavigate();

  const handleClick = (e) => {
    navigate(`/details/${e.name}`, { state: e });
  };

  return (
    <section className="categoriesList">
      {categories.map((category) => (
        <button
          className="categoryItem"
          key={category.id}
          type="button"
          onClick={() => handleClick(category)}
        >
          <span className="categoryItemTop">
            <span className="categoryIcon">
              <img alt="" src={category.image} />
            </span>
            <span className="categoryArrow" aria-hidden="true">↗</span>
          </span>
          <h3 className="categoryName">{category.name}</h3>
          <span className="categoryCount">
            <strong>{category.count.toLocaleString()}</strong>
            <span>label records</span>
          </span>
        </button>
      ))}
    </section>
  );
};

Categories.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
    }),
  ).isRequired,
};

export default Categories;
