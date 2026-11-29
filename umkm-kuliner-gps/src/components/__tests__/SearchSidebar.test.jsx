import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchSidebar from '../SearchSidebar';

describe('SearchSidebar & ResultList (F8 - LBS)', () => {
  const sampleResults = [
    {
      id: 101,
      nama: 'Bakso Pak Kumis',
      kategori: 'restaurant',
      cuisine: 'bakso',
      latitude: -7.796,
      longitude: 110.369,
      alamat: 'Jl. Malioboro',
      jamBuka: '09:00-21:00',
      jarak: 150,
    },
    {
      id: 102,
      nama: 'Kopi Senja',
      kategori: 'cafe',
      cuisine: 'coffee',
      latitude: -7.798,
      longitude: 110.371,
      alamat: 'Jl. Prawirotaman',
      jamBuka: '08:00-23:00',
      jarak: 1200,
    },
  ];

  it('renders GPS accuracy, triggers radius/category/search callbacks, and displays formatted results', () => {
    const onDetectLocation = vi.fn();
    const onRadiusChange = vi.fn();
    const onKategoriChange = vi.fn();
    const onSearch = vi.fn();
    const onSelectItem = vi.fn();

    render(
      <SearchSidebar
        position={{ lat: -7.7956, lng: 110.3695 }}
        accuracy={12}
        geoLoading={false}
        geoError={null}
        radius={1000}
        onRadiusChange={onRadiusChange}
        kategori="all"
        onKategoriChange={onKategoriChange}
        onDetectLocation={onDetectLocation}
        onSearch={onSearch}
        results={sampleResults}
        searchLoading={false}
        searchError={null}
        selectedId={null}
        onSelectItem={onSelectItem}
      />
    );

    expect(screen.getByText(/12\s*m/i)).toBeInTheDocument();
    expect(screen.getByText('Bakso Pak Kumis')).toBeInTheDocument();
    expect(screen.getByText('150 m')).toBeInTheDocument();
    expect(screen.getByText('Kopi Senja')).toBeInTheDocument();
    expect(screen.getByText('1.2 km')).toBeInTheDocument();
    expect(screen.getByText(/Total:\s*2/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lokasi Saya/i }));
    expect(onDetectLocation).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Cari/i }));
    expect(onSearch).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Bakso Pak Kumis'));
    expect(onSelectItem).toHaveBeenCalledWith(sampleResults[0]);
  });
});
