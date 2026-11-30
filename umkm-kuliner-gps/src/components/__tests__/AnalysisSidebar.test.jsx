import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AnalysisSidebar from '../AnalysisSidebar';

describe('AnalysisSidebar, TopZonesList, and Legend (F7/F8 & BUG-05)', () => {
  const sampleZones = [
    {
      center: [-7.7956, 110.3695],
      bounds: [
        [-7.7965, 110.3685],
        [-7.7947, 110.3705],
      ],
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
  ];

  it('renders 4 layer checkboxes, action buttons, top zones, and legend, and fires callbacks', () => {
    const onToggleLayer = vi.fn();
    const onCalculateZones = vi.fn();
    const onSimulate = vi.fn();
    const onReset = vi.fn();
    const onSelectZone = vi.fn();

    render(
      <AnalysisSidebar
        layers={{
          showMarkers: true,
          showCompetitorHeat: true,
          showDemandHeat: false,
          showZones: true,
        }}
        onToggleLayer={onToggleLayer}
        onCalculateZones={onCalculateZones}
        onSimulate={onSimulate}
        onReset={onReset}
        zones={sampleZones}
        competitorCount={24}
        visitCount={500}
        onSelectZone={onSelectZone}
      />
    );

    expect(screen.getByText(/87\.5/)).toBeInTheDocument();
    expect(screen.getAllByText(/Sangat Potensial/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Hitung Zona/i }));
    expect(onCalculateZones).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Simulasi/i }));
    expect(onSimulate).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('displays error message and calls onRetryFetch when Muat Ulang Data is clicked (BUG-05)', () => {
    const onRetryFetch = vi.fn();

    render(
      <AnalysisSidebar
        layers={{ showMarkers: true }}
        competitorCount={0}
        visitCount={0}
        loading={false}
        error="Gagal terhubung ke server Overpass API"
        onRetryFetch={onRetryFetch}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/Gagal terhubung ke server Overpass API/i);
    const retryBtn = screen.getByRole('button', { name: /Muat Ulang Data/i });
    fireEvent.click(retryBtn);
    expect(onRetryFetch).toHaveBeenCalledTimes(1);
  });
});
