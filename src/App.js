import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Details from './components/Details';
import ProductDetails from './components/ProductDetails';
import Info from './components/Info';

const App = () => (
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/details/:name/product/:id" element={<ProductDetails />} />
      <Route path="/details/:name" element={<Details />} />
      <Route path="/info/" element={<Info />} />
      <Route path="*" element={<p>Path is not resolved</p>} />
    </Routes>
  </BrowserRouter>
);

export default App;
