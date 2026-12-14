import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import {
  Link, MemoryRouter, Route, Routes,
} from 'react-router-dom';
import axios from 'axios';
import categoriesReducer from '../redux/categories/categories';
import detailsReducer from '../redux/details/details';
import DetailsList from '../components/DetailsList';
import ProductDetails from '../components/ProductDetails';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe('Product details route', () => {
  const record = {
    set_id: '12345678-1234-1234-1234-123456789abc',
    spl_product_data_elements: ['Example medicine'],
    manufacturer_name: ['Example Pharmaceuticals'],
    clinical_studies_table: [
      '<table onclick="alert(1)"><caption>Study details</caption><colgroup><col width="30%"></colgroup><thead><tr><th>Phase</th></tr></thead><tbody><tr><td>Phase 3</td></tr></tbody></table><script>alert(1)</script>',
    ],
    openfda: {
      brand_name: ['Example Brand'],
      manufacturer_name: ['Example Pharmaceuticals'],
    },
  };

  beforeEach(() => {
    axios.get.mockReset();
    axios.get.mockResolvedValue({ data: { results: [record] } });
    window.scrollTo = jest.fn();
  });

  it('links product cards to their full record and passes the loaded data', () => {
    let tree;
    const detail = {
      id: record.set_id,
      name: 'Example medicine',
      manufacturer: 'Example Pharmaceuticals',
      AI: '',
      purpose: '',
      indications: '',
      record,
    };

    act(() => {
      tree = renderer.create(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <DetailsList categoryName="ORAL" details={[detail]} />
        </MemoryRouter>,
      );
    });

    const link = tree.root.findByType(Link);
    expect(link.props.to).toBe(`/details/ORAL/product/${record.set_id}`);
    expect(link.props.state.record).toBe(record);
    expect(link.props.state).toHaveProperty('catalogScrollY');
    expect(JSON.stringify(tree.toJSON())).toContain('Example Pharmaceuticals');
  });

  it('loads and displays all fields when opened directly', async () => {
    const store = configureStore({
      reducer: {
        categories: categoriesReducer,
        details: detailsReducer,
      },
    });
    let tree;

    await act(async () => {
      tree = renderer.create(
        <Provider store={store}>
          <MemoryRouter
            initialEntries={[`/details/ORAL/product/${record.set_id}`]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path="/details/:name/product/:id" element={<ProductDetails />} />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
    });

    const output = JSON.stringify(tree.toJSON());
    const requestUrl = new URL(axios.get.mock.calls[0][0]);
    expect(requestUrl.searchParams.get('search')).toBe(`set_id:"${record.set_id}"`);
    expect(output).toContain('Example medicine');
    expect(output).toContain('Manufacturer Name');
    expect(output).toContain('Example Pharmaceuticals');
    expect(output).toContain('Openfda / Brand Name');
    expect(output).toContain('Example Brand');
    expect(tree.root.findByType('table').props).not.toHaveProperty('onclick');
    expect(tree.root.findByType('td').children.join('')).toBe('Phase 3');
    expect(tree.root.findAllByType('script')).toHaveLength(0);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
