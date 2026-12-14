import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const DetailsList = ({ categoryName, details }) => (
  <ul className="detailsList">
    {details.map((detail) => (
      <li key={detail.id}>
        <Link
          className="detailItem"
          to={`/details/${encodeURIComponent(categoryName)}/product/${encodeURIComponent(detail.id)}`}
          state={{
            record: detail.record,
            catalogScrollY: typeof window !== 'undefined' ? window.scrollY : 0,
          }}
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.sessionStorage.setItem(
                `labelCatalogScroll:${categoryName}`,
                String(window.scrollY),
              );
            }
          }}
        >
          <p className="detailItemInfo detailItemName">
            <span className="detailLabel">Product name</span>
            {detail.name}
          </p>
          <p className="detailItemInfo">
            <span className="detailLabel">Manufacturer Name</span>
            {detail.manufacturer || 'Not listed'}
          </p>
          <p className="detailItemInfo">
            <span className="detailLabel">Ingredients</span>
            {detail.AI}
          </p>
          <p className="detailItemInfo">
            <span className="detailLabel">Purpose</span>
            {detail.purpose}
          </p>
          <p className="detailItemInfo">
            <span className="detailLabel">Indications</span>
            {detail.indications}
          </p>
          <span className="detailCardAction">
            <span>View full label</span>
            <span aria-hidden="true">→</span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

DetailsList.propTypes = {
  categoryName: PropTypes.string.isRequired,
  details: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      name: PropTypes.string,
      manufacturer: PropTypes.string,
      AI: PropTypes.string,
      purpose: PropTypes.string,
      indications: PropTypes.string,
    }),
  ).isRequired,
};

export default DetailsList;
