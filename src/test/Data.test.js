import axios from 'axios';
import { getCategories, getDetails, getProductRecord } from '../components/Data';
import box from '../components/images/box.svg';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe('FDA data requests', () => {
  const dispatch = jest.fn();

  beforeEach(() => {
    axios.get.mockReset();
    dispatch.mockReset();
  });

  it('limits category data to the last seven days', async () => {
    axios.get.mockResolvedValue({ data: { results: [] } });

    await getCategories()(dispatch);

    const requestUrl = new URL(axios.get.mock.calls[0][0]);
    const search = requestUrl.searchParams.get('search');
    const today = new Date();
    const from = new Date(today);
    from.setDate(from.getDate() - 7);
    const formatDate = (date) => (
      `${date.getFullYear()}${`${date.getMonth() + 1}`.padStart(2, '0')}${`${date.getDate()}`.padStart(2, '0')}`
    );

    expect(search).toBe(`effective_time:[${formatDate(from)} TO ${formatDate(today)}]`);
  });

  it('uses a dedicated icon for each route missing from the original mapping', async () => {
    const routeNames = [
      'INTRA-ARTICULAR',
      'INTRABURSAL',
      'INTRACARDIAC',
      'INTRADERMAL',
      'INTRALESIONAL',
      'RECTAL',
      'SOFT TISSUE',
      'TRANSDERMAL',
    ];
    axios.get.mockResolvedValue({
      data: {
        results: routeNames.map((term, index) => ({ term, count: index + 1 })),
      },
    });

    await getCategories()(dispatch);

    const { categories } = dispatch.mock.calls[0][0];
    const icons = categories.map((category) => category.image);
    expect(icons).not.toContain(box);
    expect(new Set(icons).size).toBe(routeNames.length);
  });

  it('normalizes missing label fields and dispatches details', async () => {
    const record = {
      set_id: 'label-id',
      spl_product_data_elements: ['Example medicine'],
      openfda: {
        manufacturer_name: ['Example Pharmaceuticals'],
      },
    };
    axios.get.mockResolvedValue({
      data: {
        results: [record],
      },
    });

    await getDetails('ORAL')(dispatch);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'capstone3/details/GET_DETAILS',
      category: 'ORAL',
      details: [{
        id: 'label-id',
        name: 'Example medicine',
        manufacturer: 'Example Pharmaceuticals',
        AI: '',
        purpose: '',
        indications: '',
        record,
      }],
    });
  });

  it('fetches a full label record by its set ID', async () => {
    const record = { set_id: '12345678-1234-1234-1234-123456789abc' };
    axios.get.mockResolvedValue({ data: { results: [record] } });

    await expect(getProductRecord(record.set_id)).resolves.toEqual(record);

    const requestUrl = new URL(axios.get.mock.calls[0][0]);
    expect(requestUrl.searchParams.get('search')).toBe(`set_id:"${record.set_id}"`);
    expect(requestUrl.searchParams.get('limit')).toBe('1');
  });

  it('propagates API errors so the page can display an error state', async () => {
    const error = new Error('Network unavailable');
    axios.get.mockRejectedValue(error);

    await expect(getCategories()(dispatch)).rejects.toBe(error);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
