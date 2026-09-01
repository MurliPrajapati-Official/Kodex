import React from 'react';
import { LegalPage as LegalView, LegalTab } from '../components/LegalPage';
import { useRouter } from '../context/RouterContext';

export const LegalPage: React.FC = () => {
  const { route, navigateToCatalog } = useRouter();

  const tab: LegalTab = route.tab === 'terms' ? 'terms' : 'privacy';

  return (
    <div className="animate-in fade-in duration-200">
      <LegalView
        initialTab={tab}
        onBackToCatalog={navigateToCatalog}
      />
    </div>
  );
};
