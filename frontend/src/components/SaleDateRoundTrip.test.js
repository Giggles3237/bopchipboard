import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import EditSaleForm from './EditSaleForm';
import AddNewSale from './AddNewSale';
import { saleInDateRange } from '../utils/saleDate';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn() }));
jest.mock('./ScheduleButton', () => () => null);
jest.mock('react-datepicker', () => props => <input id={props.id} aria-label={props.name}
  value={props.selected && !Number.isNaN(props.selected.getTime())
    ? [props.selected.getFullYear(), String(props.selected.getMonth()+1).padStart(2,'0'), String(props.selected.getDate()).padStart(2,'0')].join('-') : ''}
  onChange={event => {
    const [year, month, day] = event.target.value.split('-').map(Number);
    props.onChange(event.target.value ? new Date(year, month-1, day) : null);
  }} />);
const auth = { token:'synthetic', user:{ name:'Test Advisor', role:'Salesperson', email:'test@example.com' } };
const sale = { id:1, clientName:'Synthetic Buyer', stockNumber:'TEST1', year:2026,
  make:'BMW', model:'X3', color:'Blue', advisor:'Test Advisor', delivered:false,
  deliveryDate:'2026-12-31T00:00:00.000Z', type:'New BMW' };
beforeEach(() => {
  axios.get.mockResolvedValue({ data: [{ id:1, name:'Test Advisor', role:'Salesperson' }] });
  axios.post.mockResolvedValue({ status:201, data:{} });
  jest.spyOn(window, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

test('edit opens and saves the exact existing month-end date', async () => {
  const submit = jest.fn().mockResolvedValue({});
  render(<AuthContext.Provider value={{auth}}><EditSaleForm sale={sale} onSubmit={submit} onCancel={jest.fn()}/></AuthContext.Provider>);
  await waitFor(() => expect(axios.get).toHaveBeenCalled());
  expect(screen.getByLabelText('Delivery Date:')).toHaveValue('2026-12-31');
  fireEvent.click(screen.getByRole('button', { name:'Save Changes' }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith(expect.objectContaining({deliveryDate:'2026-12-31'})));
});

test('add sale posts December 31, and the returned API date is in December', async () => {
  render(<MemoryRouter><AuthContext.Provider value={{auth}}><AddNewSale/></AuthContext.Provider></MemoryRouter>);
  await waitFor(() => expect(axios.get).toHaveBeenCalled());
  for (const [label, value] of [['Client Name:', 'Synthetic Buyer'], ['Stock Number:', 'TEST1'],
    ['Make:', 'BMW'], ['Model:', 'X3'], ['Color:', 'Blue'], ['Type:', 'New BMW'],
    ['Delivery Date:', '2026-12-31']]) {
      fireEvent.change(screen.getByLabelText(label), {target:{value}});
  }
  fireEvent.click(screen.getByRole('button', {name:'Save Changes'}));
  await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));
  const submitted = axios.post.mock.calls[0][1];
  expect(submitted.deliveryDate).toBe('2026-12-31');
  const returned = submitted.deliveryDate + 'T23:59:59.000Z';
  expect(saleInDateRange(returned, new Date(2026,11,1), new Date(2026,11,31))).toBe(true);
  expect(saleInDateRange(returned, new Date(2027,0,1), new Date(2027,0,31))).toBe(false);
});
