import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { AuthContext } from './contexts/AuthContext';
import { apiService } from './services/apiService';

jest.mock('axios', () => ({ get: jest.fn(), put: jest.fn(), post: jest.fn(), delete: jest.fn(), create: jest.fn(() => ({ interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } } })) }));
jest.mock('./services/apiService', () => ({ apiService:{ fetchWithCache:jest.fn(), clearCache:jest.fn() } }));
jest.mock('./components/PrivateRoute', () => ({ children }) => children);
jest.mock('./components/Navbar', () => () => null);
jest.mock('./components/ViewToggleBar', () => () => null);
jest.mock('./components/ChipTable', () => ({sales}) => <div>{sales.map(s=><span key={s.id}>{s.stockNumber}</span>)}</div>);
jest.mock('./components/DateRangePicker', () => ({onDateChange}) => <button onClick={()=>onDateChange(new Date(2027,0,1),new Date(2027,0,31))}>Next month</button>);
const auth={token:'synthetic',user:{name:'Test Advisor',role:'Manager'}};
const december={id:1,stockNumber:'DECEMBER31',deliveryDate:'2026-12-31T23:59:59.000Z',advisor:'Test Advisor'};
const january={id:2,stockNumber:'JANUARY1',deliveryDate:'2027-01-01T00:00:00.000Z',advisor:'Test Advisor'};
beforeEach(()=>{
 jest.useFakeTimers();
 jest.setSystemTime(new Date(2026,11,31,12));
 apiService.fetchWithCache.mockResolvedValue([december,january]);
 window.history.pushState({},'', '/');
});
afterEach(()=>{jest.useRealTimers();jest.clearAllMocks();});

test('Chipboard month filter, search and post-save refresh retain the final day', async()=>{
 render(<AuthContext.Provider value={{auth}}><App/></AuthContext.Provider>);
 expect(await screen.findByText('DECEMBER31')).toBeInTheDocument();
 expect(screen.queryByText('JANUARY1')).toBeNull();
 fireEvent.change(screen.getByPlaceholderText('Search sales...'),{target:{value:'DECEMBER31'}});
 jest.advanceTimersByTime(350);
 await waitFor(()=>expect(screen.getByText('DECEMBER31')).toBeInTheDocument());
 fireEvent.change(screen.getByPlaceholderText('Search sales...'),{target:{value:''}});
 jest.advanceTimersByTime(350);
 window.dispatchEvent(new CustomEvent('salesUpdated'));
 await waitFor(()=>expect(apiService.clearCache).toHaveBeenCalled());
 expect(screen.getByText('DECEMBER31')).toBeInTheDocument();
 fireEvent.click(screen.getByText('Next month'));
 expect(await screen.findByText('JANUARY1')).toBeInTheDocument();
 await waitFor(()=>expect(screen.queryByText('DECEMBER31')).toBeNull());
});
