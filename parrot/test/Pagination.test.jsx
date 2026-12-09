import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from '../src/components/Pagination';

describe('Pagination', () => {
  describe('visibility', () => {
    it('renders nothing when totalPages is 1 (or default)', () => {
      const { container: defaultRender } = render(<Pagination onPageChange={vi.fn()} />);
      expect(defaultRender.firstChild).toBeNull();

      const { container: singlePage } = render(
        <Pagination currentPage={1} totalPages={1} onPageChange={vi.fn()} />
      );
      expect(singlePage.firstChild).toBeNull();
    });

    it('renders nothing when totalPages is 0 or negative', () => {
      const { container: zeroPages } = render(
        <Pagination currentPage={1} totalPages={0} onPageChange={vi.fn()} />
      );
      expect(zeroPages.firstChild).toBeNull();

      const { container: negativePages } = render(
        <Pagination currentPage={1} totalPages={-5} onPageChange={vi.fn()} />
      );
      expect(negativePages.firstChild).toBeNull();
    });

    it('renders page buttons and scroll arrows when totalPages > 1', () => {
      render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />);

      expect(screen.getByRole('button', { name: 'Scroll Left' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Scroll Right' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
      expect(screen.queryByText('...')).not.toBeInTheDocument();
    });
  });

  describe('page windowing and ellipses', () => {
    it('renders all pages without ellipses when totalPages is 5 or less', () => {
      render(<Pagination currentPage={3} totalPages={5} onPageChange={vi.fn()} />);

      for (let p = 1; p <= 5; p++) {
        expect(screen.getByRole('button', { name: String(p) })).toBeInTheDocument();
      }
      expect(screen.queryByText('...')).not.toBeInTheDocument();
    });

    it('shows only trailing ellipsis and last page when near the start', () => {
      render(<Pagination currentPage={2} totalPages={10} onPageChange={vi.fn()} />);

      expect(screen.getAllByText('...')).toHaveLength(1);
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '6' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
    });

    it('shows both start and end ellipses when in the middle', () => {
      render(<Pagination currentPage={5} totalPages={10} onPageChange={vi.fn()} />);

      expect(screen.getAllByText('...')).toHaveLength(2);
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '2' })).not.toBeInTheDocument();
      for (let p = 3; p <= 7; p++) {
        expect(screen.getByRole('button', { name: String(p) })).toBeInTheDocument();
      }
      expect(screen.queryByRole('button', { name: '8' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
    });

    it('shows only leading ellipsis and first page when near the end', () => {
      render(<Pagination currentPage={9} totalPages={10} onPageChange={vi.fn()} />);

      expect(screen.getAllByText('...')).toHaveLength(1);
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '5' })).not.toBeInTheDocument();
      for (let p = 6; p <= 10; p++) {
        expect(screen.getByRole('button', { name: String(p) })).toBeInTheDocument();
      }
    });
  });

  describe('active page styling', () => {
    it('highlights the current page button and keeps other pages inactive', () => {
      render(<Pagination currentPage={4} totalPages={10} onPageChange={vi.fn()} />);

      const activeBtn = screen.getByRole('button', { name: '4' });
      const inactiveBtn = screen.getByRole('button', { name: '5' });

      expect(activeBtn).toHaveClass('bg-red-600', 'text-white', 'font-bold', 'scale-105');
      expect(inactiveBtn).toHaveClass('bg-gray-800/80', 'text-gray-300');
      expect(inactiveBtn).not.toHaveClass('bg-red-600');
    });
  });

  describe('navigation interactions', () => {
    it('calls onPageChange with the clicked page number', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={5} totalPages={10} onPageChange={onPageChange} />);

      await user.click(screen.getByRole('button', { name: '6' }));
      expect(onPageChange).toHaveBeenCalledTimes(1);
      expect(onPageChange).toHaveBeenCalledWith(6);
    });

    it('calls onPageChange with 1 or totalPages when clicking ellipsis edge shortcuts', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={5} totalPages={10} onPageChange={onPageChange} />);

      await user.click(screen.getByRole('button', { name: '1' }));
      expect(onPageChange).toHaveBeenCalledWith(1);

      await user.click(screen.getByRole('button', { name: '10' }));
      expect(onPageChange).toHaveBeenCalledWith(10);
      expect(onPageChange).toHaveBeenCalledTimes(2);
    });

    it('navigates to previous and next pages via ScrollArrow buttons', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={5} totalPages={10} onPageChange={onPageChange} />);

      await user.click(screen.getByRole('button', { name: 'Scroll Left' }));
      expect(onPageChange).toHaveBeenCalledWith(4);

      await user.click(screen.getByRole('button', { name: 'Scroll Right' }));
      expect(onPageChange).toHaveBeenCalledWith(6);
    });

    it('clamps previous arrow at 1 when already on the first page', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />);

      await user.click(screen.getByRole('button', { name: 'Scroll Left' }));
      expect(onPageChange).toHaveBeenCalledTimes(1);
      expect(onPageChange).toHaveBeenCalledWith(1);
    });

    it('clamps next arrow at totalPages when already on the last page', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={5} totalPages={5} onPageChange={onPageChange} />);

      await user.click(screen.getByRole('button', { name: 'Scroll Right' }));
      expect(onPageChange).toHaveBeenCalledTimes(1);
      expect(onPageChange).toHaveBeenCalledWith(5);
    });
  });
});
