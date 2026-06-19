import api from './api';

const unwrap = (request) => request.then((response) => response.data.data);

export const customerApi = {
  dashboard: () => unwrap(api.get('/customer/dashboard')),
  profile: () => unwrap(api.get('/customer/profile')),
  updateProfile: (payload) => unwrap(api.put('/customer/profile', payload)),
  uploadAvatar: (image) => unwrap(api.post('/customer/profile/avatar', { image })),

  addresses: () => unwrap(api.get('/customer/addresses')),
  createAddress: (payload) => unwrap(api.post('/customer/addresses', payload)),
  updateAddress: (id, payload) => unwrap(api.put(`/customer/addresses/${id}`, payload)),
  deleteAddress: (id) => unwrap(api.delete(`/customer/addresses/${id}`)),
  setDefaultAddress: (id) => unwrap(api.put(`/customer/addresses/${id}/default`)),

  measurements: () => unwrap(api.get('/customer/measurements')),
  createMeasurement: (payload) => unwrap(api.post('/customer/measurements', payload)),
  updateMeasurement: (id, payload) => unwrap(api.put(`/customer/measurements/${id}`, payload)),
  deleteMeasurement: (id) => unwrap(api.delete(`/customer/measurements/${id}`)),

  tailors: () => unwrap(api.get('/customer/tailors')),
  orders: (params) => unwrap(api.get('/customer/orders', { params })),
  order: (id) => unwrap(api.get(`/customer/orders/${id}`)),
  createOrder: (payload) => unwrap(api.post('/customer/orders', payload)),
};
