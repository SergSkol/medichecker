import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import categoriesReducer from '../redux/categories/categories';
import detailsReducer from '../redux/details/details';
import Details from '../components/Details';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe('Details route', () => {
  beforeEach(() => {
    axios.get.mockReset();
    axios.get.mockResolvedValue({ data: { results: [] } });
    window.scrollTo = jest.fn();
  });

  it('loads a category when opened directly without navigation state', async () => {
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
            initialEntries={['/details/ORAL']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path="/" element={<p>All routes page</p>} />
              <Route path="/details/:name" element={<Details />} />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
    });

    expect(tree.toJSON()).toBeTruthy();
    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(new URL(axios.get.mock.calls[0][0]).searchParams.get('search')).toContain('ORAL');
    expect(tree.root.findAllByProps({ role: 'status' })).toHaveLength(0);

    act(() => {
      tree.root.findByProps({ className: 'detailsBackBtn' }).props.onClick();
    });

    expect(tree.root.findByType('p').children.join('')).toBe('All routes page');
  });
});
