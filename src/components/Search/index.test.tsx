import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, fireEvent, cleanup } from '@testing-library/react';
import Search from './index';
import { Context } from '../../store/index';

const makeContext = (over: any = {}): any => ({
  searchText: '',
  setSearchText: jest.fn(),
  permissions: ['full'],
  ...over
});

const renderSearch = (over: any = {}) => {
  const ctx = makeContext(over);
  const utils = render(
    <Context.Provider value={ctx}>
      <Search />
    </Context.Provider>
  );
  return { ctx, ...utils };
};

const searchInput = () =>
  document.getElementById('search-input') as HTMLInputElement;

afterEach(cleanup);

describe('Search field contract', () => {
  it('renders the input with id, placeholder and module classes', () => {
    renderSearch();
    const input = searchInput();
    expect(input).toBeTruthy();
    expect(input.getAttribute('placeholder')).toBe('جستجو');
    expect(input.className).toContain('search-wrapper__input');

    const wrapper = document.querySelector('.search-wrapper') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.contains(input)).toBe(true);
    expect(input.className).not.toContain('is-invalid');
  });

  it('renders the trailing magnifier inside the bordered group', () => {
    renderSearch();
    const wrapper = document.querySelector('.search-wrapper') as HTMLElement;
    const icon = wrapper.querySelector('.search-wrapper__icon') as HTMLElement;
    expect(icon).toBeTruthy();
    expect(icon.querySelector('svg')).toBeTruthy();
    expect(icon.contains(searchInput())).toBe(false);
  });

  it('does not set an inline width on the input (CSS owns the width)', () => {
    renderSearch();
    expect(searchInput().style.width).toBe('');
  });

  it('binds the context value and forwards typing to setSearchText', () => {
    const { ctx } = renderSearch({ searchText: 'invoice' });
    const input = searchInput();
    expect(input.value).toBe('invoice');

    fireEvent.change(input, { target: { value: 'invoice2' } });
    expect(ctx.setSearchText).toHaveBeenCalledWith('invoice2');
  });

  it('is gated by the search permission', () => {
    renderSearch({ permissions: ['folder_children', 'archive_lists'] });
    expect(searchInput()).toBeNull();
    expect(document.querySelector('.search-wrapper')).toBeNull();
  });

  it('stays renderable when no permissions are resolved yet', () => {
    renderSearch({ permissions: [] });
    expect(searchInput()).toBeNull();
  });
});

describe('Search design tokens (static stylesheet contract)', () => {
  const scss = fs.readFileSync(path.join(__dirname, 'style.module.scss'), 'utf8');
  const desktop = scss.split('@media (max-width: 991.98px)')[0];
  const responsive = scss.split('@media (max-width: 991.98px)')[1];

  it('fixes the desktop field at 636x40 white with a #d9d9d9 border', () => {
    expect(desktop).toMatch(/width:\s*636px !important/);
    expect(desktop).toMatch(/height:\s*40px/);
    expect(desktop).toMatch(/background-color:\s*#fff/);
    expect(desktop).toMatch(/border:\s*1px solid #d9d9d9/);
    expect(desktop).toMatch(/border-radius:\s*4px/);
    expect(desktop).toMatch(/gap:\s*8px/);
  });

  it('renders the magnifier as a 24px #e1e1e1 glyph', () => {
    expect(desktop).toMatch(/&__icon\s*\{[^}]*width:\s*24px/);
    expect(desktop).toMatch(/&__icon\s*\{[^}]*height:\s*24px/);
    expect(desktop).toMatch(/&__icon\s*\{[^}]*color:\s*#e1e1e1 !important/);
  });

  it('keeps the borderless input with a 14px #e1e1e1 placeholder', () => {
    expect(desktop).toMatch(/&__input\s*\{[^}]*border:\s*none !important/);
    expect(desktop).toMatch(/&__input\s*\{[^}]*font-size:\s*14px/);
    expect(desktop).toMatch(/&::placeholder\s*\{[^}]*color:\s*#e1e1e1 !important/);
    expect(desktop).toMatch(/&::placeholder\s*\{[^}]*font-size:\s*14px/);
  });

  it('shares one 40px row with the header toolbar control', () => {
    // the field height matches the 40x40 filter button it sits next to
    expect(desktop).toMatch(/height:\s*40px/);
  });

  it('keeps the focus-within ring', () => {
    expect(desktop).toMatch(/&:focus-within\s*\{[^}]*box-shadow:/);
  });

  it('gives up the fixed width below the lg breakpoint', () => {
    expect(responsive).toMatch(/\.search-wrapper\s*\{[^}]*width:\s*auto !important/);
    expect(responsive).toMatch(/\.search-wrapper\s*\{[^}]*flex:\s*1 1 200px/);
    expect(responsive).toMatch(/\.search-wrapper\s*\{[^}]*min-width:\s*0/);
    expect(responsive).toMatch(/\.search-wrapper__input\s*\{[^}]*width:\s*auto !important/);
  });
});
