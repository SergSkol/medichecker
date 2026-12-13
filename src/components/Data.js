import axios from 'axios';
import { getCategoriesAction } from '../redux/categories/categories';
import { getDetailsAction } from '../redux/details/details';
import box from './images/box.svg';
import cat1 from './images/cat1.svg';
import cat2 from './images/cat2.svg';
import cat3 from './images/cat3.svg';
import cat4 from './images/cat4.svg';
import cat5 from './images/cat5.svg';
import cat6 from './images/cat6.svg';
import cat7 from './images/cat7.svg';
import cat8 from './images/cat8.svg';
import cat9 from './images/cat9.svg';
import cat10 from './images/cat10.svg';
import cat11 from './images/cat11.svg';
import cat12 from './images/cat12.svg';
import intraArticular from './images/route-intra-articular.svg';
import intraBursal from './images/route-intrabursal.svg';
import intraCardiac from './images/route-intracardiac.svg';
import intraDermal from './images/route-intradermal.svg';
import intraLesional from './images/route-intralesional.svg';
import rectal from './images/route-rectal.svg';
import softTissue from './images/route-soft-tissue.svg';
import transdermal from './images/route-transdermal.svg';

const API_URL = 'https://api.fda.gov/drug/label.json';
const COUNT_FIELD = 'openfda.route.exact';

const standardCategories = [
  {
    name: 'ORAL',
    image: cat1,
  },
  {
    name: 'TOPICAL',
    image: cat2,
  },
  {
    name: 'INTRAVENOUS',
    image: cat3,
  },
  {
    name: 'INTRAMUSCULAR',
    image: cat4,
  },
  {
    name: 'OPHTHALMIC',
    image: cat5,
  },
  {
    name: 'DENTAL',
    image: cat6,
  },
  {
    name: 'RESPIRATORY (INHALATION)',
    image: cat7,
  },
  {
    name: 'SUBLINGUAL',
    image: cat8,
  },
  {
    name: 'SUBCUTANEOUS',
    image: cat9,
  },
  {
    name: 'NASAL',
    image: cat10,
  },
  {
    name: 'EPIDURAL',
    image: cat11,
  },
  {
    name: 'AURICULAR (OTIC)',
    image: cat12,
  },
  {
    name: 'INTRA-ARTICULAR',
    image: intraArticular,
  },
  {
    name: 'INTRABURSAL',
    image: intraBursal,
  },
  {
    name: 'INTRACARDIAC',
    image: intraCardiac,
  },
  {
    name: 'INTRADERMAL',
    image: intraDermal,
  },
  {
    name: 'INTRALESIONAL',
    image: intraLesional,
  },
  {
    name: 'RECTAL',
    image: rectal,
  },
  {
    name: 'SOFT TISSUE',
    image: softTissue,
  },
  {
    name: 'TRANSDERMAL',
    image: transdermal,
  },
];

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}${month}${day}`;
};

const getDateRange = () => {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 7);
  return `effective_time:[${formatDate(from)} TO ${formatDate(to)}]`;
};

const getResults = async (url) => {
  try {
    const response = await axios.get(url);
    if (!Array.isArray(response.data.results)) {
      throw new Error('The FDA API returned an invalid response.');
    }
    return response.data.results;
  } catch (error) {
    const isNotFound = error.response
      && error.response.status === 404
      && error.response.data
      && error.response.data.error
      && error.response.data.error.code === 'NOT_FOUND';
    if (isNotFound) return [];
    throw error;
  }
};

const toDisplayText = (value) => {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === 'string').join(' ');
  }
  return typeof value === 'string' ? value : '';
};

const getCategories = () => async (dispatch) => {
  const url = new URL(API_URL);
  url.searchParams.set('count', COUNT_FIELD);
  url.searchParams.set('search', getDateRange());

  const results = await getResults(url.toString());
  const categories = results.map((item, index) => {
    const category = standardCategories.find((entry) => entry.name === item.term);
    return {
      id: index + 1,
      name: item.term,
      image: category ? category.image : box,
      count: item.count,
    };
  });
  dispatch(getCategoriesAction(categories));
};

const getDetails = (category) => async (dispatch) => {
  const url = new URL(API_URL);
  url.searchParams.set(
    'search',
    `${getDateRange()} AND openfda.route.exact:"${category}"`,
  );
  url.searchParams.set('limit', '1000');

  const results = await getResults(url.toString());
  const details = results.map((item, index) => ({
    id: item.set_id || `${category}-${index}`,
    name: toDisplayText(item.spl_product_data_elements),
    manufacturer: toDisplayText(item.manufacturer_name)
      || toDisplayText(item.openfda && item.openfda.manufacturer_name),
    AI: toDisplayText(item.active_ingredient),
    purpose: toDisplayText(item.purpose),
    indications: toDisplayText(item.indications_and_usage),
    record: item,
  }));
  dispatch(getDetailsAction(category, details));
};

const getProductRecord = async (setId) => {
  if (!/^[\da-f-]{36}$/i.test(setId)) return null;

  const url = new URL(API_URL);
  url.searchParams.set('search', `set_id:"${setId}"`);
  url.searchParams.set('limit', '1');
  const results = await getResults(url.toString());
  return results[0] || null;
};

const getLabelMedia = async (setId) => {
  if (!/^[\da-f-]{36}$/i.test(setId)) return {};

  const url = `https://dailymed.nlm.nih.gov/dailymed/services/v2/spls/${setId}.xml`;
  const response = await axios.get(url, { responseType: 'text' });
  if (typeof response.data !== 'string') return {};

  const parsedXml = new DOMParser().parseFromString(response.data, 'application/xml');
  if (parsedXml.querySelector('parsererror')) return {};

  const mediaById = {};
  Array.from(parsedXml.getElementsByTagName('observationMedia'))
    .forEach((media) => {
      const id = media.getAttribute('ID');
      const reference = Array.from(media.getElementsByTagName('reference'))
        .find((item) => item.getAttribute('value'));
      const text = media.getElementsByTagName('text')[0];
      const filename = reference && reference.getAttribute('value');

      if (id && filename) {
        mediaById[id] = {
          src: `https://dailymed.nlm.nih.gov/dailymed/image.cfm?setid=${encodeURIComponent(setId)}&name=${encodeURIComponent(filename)}`,
          alt: text ? text.textContent.trim() : '',
        };
      }
    });

  return mediaById;
};

export {
  getCategories,
  getDetails,
  getProductRecord,
  getLabelMedia,
};
