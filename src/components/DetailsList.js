import React from 'react';
import PropTypes from 'prop-types';

const DetailsList = ({ details }) => (
  <ul className="detailsList">
    {details.map((detail) => (
      <li className="detailItem" key={detail.id}>
        <p className="detailItemInfo detailItemName">
          <span className="detailLabel">Product name</span>
          {detail.name}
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
      </li>
    ))}
  </ul>
);

DetailsList.propTypes = {
  details: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      AI: PropTypes.string,
      purpose: PropTypes.string,
      indications: PropTypes.string,
    }),
  ).isRequired,
};

export default DetailsList;
