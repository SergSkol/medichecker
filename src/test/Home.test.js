import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import categoriesReducer from '../redux/categories/categories';
import detailsReducer from '../redux/details/details';
import Home from '../components/Home';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe('Home data loading', () => {
  beforeEach(() => {
    axios.get.mockReset();
    axios.get.mockResolvedValue({
      data: {
        results: [{ term: 'ORAL', count: 3 }],
      },
    });
  });

  it('renders categories and clears the loading state after a successful request', async () => {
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
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path="/" element={<Home />} />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
    });

    expect(tree.root.findAllByProps({ role: 'status' })).toHaveLength(0);
    expect(JSON.stringify(tree.toJSON())).toContain('ORAL');
    expect(JSON.stringify(tree.toJSON())).toContain('3');
  });
});
