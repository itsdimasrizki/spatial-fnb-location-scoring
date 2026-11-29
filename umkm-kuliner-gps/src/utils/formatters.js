export function formatDistance(meter) {
  if (meter < 1000) return `${Math.round(meter)} m`;
  return `${(meter / 1000).toFixed(1)} km`;
}

export function getScoreInfo(score) {
  if (score >= 75)
    return {
      label: 'Sangat Potensial',
      color: '#2ecc71',
      emoji: '🟢',
      bg: 'bg-green-100 text-green-800',
    };
  if (score >= 50)
    return {
      label: 'Potensial',
      color: '#f1c40f',
      emoji: '🟡',
      bg: 'bg-yellow-100 text-yellow-800',
    };
  if (score >= 25)
    return {
      label: 'Cukup',
      color: '#e67e22',
      emoji: '🟠',
      bg: 'bg-orange-100 text-orange-800',
    };
  return {
    label: 'Kurang Potensial',
    color: '#e74c3c',
    emoji: '🔴',
    bg: 'bg-red-100 text-red-800',
  };
}
