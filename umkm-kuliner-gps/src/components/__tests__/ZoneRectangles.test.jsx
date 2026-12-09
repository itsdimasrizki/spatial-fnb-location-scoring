import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ZoneRectangles from '../ZoneRectangles';

const mockBringToFront = vi.fn();
const mockOpenPopup = vi.fn();

vi.mock('react-leaflet', async () => {
  const React = await import('react');
  return {
    Rectangle: React.forwardRef(({ children, pathOptions, eventHandlers }, ref) => {
      React.useImperativeHandle(ref, () => ({
        bringToFront: mockBringToFront,
        openPopup: mockOpenPopup,
      }));
      return (
        <div
          data-testid="zone-rect"
          data-weight={pathOptions.weight}
          data-color={pathOptions.color}
          data-fill-opacity={pathOptions.fillOpacity}
          onClick={() => eventHandlers?.click?.()}
        >
          {children}
        </div>
      );
    }),
    Popup: ({ children }) => <div data-testid="zone-popup">{children}</div>,
  };
});

describe('ZoneRectangles', () => {
  const zones = [
    {
      center: [-7.7956, 110.3695],
      bounds: [[-7.7965, 110.3685], [-7.7947, 110.3705]],
      score: 87.5,
      nKompetitor: 1,
      nVisits: 45,
      demandScore: 0.9,
      competitionScore: 0.9,
      label: 'Sangat Potensial',
      color: '#2ecc71',
      emoji: '🟢',
      bg: 'bg-green-100 text-green-800',
    },
    {
      center: [-7.7938, 110.3695],
      bounds: [[-7.7947, 110.3685], [-7.7929, 110.3705]],
      score: 62.0,
      nKompetitor: 3,
      nVisits: 20,
      demandScore: 0.6,
      competitionScore: 0.65,
      label: 'Potensial',
      color: '#f1c40f',
      emoji: '🟡',
      bg: 'bg-yellow-100 text-yellow-800',
    },
  ];

  it('highlights the selected zone with thicker border, brings it to front, and opens its popup', () => {
    mockBringToFront.mockClear();
    mockOpenPopup.mockClear();
    const onSelectZone = vi.fn();

    render(
      <ZoneRectangles
        zones={zones}
        selectedZone={zones[0]}
        onSelectZone={onSelectZone}
      />
    );

    const rects = screen.getAllByTestId('zone-rect');
    expect(rects).toHaveLength(2);

    // Selected zone
    expect(rects[0]).toHaveAttribute('data-weight', '4.5');
    expect(rects[0]).toHaveAttribute('data-color', '#0f172a');
    expect(rects[0]).toHaveAttribute('data-fill-opacity', '0.55');

    // Unselected zone
    expect(rects[1]).toHaveAttribute('data-weight', '1.5');
    expect(rects[1]).toHaveAttribute('data-color', '#f1c40f');
    expect(rects[1]).toHaveAttribute('data-fill-opacity', '0.35');

    expect(mockBringToFront).toHaveBeenCalledTimes(1);
    expect(mockOpenPopup).toHaveBeenCalledTimes(1);

    fireEvent.click(rects[1]);
    expect(onSelectZone).toHaveBeenCalledWith(zones[1]);
  });
});
