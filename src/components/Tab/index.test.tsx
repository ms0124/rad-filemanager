import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, fireEvent, cleanup } from '@testing-library/react';
import Tab from './index';
import { Context } from '../../store/index';
import { TabTypes } from '../../config/types';

// heavy tab panes / menus are not part of the header-alignment change; stub them
// so the suite exercises the real header (Tab + Search + CheckPermissions) only.
jest.mock('../FileTab/index', () => ({ __esModule: true, default: () => null }));
jest.mock('../ArchiveTab', () => ({ __esModule: true, default: () => null }));
jest.mock('../SearchTab', () => ({ __esModule: true, default: () => null }));
jest.mock('../upload', () => ({ __esModule: true, default: () => null }));
jest.mock('../StateColumnList/index', () => ({
  __esModule: true,
  default: () => null
}));
jest.mock('../BreadCrumb/', () => ({ __esModule: true, default: () => null }));
jest.mock('../sortingMenu/', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/Selected/index', () => ({
  __esModule: true,
  default: () => null
}));

const makeContext = (over: any = {}): any => ({
  config: { width: 1200, height: 800 },
  currentTab: TabTypes.FileList,
  setCurrentTab: jest.fn(),
  searchText: '',
  setSearchText: jest.fn(),
  dontShowArchive: false,
  permissions: ['full'],
  ...over
});

const renderTab = (over: any = {}) => {
  const ctx = makeContext(over);
  const utils = render(
    <Context.Provider value={ctx}>
      <Tab />
    </Context.Provider>
  );
  return { ctx, ...utils };
};

const filterButton = () =>
  document.querySelector('button[aria-label="فیلتر"]') as HTMLButtonElement;
const searchInput = () =>
  document.getElementById('search-input') as HTMLInputElement;

afterEach(cleanup);

describe('Tab header: search field and filter button share one toolbar row', () => {
  it('renders a native filter button inside the header toolbar', () => {
    renderTab();
    const filter = filterButton();
    expect(filter).toBeTruthy();
    expect(filter.tagName).toBe('BUTTON');
    expect(filter.getAttribute('type')).toBe('button');
    expect(filter.getAttribute('aria-label')).toBe('فیلتر');
  });

  it('puts the filter button and the search field in the same toolbar element', () => {
    renderTab();
    const filter = filterButton();
    const input = searchInput();
    expect(input).toBeTruthy();

    const toolbar = filter.parentElement as HTMLElement;
    expect(toolbar).toBeTruthy();
    expect(toolbar.tagName).toBe('SPAN');
    // both controls live in that one span => they render on a single row
    expect(toolbar.contains(input)).toBe(true);
    expect(input.closest('span')).toBe(toolbar);
    expect(toolbar.className).toContain('nav-wrapper__toolbar');
    expect(toolbar.className).toContain('d-flex');
  });

  it('keeps the column/upload tools group outside the search toolbar', () => {
    renderTab();
    const toolbar = filterButton().parentElement as HTMLElement;
    const container = toolbar.parentElement as HTMLElement;
    expect(container.className).toContain('nav-wrapper__container');
    const tools = container.querySelector('.nav-wrapper__tools') as HTMLElement;
    expect(tools).toBeTruthy();
    expect(toolbar.contains(tools)).toBe(false);
    expect(tools.contains(toolbar)).toBe(false);
  });
});

describe('Tab header: search field contract preserved', () => {
  it('renders the search input with its id, placeholder and class wiring', () => {
    renderTab();
    const input = searchInput();
    expect(input).toBeTruthy();
    expect(input.getAttribute('placeholder')).toBe('جستجو');
    expect(input.className).toContain('search-wrapper__input');
    // the inline width that fought the stylesheet width must be gone
    expect(input.style.width).toBe('');
  });

  it('reflects the context searchText value', () => {
    renderTab({ searchText: 'report' });
    expect((searchInput() as HTMLInputElement).value).toBe('report');
  });

  it('forwards typing to setSearchText', () => {
    const { ctx } = renderTab();
    fireEvent.change(searchInput(), { target: { value: 'گزارش' } });
    expect(ctx.setSearchText).toHaveBeenCalledWith('گزارش');
  });

  it('switches to the search tab when searchText becomes non-empty', () => {
    const { ctx } = renderTab({ searchText: 'abc' });
    expect(ctx.setCurrentTab).toHaveBeenCalledWith(TabTypes.SearchList);
  });

  it('hides the search field when the search permission is missing', () => {
    renderTab({ permissions: ['folder_children'] });
    expect(searchInput()).toBeNull();
    // the header toolbar still renders
    expect(filterButton()).toBeTruthy();
  });
});

describe('Tab header: tab navigation behaviour preserved', () => {
  const navLinks = () =>
    Array.from(document.querySelectorAll('a')) as HTMLAnchorElement[];

  it('renders the file tab and, when the flag is set, the archive tab', () => {
    // NOTE: pre-existing (unchanged) behaviour of Tab: the archive NavItem is
    // rendered when `dontShowArchive` is truthy, despite the flag's name.
    const withArchive = renderTab({ dontShowArchive: true });
    expect(
      Array.from(document.querySelectorAll('a')).map((a) => a.textContent)
    ).toEqual(['فایل ها', 'آرشیو']);
    withArchive.unmount();

    renderTab();
    expect(
      Array.from(document.querySelectorAll('a')).map((a) => a.textContent)
    ).toEqual(['فایل ها']);
  });

  it('clicking the archive tab clears the search and selects the archive tab', () => {
    const { ctx } = renderTab({ dontShowArchive: true });
    const archive = navLinks().find((a) => a.textContent === 'آرشیو')!;
    fireEvent.click(archive);
    expect(ctx.setSearchText).toHaveBeenCalledWith('');
    expect(ctx.setCurrentTab).toHaveBeenLastCalledWith(TabTypes.ArchiveList);
  });

  it('clicking the file tab selects the file list tab', () => {
    const { ctx } = renderTab({ currentTab: TabTypes.ArchiveList });
    const files = navLinks().find((a) => a.textContent === 'فایل ها')!;
    fireEvent.click(files);
    expect(ctx.setSearchText).toHaveBeenCalledWith('');
    expect(ctx.setCurrentTab).toHaveBeenLastCalledWith(TabTypes.FileList);
  });

  it('hides the archive tab when dontShowArchive is set', () => {
    renderTab({ dontShowArchive: true });
    const texts = navLinks().map((a) => a.textContent);
    expect(texts).toEqual(['فایل ها']);
  });

  it('keeps the filter button inert (no accidental tab switch)', () => {
    const { ctx } = renderTab();
    expect(ctx.setCurrentTab.mock.calls.length).toBe(1); // mount sync only
    expect(() => fireEvent.click(filterButton())).not.toThrow();
    expect(ctx.setCurrentTab.mock.calls.length).toBe(1);
    expect(ctx.setSearchText).not.toHaveBeenCalled();
  });
});

describe('Tab header: design tokens (static stylesheet contract)', () => {
  const scss = fs.readFileSync(path.join(__dirname, 'style.module.scss'), 'utf8');

  it('defines the shared toolbar row as a 40px flex row with a 16px gap', () => {
    const block = scss.split('.nav-wrapper {')[1].split('&__filter-button')[0];
    expect(block).toMatch(/&__toolbar\s*\{[^}]*display:\s*flex/);
    expect(block).toMatch(/&__toolbar\s*\{[^}]*align-items:\s*center/);
    expect(block).toMatch(/&__toolbar\s*\{[^}]*gap:\s*16px/);
    expect(block).toMatch(/&__toolbar\s*\{[^}]*height:\s*40px/);
  });

  it('styles the filter button as a 40x40 white control with a #d9d9d9 border', () => {
    const block = scss
      .split('&__filter-button {')[1]
      .split('&__tab-item {')[0];
    expect(block).toMatch(/flex:\s*0 0 40px/);
    expect(block).toMatch(/width:\s*40px/);
    expect(block).toMatch(/height:\s*40px/);
    expect(block).toMatch(/background-color:\s*#fff/);
    expect(block).toMatch(/border:\s*1px solid #d9d9d9/);
    expect(block).toMatch(/border-radius:\s*4px/);
    expect(block).toMatch(/cursor:\s*pointer/);
  });

  it('keeps the header background and the small-screen shrink rules', () => {
    expect(scss).toMatch(/background-color:\s*#f2f2f2/);
    const responsive = scss.split('@media (max-width: 991.98px)')[1];
    expect(responsive).toMatch(/\.nav-wrapper__container\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(responsive).toMatch(/\.nav-wrapper__toolbar\s*\{[^}]*flex:\s*1 1 200px/);
    expect(responsive).toMatch(/\.nav-wrapper__tools\s*\{[^}]*flex:\s*0 0 auto/);
  });
});
