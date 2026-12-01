import { createContext, useContext, useMemo, useState } from 'react';
import { bookings as initialBookings, categories as initialCategories, courts as initialCourts, providers as initialProviders, users as initialUsers, venues as initialVenues } from '../data/mock';

const MockDataContext = createContext(null);

const copy = (value) => value.map((item) => ({ ...item, customer: item.customer ? { ...item.customer } : undefined }));

export function MockDataProvider({ children }) {
  const [venues, setVenues] = useState(() => copy(initialVenues));
  const [courts, setCourts] = useState(() => copy(initialCourts));
  const [bookings, setBookings] = useState(() => copy(initialBookings));
  const [providers, setProviders] = useState(() => copy(initialProviders));
  const [categories, setCategories] = useState(() => copy(initialCategories));
  const [users, setUsers] = useState(() => copy(initialUsers));

  const value = useMemo(() => ({
    venues, courts, bookings, providers, categories, users,
    createBooking: (data) => {
      const booking = { ...data, id: Date.now(), status: 'PENDING', reason: '', customer: data.customer || { name: 'Khách demo', email: 'customer@demo.local', phone: '0900 000 000' } };
      setBookings((items) => [booking, ...items]);
      return booking;
    },
    updateBooking: (id, changes) => setBookings((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item))),
    upsertVenue: (data) => setVenues((items) => data.id ? items.map((item) => item.id === data.id ? { ...item, ...data } : item) : [...items, { ...data, id: Date.now(), courts: 0 }]),
    removeVenue: (id) => setVenues((items) => items.filter((item) => item.id !== id)),
    upsertCourt: (data) => setCourts((items) => data.id ? items.map((item) => item.id === data.id ? { ...item, ...data } : item) : [...items, { ...data, id: Date.now(), active: true }]),
    removeCourt: (id) => setCourts((items) => items.filter((item) => item.id !== id)),
    upsertProvider: (data) => setProviders((items) => data.id ? items.map((item) => item.id === data.id ? { ...item, ...data } : item) : [...items, { ...data, id: Date.now() }]),
    removeProvider: (id) => setProviders((items) => items.filter((item) => item.id !== id)),
    upsertCategory: (data) => setCategories((items) => data.id ? items.map((item) => item.id === data.id ? { ...item, ...data } : item) : [...items, { ...data, id: Date.now() }]),
    removeCategory: (id) => setCategories((items) => items.filter((item) => item.id !== id)),
    updateUser: (data) => setUsers((items) => items.map((item) => item.id === data.id ? { ...item, ...data } : item)),
  }), [venues, courts, bookings, providers, categories, users]);

  return <MockDataContext.Provider value={value}>{children}</MockDataContext.Provider>;
}

export const useMockData = () => useContext(MockDataContext);
