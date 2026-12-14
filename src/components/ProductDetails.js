import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getLabelMedia, getProductRecord } from './Data';
import backIcon from './images/chevron-left-solid.svg';

const safeMarkupElements = new Set([
  'a', 'b', 'blockquote', 'br', 'caption', 'col', 'colgroup', 'dd', 'div', 'dl', 'dt',
  'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'li', 'ol', 'p', 'pre',
  'section', 'small', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'tfoot',
  'th', 'thead', 'tr', 'u', 'ul',
]);
const blockedMarkupElements = new Set(['embed', 'iframe', 'object', 'script', 'style']);
const voidMarkupElements = new Set(['br', 'col', 'hr']);

const humanizeFieldName = (name) => name
  .replace(/_/g, ' ')
  .replace(/\b\w/g, (character) => character.toUpperCase());

const flattenRecord = (record, parentLabel = '') => Object.entries(record)
  .reduce((fields, [name, value]) => {
    const label = parentLabel
      ? `${parentLabel} / ${humanizeFieldName(name)}`
      : humanizeFieldName(name);

    if (value === null || typeof value === 'undefined' || value === '') return fields;

    if (Array.isArray(value)) {
      const entries = value
        .filter((entry) => entry !== null && typeof entry !== 'undefined')
        .map((entry) => (typeof entry === 'object' ? JSON.stringify(entry) : String(entry)));
      if (entries.length > 0) fields.push({ label, value: entries.join('\n') });
    } else if (typeof value === 'object') {
      fields.push(...flattenRecord(value, label));
    } else {
      fields.push({ label, value: String(value) });
    }

    return fields;
  }, []);

const toDisplayText = (value) => (
  Array.isArray(value) ? value.filter((item) => typeof item === 'string').join(' ') : ''
);

const renderSafeMarkupNode = (node, key, mediaById, setId) => {
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1) return null;

  const tagName = node.tagName.toLowerCase();
  if (blockedMarkupElements.has(tagName)) return null;

  const children = Array.from(node.childNodes)
    .map((child, index) => renderSafeMarkupNode(
      child,
      `${key}-${index}`,
      mediaById,
      setId,
    ));
  if (tagName === 'rendermultimedia') {
    const media = mediaById[node.getAttribute('referencedobject')];
    if (!media) {
      if (!setId) return null;
      return (
        <a
          key={key}
          className="labelMediaLink"
          href={`https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(setId)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View official label image
        </a>
      );
    }
    return (
      <img
        key={key}
        className="labelMedia"
        src={media.src}
        alt={media.alt}
        loading="lazy"
      />
    );
  }
  if (!safeMarkupElements.has(tagName)) return children;

  const props = { key };
  if (tagName === 'td' || tagName === 'th') {
    ['colspan', 'rowspan'].forEach((attribute) => {
      const value = node.getAttribute(attribute);
      if (value && /^\d+$/.test(value)) {
        props[attribute === 'colspan' ? 'colSpan' : 'rowSpan'] = Number(value);
      }
    });
  }

  if (voidMarkupElements.has(tagName)) return React.createElement(tagName, props);
  return React.createElement(tagName, props, children);
};

const renderSafeMarkup = (markup, mediaById, setId) => {
  const parsedMarkup = new DOMParser().parseFromString(markup, 'text/html');
  return Array.from(parsedMarkup.body.childNodes)
    .map((node, index) => renderSafeMarkupNode(
      node,
      `markup-${index}`,
      mediaById,
      setId,
    ));
};

const hasMarkup = (value) => /<\/?[a-z][^>]*>/i.test(value);

const ProductDetails = () => {
  const { name: categoryName, id: labelId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const cachedRecord = useSelector((state) => {
    const details = state.details[categoryName] || [];
    const detail = details.find((entry) => entry.id === labelId);
    return detail ? detail.record : null;
  });
  const stateRecord = location.state && location.state.record;
  const [fetchedRecord, setFetchedRecord] = useState({ id: '', record: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [requestKey, setRequestKey] = useState(0);
  const [mediaById, setMediaById] = useState({});
  const record = stateRecord
    || cachedRecord
    || (fetchedRecord.id === labelId ? fetchedRecord.record : null);

  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (stateRecord || cachedRecord) return undefined;

    let active = true;
    setLoading(true);
    setError('');
    getProductRecord(labelId)
      .then((result) => {
        if (!active) return;
        if (result) {
          setFetchedRecord({ id: labelId, record: result });
        } else {
          setError('This FDA label record could not be found.');
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError('Could not load this FDA label record. Please try again.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [cachedRecord, labelId, requestKey, stateRecord]);

  useEffect(() => {
    const setId = record && record.set_id;
    if (!setId) return undefined;

    let active = true;
    getLabelMedia(setId)
      .then((media) => {
        if (active) setMediaById(media);
      })
      .catch(() => {
        if (active) setMediaById({});
      });

    return () => {
      active = false;
    };
  }, [record]);

  const openFda = (record && record.openfda) || {};
  const productName = (record && toDisplayText(record.spl_product_data_elements))
    || toDisplayText(openFda.brand_name)
    || toDisplayText(openFda.generic_name)
    || 'FDA label record';
  const fields = record ? flattenRecord(record) : [];
  const setId = record && record.set_id;

  return (
    <main className="detailsPage productDetailsPage">
      <header className="detailsHeader">
        <button
          type="button"
          className="detailsBackBtn"
          onClick={() => navigate(
            `/details/${encodeURIComponent(categoryName)}`,
            {
              state: {
                catalogScrollY: location.state && location.state.catalogScrollY,
              },
            },
          )}
        >
          <img alt="" src={backIcon} />
          <span>{`Back to ${categoryName}`}</span>
        </button>
      </header>

      <section className="detailsContent productDetailsContent">
        <p className="sectionEyebrow">Complete FDA label</p>
        <h1 className="productDetailsTitle">{productName}</h1>
        <p className="productDetailsIntro">
          All fields available in this FDA label record are shown below.
        </p>

        {loading && <p className="statusMessage" role="status">Loading full label...</p>}
        {error && (
          <p className="statusMessage statusError" role="alert">
            {error}
            {' '}
            <button type="button" onClick={() => setRequestKey(requestKey + 1)}>Retry</button>
          </p>
        )}
        {record && fields.length > 0 && (
          <dl className="productFieldList">
            {fields.map((field) => (
              <div
                className={`productField${hasMarkup(field.value) ? ' productFieldMarkup' : ''}`}
                key={field.label}
              >
                <dt>{field.label}</dt>
                <dd className={hasMarkup(field.value) ? 'labelMarkup' : ''}>
                  {hasMarkup(field.value)
                    ? renderSafeMarkup(field.value, mediaById, setId)
                    : field.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </main>
  );
};

export default ProductDetails;
